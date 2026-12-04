import { mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { describe, expect, it } from 'vitest';
import {
  CanonicalRegistryService,
  CanonicalRegistryStore,
  DuplicateCanonicalResourceError,
  CanonicalRegistryValidationError
} from '../index.js';

function buildInput() {
  return {
    resourceName: 'OpenAI',
    kind: 'provider' as const,
    version: '1.0.0',
    ownerId: 'maestro-platform',
    ownerLayer: 'maestro' as const,
    provenance: 'registered by platform bootstrap',
    health: 'healthy' as const,
    metadata: { region: 'global' }
  };
}

describe('Maestro canonical registry foundation', () => {
  it('registers a canonical provider resource', () => {
    const store = new CanonicalRegistryStore();
    const registry = new CanonicalRegistryService(store);
    const resource = registry.register(buildInput(), 'admin-a');

    expect(resource.resourceId).toBeTruthy();
    expect(resource.lifecycle).toBe('registered');
    expect(resource.ownerLayer).toBe('maestro');
    expect(resource.contentHash).toHaveLength(64);
  });

  it('records discovery and registration separately', () => {
    const store = new CanonicalRegistryStore();
    const registry = new CanonicalRegistryService(store);
    const discovered = registry.discover(buildInput(), 'scanner-a');
    const registered = registry.register(
      { ...buildInput(), resourceName: 'Anthropic' },
      'admin-a'
    );

    expect(discovered.lifecycle).toBe('discovered');
    expect(registered.lifecycle).toBe('registered');
  });

  it('rejects duplicate active or registered resources', () => {
    const store = new CanonicalRegistryStore();
    const registry = new CanonicalRegistryService(store);
    registry.register(buildInput(), 'admin-a');

    expect(() => registry.register(buildInput(), 'admin-a'))
      .toThrow(DuplicateCanonicalResourceError);
  });

  it('supports provider and model relationship metadata without Agent Profile data', () => {
    const store = new CanonicalRegistryStore();
    const registry = new CanonicalRegistryService(store);
    const provider = registry.register(buildInput(), 'admin-a');
    const model = registry.register({
      resourceName: 'GPT Test Model',
      kind: 'model',
      version: '1.0.0',
      ownerId: 'maestro-platform',
      ownerLayer: 'maestro',
      provenance: 'provider model catalog',
      metadata: {
        providerId: provider.resourceId,
        providerVersion: provider.version,
        capabilities: ['reasoning']
      }
    }, 'admin-a');

    expect(model.metadata.providerId).toBe(provider.resourceId);
  });

  it('enforces lifecycle transitions and retires terminal resources', () => {
    const store = new CanonicalRegistryStore();
    const registry = new CanonicalRegistryService(store);
    const resource = registry.register(buildInput(), 'admin-a');

    const active = registry.activate(resource.resourceId, resource.version, 'admin-a', 'health verified');
    expect(active.lifecycle).toBe('active');

    const deprecated = registry.deprecate(resource.resourceId, resource.version, 'admin-a', 'replacement available');
    expect(deprecated.lifecycle).toBe('deprecated');

    const retired = registry.retire(resource.resourceId, resource.version, 'admin-a', 'no longer supported');
    expect(retired.lifecycle).toBe('retired');
    expect(() => registry.activate(resource.resourceId, resource.version, 'admin-a', 'invalid'))
      .toThrow(CanonicalRegistryValidationError);
  });

  it('requires a lifecycle transition reason', () => {
    const store = new CanonicalRegistryStore();
    const registry = new CanonicalRegistryService(store);
    const resource = registry.register(buildInput(), 'admin-a');

    expect(() => registry.activate(resource.resourceId, resource.version, 'admin-a', ''))
      .toThrow(/reason/i);
  });

  it('lists and filters by kind, lifecycle, owner, health, and name', () => {
    const store = new CanonicalRegistryStore();
    const registry = new CanonicalRegistryService(store);
    registry.register(buildInput(), 'admin-a');
    registry.register({
      resourceName: 'Internal Prompt',
      kind: 'prompt',
      version: '1.0.0',
      ownerId: 'team-a',
      ownerLayer: 'maestro',
      provenance: 'prompt registry',
      health: 'healthy'
    }, 'admin-a');

    expect(registry.list({ kind: 'provider' })).toHaveLength(1);
    expect(registry.list({ lifecycle: 'registered' })).toHaveLength(2);
    expect(registry.list({ ownerId: 'team-a' })).toHaveLength(1);
    expect(registry.list({ health: 'healthy' })).toHaveLength(2);
    expect(registry.list({ nameContains: 'prompt' })).toHaveLength(1);
  });

  it('reports registry health and lifecycle summary', () => {
    const store = new CanonicalRegistryStore();
    const registry = new CanonicalRegistryService(store);
    registry.register(buildInput(), 'admin-a');
    const health = registry.getHealth();

    expect(health.total).toBe(1);
    expect(health.byLifecycle.registered).toBe(1);
    expect(health.byHealth.healthy).toBe(1);
  });

  it('records auditable lifecycle events', () => {
    const store = new CanonicalRegistryStore();
    const registry = new CanonicalRegistryService(store);
    const resource = registry.register(buildInput(), 'admin-a');
    registry.activate(resource.resourceId, resource.version, 'admin-a', 'health verified');

    const events = registry.listEvents(resource.resourceId);
    expect(events).toHaveLength(2);
    expect(events[0].eventType).toBe('registry.resource.registered');
    expect(events[1].eventType).toBe('registry.resource.active');
  });

  it('persists resources and events across repository restart', () => {
    const directory = mkdtempSync(join(tmpdir(), 'maestro-canonical-registry-'));
    const dbPath = join(directory, 'registry.db');
    const firstStore = new CanonicalRegistryStore(dbPath);
    const firstRegistry = new CanonicalRegistryService(firstStore);
    const resource = firstRegistry.register(buildInput(), 'admin-a');
    firstRegistry.activate(resource.resourceId, resource.version, 'admin-a', 'verified');
    firstStore.close();

    const secondStore = new CanonicalRegistryStore(dbPath);
    const secondRegistry = new CanonicalRegistryService(secondStore);
    const restored = secondRegistry.get(resource.resourceId, resource.version);
    expect(restored.lifecycle).toBe('active');
    expect(secondRegistry.listEvents(resource.resourceId)).toHaveLength(2);
  });

  it('rejects malformed identities and secret-like metadata', () => {
    const store = new CanonicalRegistryStore();
    const registry = new CanonicalRegistryService(store);

    expect(() => registry.register({
      ...buildInput(),
      resourceName: ''
    }, 'admin-a')).toThrow(CanonicalRegistryValidationError);

    expect(() => registry.register({
      ...buildInput(),
      metadata: { apiKey: 'secret-value' }
    }, 'admin-a')).toThrow(CanonicalRegistryValidationError);
  });

  it('rejects invalid owner or lifecycle data', () => {
    const store = new CanonicalRegistryStore();
    const registry = new CanonicalRegistryService(store);

    expect(() => registry.register({
      ...buildInput(),
      ownerId: ''
    }, 'admin-a')).toThrow(CanonicalRegistryValidationError);

    expect(() => registry.register({
      ...buildInput(),
      version: 'latest'
    }, 'admin-a')).toThrow(CanonicalRegistryValidationError);
  });
});
