import { mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { describe, expect, it } from 'vitest';
import { PromptLibraryService, PromptLibraryStore } from '../../prompt-engine/index.js';
import { ContextLibraryService, ContextLibraryStore } from '../../context-engine/index.js';
import {
  AgentProfileRepository,
  AgentProfileService,
  AgentProfileValidationError
} from '../index.js';

function createPromptAndContext(promptStore: PromptLibraryStore, contextStore: ContextLibraryStore) {
  const promptLibrary = new PromptLibraryService(promptStore);
  const contextLibrary = new ContextLibraryService(contextStore);
  const prompt = promptLibrary.createDraft({
    promptName: 'Profile Prompt',
    ownerId: 'builder-a',
    title: 'Profile Prompt',
    template: 'Summarize {{document}}',
    variables: ['document'],
    intendedUse: 'Profile composition'
  }, 'builder-a');
  const context = contextLibrary.createDraft({
    contextName: 'Profile Context',
    ownerId: 'builder-a',
    sourceId: 'source-a',
    classification: 'internal',
    freshnessTimestamp: '2099-12-31T00:00:00.000Z',
    document: { documentId: 'doc-a', text: 'Quarterly report', pageNumber: 1 }
  }, 'builder-a');
  return { prompt, context };
}

describe('Agent Profile draft domain', () => {
  it('creates a draft profile with prompt and context version references', () => {
    const promptStore = new PromptLibraryStore();
    const contextStore = new ContextLibraryStore();
    const repository = new AgentProfileRepository();
    const service = new AgentProfileService(repository, promptStore, contextStore);
    const { prompt, context } = createPromptAndContext(promptStore, contextStore);

    const profile = service.createDraft({
      profileName: 'Support Profile',
      ownerId: 'builder-a',
      description: 'Support-agent draft profile',
      intendedUse: 'Internal troubleshooting and triage',
      modelBinding: {
        providerId: 'provider-openai',
        modelId: 'gpt-4.1',
        modelVersion: '2026-01-01',
        fallbackPolicy: 'none',
        parametersHash: 'abc123'
      },
      promptReferences: [{ promptId: prompt.promptId, promptVersion: prompt.promptVersion }],
      contextReferences: [{
        contextId: context.contextId,
        contextVersion: context.contextVersion,
        classification: 'internal',
        freshnessTimestamp: context.freshnessTimestamp
      }]
    }, 'builder-a');

    expect(profile.profileId).toBeTruthy();
    expect(profile.profileVersion).toBe('1.0.0');
    expect(profile.lifecycleState).toBe('Draft');
    expect(profile.availableLifecycleActions).toContain('sandbox');
    expect(profile.trustState).toBe('Unverified');
  });

  it('updates a draft profile as a new profile version', () => {
    const promptStore = new PromptLibraryStore();
    const contextStore = new ContextLibraryStore();
    const repository = new AgentProfileRepository();
    const service = new AgentProfileService(repository, promptStore, contextStore);
    const { prompt, context } = createPromptAndContext(promptStore, contextStore);
    const profile = service.createDraft({
      profileName: 'Update Target',
      ownerId: 'builder-a',
      intendedUse: 'Draft update',
      modelBinding: {
        providerId: 'provider-openai',
        modelId: 'gpt-4.1',
        modelVersion: '2026-01-01',
        fallbackPolicy: 'none',
        parametersHash: 'abc123'
      },
      promptReferences: [{ promptId: prompt.promptId, promptVersion: prompt.promptVersion }],
      contextReferences: [{
        contextId: context.contextId,
        contextVersion: context.contextVersion,
        classification: 'internal',
        freshnessTimestamp: context.freshnessTimestamp
      }]
    }, 'builder-a');

    const updated = service.updateDraft({
      profileId: profile.profileId,
      profileName: 'Updated Profile Name'
    }, 'builder-a');

    expect(updated.profileVersion).toBe('1.0.1');
    expect(updated.profileName).toBe('Updated Profile Name');
  });

  it('transitions a draft profile into Sandboxed Testing', () => {
    const promptStore = new PromptLibraryStore();
    const contextStore = new ContextLibraryStore();
    const repository = new AgentProfileRepository();
    const service = new AgentProfileService(repository, promptStore, contextStore);
    const { prompt, context } = createPromptAndContext(promptStore, contextStore);
    const profile = service.createDraft({
      profileName: 'Sandbox Target',
      ownerId: 'builder-a',
      intendedUse: 'Sandbox transition',
      modelBinding: {
        providerId: 'provider-openai',
        modelId: 'gpt-4.1',
        modelVersion: '2026-01-01',
        fallbackPolicy: 'none',
        parametersHash: 'abc123'
      },
      promptReferences: [{ promptId: prompt.promptId, promptVersion: prompt.promptVersion }],
      contextReferences: [{
        contextId: context.contextId,
        contextVersion: context.contextVersion,
        classification: 'internal',
        freshnessTimestamp: context.freshnessTimestamp
      }]
    }, 'builder-a');

    const sandboxed = service.sandbox(
      profile.profileId,
      'builder-a',
      'Ready for local workbench experiments'
    );

    expect(sandboxed.lifecycleState).toBe('Sandboxed Testing');
    expect(sandboxed.availableLifecycleActions).toHaveLength(0);
    expect(sandboxed.promotionReadiness?.ready).toBe(false);
    expect(sandboxed.promotionReadiness?.missingRequirements).toContain('At least one evidence reference is required');
  });

  it('creates a new draft branch when updating a non-draft profile version', () => {
    const promptStore = new PromptLibraryStore();
    const contextStore = new ContextLibraryStore();
    const repository = new AgentProfileRepository();
    const service = new AgentProfileService(repository, promptStore, contextStore);
    const { prompt, context } = createPromptAndContext(promptStore, contextStore);
    const profile = service.createDraft({
      profileName: 'Branch Source',
      ownerId: 'builder-a',
      intendedUse: 'Branching test',
      modelBinding: {
        providerId: 'provider-openai',
        modelId: 'gpt-4.1',
        modelVersion: '2026-01-01',
        fallbackPolicy: 'none',
        parametersHash: 'abc123'
      },
      promptReferences: [{ promptId: prompt.promptId, promptVersion: prompt.promptVersion }],
      contextReferences: [{
        contextId: context.contextId,
        contextVersion: context.contextVersion,
        classification: 'internal',
        freshnessTimestamp: context.freshnessTimestamp
      }]
    }, 'builder-a');

    const sandboxed = service.sandbox(profile.profileId, 'builder-a', 'Ready');
    const branched = service.updateDraft({
      profileId: profile.profileId,
      profileName: 'Branch Derived Draft',
      changeSummary: 'Branching from sandboxed profile'
    }, 'builder-a');

    expect(sandboxed.lifecycleState).toBe('Sandboxed Testing');
    expect(branched.lifecycleState).toBe('Draft');
    expect(branched.parentProfileVersion).toBe(sandboxed.profileVersion);
    expect(branched.profileName).toBe('Branch Derived Draft');
    expect(branched.changeSummary).toBe('Branching from sandboxed profile');
  });

  it('reports profile promotion readiness when governance artifacts are present', () => {
    const promptStore = new PromptLibraryStore();
    const contextStore = new ContextLibraryStore();
    const repository = new AgentProfileRepository();
    const service = new AgentProfileService(repository, promptStore, contextStore);
    const { prompt, context } = createPromptAndContext(promptStore, contextStore);
    const profile = service.createDraft({
      profileName: 'Promotion Readiness',
      ownerId: 'builder-a',
      intendedUse: 'Readiness inspection',
      modelBinding: {
        providerId: 'provider-openai',
        modelId: 'gpt-4.1',
        modelVersion: '2026-01-01',
        fallbackPolicy: 'none',
        parametersHash: 'abc123'
      },
      promptReferences: [{ promptId: prompt.promptId, promptVersion: prompt.promptVersion }],
      contextReferences: [{
        contextId: context.contextId,
        contextVersion: context.contextVersion,
        classification: 'internal',
        freshnessTimestamp: context.freshnessTimestamp
      }]
    }, 'builder-a');

    const sandboxed = service.sandbox(profile.profileId, 'builder-a', 'Ready for governance checks');
    const withArtifacts = service.updateDraft({
      profileId: profile.profileId,
      changeSummary: 'Attach governance artifacts',
      governanceArtifacts: {
        evidenceRefIds: ['evidence-001'],
        approvalReference: 'approval-123',
        lastEvaluatedAt: '2026-12-05T00:00:00.000Z'
      }
    }, 'builder-a');

    expect(sandboxed.promotionReadiness?.ready).toBe(false);
    expect(withArtifacts.promotionReadiness?.ready).toBe(false);
    expect(withArtifacts.trustState).toBe('Ready for Review');

    const reSandboxed = service.sandbox(withArtifacts.profileId, 'builder-a', 'Re-sandbox branch with governance metadata');
    expect(reSandboxed.promotionReadiness?.ready).toBe(true);
    expect(reSandboxed.promotionReadiness?.missingRequirements).toHaveLength(0);
    expect(reSandboxed.trustState).toBe('Ready for Review');
  });

  it('invalidates evidence metadata when governed profile references drift', () => {
    const promptStore = new PromptLibraryStore();
    const contextStore = new ContextLibraryStore();
    const repository = new AgentProfileRepository();
    const service = new AgentProfileService(repository, promptStore, contextStore);
    const { prompt, context } = createPromptAndContext(promptStore, contextStore);
    const profile = service.createDraft({
      profileName: 'Drift Target',
      ownerId: 'builder-a',
      intendedUse: 'Drift invalidation',
      modelBinding: {
        providerId: 'provider-openai',
        modelId: 'gpt-4.1',
        modelVersion: '2026-01-01',
        fallbackPolicy: 'none',
        parametersHash: 'abc123'
      },
      promptReferences: [{ promptId: prompt.promptId, promptVersion: prompt.promptVersion }],
      contextReferences: [{
        contextId: context.contextId,
        contextVersion: context.contextVersion,
        classification: 'internal',
        freshnessTimestamp: context.freshnessTimestamp
      }],
      governanceArtifacts: {
        evidenceRefIds: ['evidence-100'],
        approvalReference: 'approval-100'
      }
    }, 'builder-a');

    const sandboxed = service.sandbox(profile.profileId, 'builder-a', 'Initial governance metadata attached');
    expect(sandboxed.trustState).toBe('Ready for Review');

    const drifted = service.updateDraft({
      profileId: profile.profileId,
      modelBinding: {
        providerId: 'provider-openai',
        modelId: 'gpt-4.1-mini',
        modelVersion: '2026-01-02',
        fallbackPolicy: 'none',
        parametersHash: 'xyz999'
      },
      changeSummary: 'Change model binding'
    }, 'builder-a');

    expect(drifted.trustState).toBe('Needs Re-evaluation');
    expect(drifted.governanceArtifacts.evidenceRefIds).toHaveLength(0);
    expect(drifted.governanceArtifacts.approvalReference).toBeUndefined();
    expect(drifted.evidenceInvalidationReasons).toContain('Model binding changed');
  });

  it('rejects prompt or context references that do not exist', () => {
    const promptStore = new PromptLibraryStore();
    const contextStore = new ContextLibraryStore();
    const repository = new AgentProfileRepository();
    const service = new AgentProfileService(repository, promptStore, contextStore);

    expect(() => service.createDraft({
      profileName: 'Missing references',
      ownerId: 'builder-a',
      intendedUse: 'Expect validation failure',
      modelBinding: {
        providerId: 'provider-openai',
        modelId: 'gpt-4.1',
        modelVersion: '2026-01-01',
        fallbackPolicy: 'none',
        parametersHash: 'abc123'
      },
      promptReferences: [{ promptId: 'prompt-missing', promptVersion: '1.0.0' }],
      contextReferences: [{
        contextId: 'context-missing',
        contextVersion: '1.0.0',
        classification: 'internal',
        freshnessTimestamp: '2099-12-31T00:00:00.000Z'
      }]
    }, 'builder-a')).toThrow(AgentProfileValidationError);
  });

  it('persists profile versions and events across repository restart', () => {
    const directory = mkdtempSync(join(tmpdir(), 'maestro-agent-profile-'));
    const dbPath = join(directory, 'agent-profile.db');
    const promptStore = new PromptLibraryStore();
    const contextStore = new ContextLibraryStore();
    const { prompt, context } = createPromptAndContext(promptStore, contextStore);

    const firstRepository = new AgentProfileRepository(dbPath);
    const firstService = new AgentProfileService(firstRepository, promptStore, contextStore);
    const profile = firstService.createDraft({
      profileName: 'Persistent Profile',
      ownerId: 'builder-a',
      intendedUse: 'Persistence test',
      modelBinding: {
        providerId: 'provider-openai',
        modelId: 'gpt-4.1',
        modelVersion: '2026-01-01',
        fallbackPolicy: 'none',
        parametersHash: 'abc123'
      },
      promptReferences: [{ promptId: prompt.promptId, promptVersion: prompt.promptVersion }],
      contextReferences: [{
        contextId: context.contextId,
        contextVersion: context.contextVersion,
        classification: 'internal',
        freshnessTimestamp: context.freshnessTimestamp
      }]
    }, 'builder-a');
    firstRepository.close();

    const secondRepository = new AgentProfileRepository(dbPath);
    const secondService = new AgentProfileService(secondRepository, promptStore, contextStore);
    expect(secondService.get(profile.profileId).profileName).toBe('Persistent Profile');
    expect(secondService.listEvents(profile.profileId).length).toBeGreaterThan(0);
  });
});
