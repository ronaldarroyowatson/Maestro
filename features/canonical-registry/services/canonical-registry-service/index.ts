import { createHash, randomUUID } from 'node:crypto';
import type {
  CanonicalRegistryFilter,
  CanonicalRegistryEventType,
  CanonicalRegistryResource,
  RegisterCanonicalResourceInput
} from '../../models/types.js';
import {
  CanonicalRegistryValidator,
  CanonicalRegistryValidationError
} from '../../models/validation.js';
import { CanonicalRegistryStore } from '../canonical-registry-store/index.js';
import { CanonicalRegistryEventBus } from '../canonical-registry-event-bus/index.js';

export class DuplicateCanonicalResourceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DuplicateCanonicalResourceError';
  }
}

export class CanonicalRegistryService {
  readonly validator = new CanonicalRegistryValidator();
  readonly eventBus: CanonicalRegistryEventBus;

  constructor(private readonly store: CanonicalRegistryStore) {
    this.eventBus = new CanonicalRegistryEventBus(store);
  }

  register(input: RegisterCanonicalResourceInput, actorId: string): CanonicalRegistryResource {
    this.validator.validateRegister(input);
    this.requireActor(actorId);
    const duplicates = this.store.findDuplicate(
      input.kind,
      input.resourceName,
      input.ownerId
    );
    if (duplicates.length > 0) {
      throw new DuplicateCanonicalResourceError(
        `A registered ${input.kind} named "${input.resourceName}" already exists for owner ${input.ownerId}.`
      );
    }
    if (input.kind === 'model') {
      const providerId = input.metadata?.providerId;
      const providerVersion = input.metadata?.providerVersion;
      if (typeof providerId !== 'string' || !providerId.trim()) {
        throw new CanonicalRegistryValidationError('Model registration requires metadata.providerId.');
      }
      const provider = this.store.get(
        providerId,
        typeof providerVersion === 'string' ? providerVersion : undefined
      );
      if (provider.kind !== 'provider') {
        throw new CanonicalRegistryValidationError(
          'Model providerId must reference a registered provider.'
        );
      }
    }

    const now = new Date().toISOString();
    const resource: CanonicalRegistryResource = {
      resourceId: `registry-resource-${randomUUID()}`,
      resourceName: input.resourceName.trim(),
      kind: input.kind,
      version: input.version,
      ownerId: input.ownerId,
      ownerLayer: input.ownerLayer,
      lifecycle: 'registered',
      health: input.health ?? 'unknown',
      provenance: input.provenance,
      metadata: { ...(input.metadata ?? {}) },
      contentHash: '',
      createdAt: now,
      updatedAt: now
    };
    resource.contentHash = this.hash(resource);
    this.store.save(resource);
    this.eventBus.publish('registry.resource.registered', resource, actorId, 'Resource registered');
    return this.withAvailableActions(resource);
  }

  discover(input: RegisterCanonicalResourceInput, actorId: string): CanonicalRegistryResource {
    this.validator.validateRegister(input);
    this.requireActor(actorId);
    const now = new Date().toISOString();
    const resource: CanonicalRegistryResource = {
      resourceId: `registry-resource-${randomUUID()}`,
      resourceName: input.resourceName.trim(),
      kind: input.kind,
      version: input.version,
      ownerId: input.ownerId,
      ownerLayer: input.ownerLayer,
      lifecycle: 'discovered',
      health: input.health ?? 'unknown',
      provenance: input.provenance,
      metadata: { ...(input.metadata ?? {}) },
      contentHash: '',
      createdAt: now,
      updatedAt: now
    };
    resource.contentHash = this.hash(resource);
    this.store.save(resource);
    this.eventBus.publish(
      'registry.resource.discovered',
      resource,
      actorId,
      'Resource discovered'
    );
    return this.withAvailableActions(resource);
  }

  get(resourceId: string, version?: string): CanonicalRegistryResource {
    if (!resourceId.trim()) {
      throw new CanonicalRegistryValidationError('resourceId is required.');
    }
    return this.withAvailableActions(this.store.get(resourceId, version));
  }

  list(filter: CanonicalRegistryFilter = {}): CanonicalRegistryResource[] {
    return this.store.list(filter).map((resource) => this.withAvailableActions(resource));
  }

  activate(resourceId: string, version: string, actorId: string, reason: string): CanonicalRegistryResource {
    return this.transition(resourceId, version, 'active', actorId, reason);
  }

  deprecate(resourceId: string, version: string, actorId: string, reason: string): CanonicalRegistryResource {
    return this.transition(resourceId, version, 'deprecated', actorId, reason);
  }

  retire(resourceId: string, version: string, actorId: string, reason: string): CanonicalRegistryResource {
    return this.transition(resourceId, version, 'retired', actorId, reason);
  }

  listEvents(resourceId?: string) {
    return this.store.listEvents(resourceId);
  }

  getHealth(): {
    total: number;
    byLifecycle: Record<string, number>;
    byHealth: Record<string, number>;
  } {
    const resources = this.store.list();
    const byLifecycle: Record<string, number> = {};
    const byHealth: Record<string, number> = {};
    for (const resource of resources) {
      byLifecycle[resource.lifecycle] = (byLifecycle[resource.lifecycle] ?? 0) + 1;
      byHealth[resource.health] = (byHealth[resource.health] ?? 0) + 1;
    }
    return { total: resources.length, byLifecycle, byHealth };
  }

  private transition(
    resourceId: string,
    version: string,
    lifecycle: CanonicalRegistryResource['lifecycle'],
    actorId: string,
    reason: string
  ): CanonicalRegistryResource {
    this.requireActor(actorId);
    if (!reason.trim()) {
      throw new CanonicalRegistryValidationError('Lifecycle transition reason is required.');
    }
    const current = this.store.get(resourceId, version);
    this.validator.validateLifecycleTransition(current.lifecycle, lifecycle);
    const updated = this.store.transition(resourceId, version, lifecycle, reason);
    const eventType: CanonicalRegistryEventType =
      lifecycle === 'active'
        ? 'registry.resource.active'
        : lifecycle === 'deprecated'
          ? 'registry.resource.deprecated'
          : lifecycle === 'retired'
            ? 'registry.resource.retired'
            : 'registry.resource.registered';
    this.eventBus.publish(eventType, updated, actorId, reason);
    return this.withAvailableActions(updated);
  }

  private requireActor(actorId: string): void {
    if (!actorId.trim()) {
      throw new CanonicalRegistryValidationError('actorId is required.');
    }
  }

  private hash(resource: CanonicalRegistryResource): string {
    const payload = {
      resourceId: resource.resourceId,
      resourceName: resource.resourceName,
      kind: resource.kind,
      version: resource.version,
      ownerId: resource.ownerId,
      ownerLayer: resource.ownerLayer,
      lifecycle: resource.lifecycle,
      health: resource.health,
      provenance: resource.provenance,
      metadata: resource.metadata
    };
    return createHash('sha256').update(JSON.stringify(payload)).digest('hex');
  }

  private withAvailableActions(
    resource: CanonicalRegistryResource
  ): CanonicalRegistryResource {
    const availableLifecycleActions: NonNullable<CanonicalRegistryResource['availableLifecycleActions']> =
      resource.lifecycle === 'registered'
        ? ['activate', 'retire']
        : resource.lifecycle === 'active'
          ? ['deprecate', 'retire']
          : resource.lifecycle === 'deprecated'
            ? ['activate', 'retire']
            : [];
    return { ...resource, availableLifecycleActions };
  }
}
