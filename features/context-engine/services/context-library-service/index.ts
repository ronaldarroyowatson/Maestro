import { createHash, randomUUID } from 'node:crypto';
import type {
  CreateContextInput,
  ContextLibraryEvent,
  ContextLibraryEventType,
  StoredContextAsset,
  UpdateContextInput
} from '../../models/types.js';
import { ContextSerializer } from '../serializer/index.js';
import { ContextLibraryEventBus } from '../context-library-event-bus/index.js';
import { ContextLibraryStore } from '../context-library-store/index.js';
import {
  ContextLibraryValidationError,
  ContextLibraryValidator
} from '../context-library-validator/index.js';

export class ContextLibraryService {
  readonly validator = new ContextLibraryValidator();
  readonly eventBus: ContextLibraryEventBus;
  private readonly serializer = new ContextSerializer();

  constructor(private readonly store: ContextLibraryStore) {
    this.eventBus = new ContextLibraryEventBus(store);
  }

  createDraft(input: CreateContextInput, actorId: string): StoredContextAsset {
    this.requireActor(actorId);
    this.validator.validateCreate(input);
    const now = new Date().toISOString();
    const context: StoredContextAsset = {
      contextId: `context-${randomUUID()}`,
      contextName: input.contextName.trim(),
      ownerId: input.ownerId.trim(),
      sourceId: input.sourceId.trim(),
      classification: input.classification,
      freshnessTimestamp: input.freshnessTimestamp,
      document: {
        documentId: input.document.documentId,
        text: input.document.text,
        pageNumber: input.document.pageNumber
      },
      vocabulary: input.vocabulary?.map((entry) => ({ ...entry })) ?? [],
      layoutHints: input.layoutHints?.map((hint) => ({ ...hint })) ?? [],
      historicalContext: (input.historicalContext ?? []).map((entry) => ({ ...entry })),
      lifecycle: 'Draft',
      contextVersion: '1.0.0',
      contentHash: '',
      createdAt: now,
      updatedAt: now
    };
    context.contentHash = this.hash(context);
    this.validator.validateStored(context);
    this.store.save(context);
    this.eventBus.publish('context.created', context, actorId, 'Context draft created');
    return this.withAvailableActions(context);
  }

  updateDraft(input: UpdateContextInput, actorId: string): StoredContextAsset {
    this.requireActor(actorId);
    this.validator.validateUpdate(input);
    const current = this.store.get(input.contextId);
    if (current.lifecycle !== 'Draft') {
      throw new ContextLibraryValidationError(
        'Only a Draft context can be updated in place.'
      );
    }
    const next: StoredContextAsset = {
      ...current,
      contextName: input.contextName?.trim() ?? current.contextName,
      ownerId: input.ownerId?.trim() ?? current.ownerId,
      sourceId: input.sourceId?.trim() ?? current.sourceId,
      classification: input.classification ?? current.classification,
      freshnessTimestamp: input.freshnessTimestamp ?? current.freshnessTimestamp,
      document: input.document ? { ...input.document } : current.document,
      vocabulary: input.vocabulary ? input.vocabulary.map((entry) => ({ ...entry })) : current.vocabulary,
      layoutHints: input.layoutHints ? input.layoutHints.map((hint) => ({ ...hint })) : current.layoutHints,
      historicalContext: input.historicalContext
        ? input.historicalContext.map((entry) => ({ ...entry }))
        : current.historicalContext,
      contextVersion: this.nextPatchVersion(current.contextVersion),
      updatedAt: new Date().toISOString()
    };
    next.contentHash = this.hash(next);
    this.validator.validateStored(next);
    this.store.save(next);
    this.eventBus.publish('context.updated', next, actorId, 'Context draft updated');
    return this.withAvailableActions(next);
  }

  get(contextId: string, contextVersion?: string): StoredContextAsset {
    if (!contextId.trim()) {
      throw new ContextLibraryValidationError('contextId is required.');
    }
    return this.withAvailableActions(this.store.get(contextId, contextVersion));
  }

  getVersions(contextId: string): StoredContextAsset[] {
    return this.store.getAll(contextId);
  }

  list(options: { nameContains?: string; lifecycle?: StoredContextAsset['lifecycle']; ownerId?: string } = {}): StoredContextAsset[] {
    return this.store.list(options).map((context) => this.withAvailableActions(context));
  }

  serialize(contextId: string, contextVersion: string) {
    const context = this.store.get(contextId, contextVersion);
    return this.serializer.serialize({
      document: context.document,
      vocabulary: context.vocabulary,
      hints: context.layoutHints,
      history: context.historicalContext.map((entry) => ({
        runId: entry.runId,
        summary: entry.summary,
        timestamp: new Date(entry.timestamp)
      }))
    });
  }

  previewWithPrompt(
    contextId: string,
    contextVersion: string,
    promptLibrary: { render(promptId: string, promptVersion: string, values: Record<string, string>): string },
    promptId: string,
    promptVersion: string,
    values: Record<string, string>
  ) {
    const serialized = this.serialize(contextId, contextVersion);
    return {
      prompt: promptLibrary.render(promptId, promptVersion, values),
      context: serialized.context,
      metadata: serialized.metadata,
      promptId,
      promptVersion,
      contextId,
      contextVersion
    };
  }

  share(contextId: string, actorId: string, reason: string): StoredContextAsset {
    return this.transition(contextId, 'Shared', actorId, reason);
  }

  deprecate(contextId: string, actorId: string, reason: string): StoredContextAsset {
    return this.transition(contextId, 'Deprecated', actorId, reason);
  }

  archive(contextId: string, actorId: string, reason: string): StoredContextAsset {
    return this.transition(contextId, 'Archived', actorId, reason);
  }

  listEvents(contextId?: string): ContextLibraryEvent[] {
    return this.store.listEvents(contextId);
  }

  private transition(
    contextId: string,
    lifecycle: StoredContextAsset['lifecycle'],
    actorId: string,
    reason: string
  ): StoredContextAsset {
    this.requireActor(actorId);
    if (!reason.trim()) {
      throw new ContextLibraryValidationError('Lifecycle transition reason is required.');
    }
    const current = this.store.get(contextId);
    this.validator.validateLifecycleTransition(current.lifecycle, lifecycle);
    const updated: StoredContextAsset = {
      ...current,
      lifecycle,
      updatedAt: new Date().toISOString()
    };
    updated.contentHash = this.hash(updated);
    const transitioned = this.store.transition(updated);
    const eventType: ContextLibraryEventType =
      lifecycle === 'Shared'
        ? 'context.shared'
        : lifecycle === 'Deprecated'
          ? 'context.deprecated'
          : lifecycle === 'Archived'
            ? 'context.archived'
            : 'context.updated';
    this.eventBus.publish(eventType, transitioned, actorId, reason);
    return this.withAvailableActions(transitioned);
  }

  private nextPatchVersion(version: string): string {
    const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
    if (!match) {
      throw new ContextLibraryValidationError('Current context version is not semantic.');
    }
    return `${match[1]}.${match[2]}.${Number(match[3]) + 1}`;
  }

  private requireActor(actorId: string): void {
    if (!actorId.trim()) {
      throw new ContextLibraryValidationError('actorId is required.');
    }
  }

  private hash(context: StoredContextAsset): string {
    const payload = {
      contextId: context.contextId,
      contextName: context.contextName,
      ownerId: context.ownerId,
      sourceId: context.sourceId,
      classification: context.classification,
      freshnessTimestamp: context.freshnessTimestamp,
      document: context.document,
      vocabulary: context.vocabulary,
      layoutHints: context.layoutHints,
      historicalContext: context.historicalContext,
      lifecycle: context.lifecycle,
      contextVersion: context.contextVersion
    };
    return createHash('sha256').update(JSON.stringify(payload)).digest('hex');
  }

  private withAvailableActions(context: StoredContextAsset): StoredContextAsset {
    const availableLifecycleActions: NonNullable<StoredContextAsset['availableLifecycleActions']> =
      context.lifecycle === 'Draft'
        ? ['share', 'deprecate', 'archive']
        : context.lifecycle === 'Shared'
          ? ['deprecate']
          : context.lifecycle === 'Deprecated'
            ? ['archive']
            : [];
    return { ...context, availableLifecycleActions };
  }
}
