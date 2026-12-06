import { createHash, randomUUID } from 'node:crypto';
import type {
  CreatePromptInput,
  PromptLibraryEvent,
  PromptLibraryEventType,
  PromptTemplate,
  StoredPrompt,
  UpdatePromptInput
} from '../../models/types.js';
import { ContextInjector } from '../context-injector/index.js';
import { PromptLibraryEventBus } from '../prompt-library-event-bus/index.js';
import { PromptLibraryStore } from '../prompt-library-store/index.js';
import {
  PromptLibraryValidationError,
  PromptLibraryValidator
} from '../prompt-library-validator/index.js';

export class PromptLibraryService {
  readonly validator = new PromptLibraryValidator();
  readonly eventBus: PromptLibraryEventBus;
  private readonly contextInjector = new ContextInjector();

  constructor(private readonly store: PromptLibraryStore) {
    this.eventBus = new PromptLibraryEventBus(store);
  }

  createDraft(input: CreatePromptInput, actorId: string): StoredPrompt {
    this.requireActor(actorId);
    this.validator.validateCreate(input);
    const now = new Date().toISOString();
    const prompt: StoredPrompt = {
      promptId: `prompt-${randomUUID()}`,
      promptName: input.promptName.trim(),
      ownerId: input.ownerId.trim(),
      title: input.title.trim(),
      template: input.template,
      variables: [...new Set(input.variables ?? [])],
      intendedUse: input.intendedUse.trim(),
      prohibitedUse: input.prohibitedUse?.trim() || 'None stated',
      knownLimitations: [...(input.knownLimitations ?? [])],
      lifecycle: 'Draft',
      promptVersion: '1.0.0',
      contentHash: '',
      createdAt: now,
      updatedAt: now
    };
    prompt.contentHash = this.hash(prompt);
    this.validator.validateStored(prompt);
    this.store.save(prompt);
    this.eventBus.publish('prompt.created', prompt, actorId, 'Prompt draft created');
    return this.withAvailableActions(prompt);
  }

  updateDraft(input: UpdatePromptInput, actorId: string): StoredPrompt {
    this.requireActor(actorId);
    this.validator.validateUpdate(input);
    const current = this.store.get(input.promptId);
    if (current.lifecycle !== 'Draft') {
      throw new PromptLibraryValidationError(
        'Only a Draft prompt can be updated in place.'
      );
    }

    const next: StoredPrompt = {
      ...current,
      promptName: input.promptName?.trim() ?? current.promptName,
      ownerId: input.ownerId?.trim() ?? current.ownerId,
      title: input.title?.trim() ?? current.title,
      template: input.template ?? current.template,
      variables: input.variables ? [...new Set(input.variables)] : current.variables,
      intendedUse: input.intendedUse?.trim() ?? current.intendedUse,
      prohibitedUse: input.prohibitedUse?.trim() ?? current.prohibitedUse,
      knownLimitations: input.knownLimitations
        ? [...input.knownLimitations]
        : current.knownLimitations,
      promptVersion: this.nextPatchVersion(current.promptVersion),
      updatedAt: new Date().toISOString()
    };
    next.contentHash = this.hash(next);
    this.validator.validateStored(next);
    this.store.save(next);
    this.eventBus.publish('prompt.updated', next, actorId, 'Prompt draft updated');
    return this.withAvailableActions(next);
  }

  get(promptId: string, promptVersion?: string): StoredPrompt {
    if (!promptId.trim()) {
      throw new PromptLibraryValidationError('promptId is required.');
    }
    return this.withAvailableActions(this.store.get(promptId, promptVersion));
  }

  getVersions(promptId: string): StoredPrompt[] {
    return this.store.getAll(promptId);
  }

  list(options: { nameContains?: string; lifecycle?: StoredPrompt['lifecycle']; ownerId?: string } = {}): StoredPrompt[] {
    return this.store.list(options).map((prompt) => this.withAvailableActions(prompt));
  }

  render(promptId: string, promptVersion: string, values: Record<string, string>): string {
    const prompt = this.store.get(promptId, promptVersion);
    return this.contextInjector.inject(prompt.template, values);
  }

  share(promptId: string, actorId: string, reason: string): StoredPrompt {
    return this.transition(promptId, 'Shared', actorId, reason);
  }

  deprecate(promptId: string, actorId: string, reason: string): StoredPrompt {
    return this.transition(promptId, 'Deprecated', actorId, reason);
  }

  archive(promptId: string, actorId: string, reason: string): StoredPrompt {
    return this.transition(promptId, 'Archived', actorId, reason);
  }

  listEvents(promptId?: string): PromptLibraryEvent[] {
    return this.store.listEvents(promptId);
  }

  private transition(
    promptId: string,
    lifecycle: StoredPrompt['lifecycle'],
    actorId: string,
    reason: string
  ): StoredPrompt {
    this.requireActor(actorId);
    if (!reason.trim()) {
      throw new PromptLibraryValidationError('Lifecycle transition reason is required.');
    }
    const current = this.store.get(promptId);
    this.validator.validateLifecycleTransition(current.lifecycle, lifecycle);
    const updated: StoredPrompt = {
      ...current,
      lifecycle,
      updatedAt: new Date().toISOString()
    };
    updated.contentHash = this.hash(updated);
    const transitioned = this.store.transition(updated);

    const eventType: PromptLibraryEventType =
      lifecycle === 'Shared'
        ? 'prompt.shared'
        : lifecycle === 'Deprecated'
          ? 'prompt.deprecated'
          : lifecycle === 'Archived'
            ? 'prompt.archived'
            : 'prompt.updated';
    this.eventBus.publish(eventType, transitioned, actorId, reason);
    return this.withAvailableActions(transitioned);
  }

  private nextPatchVersion(version: string): string {
    const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
    if (!match) {
      throw new PromptLibraryValidationError('Current prompt version is not semantic.');
    }
    return `${match[1]}.${match[2]}.${Number(match[3]) + 1}`;
  }

  private requireActor(actorId: string): void {
    if (!actorId.trim()) {
      throw new PromptLibraryValidationError('actorId is required.');
    }
  }

  private hash(prompt: StoredPrompt): string {
    const payload = {
      promptId: prompt.promptId,
      promptName: prompt.promptName,
      ownerId: prompt.ownerId,
      title: prompt.title,
      template: prompt.template,
      variables: prompt.variables,
      intendedUse: prompt.intendedUse,
      prohibitedUse: prompt.prohibitedUse,
      knownLimitations: prompt.knownLimitations,
      lifecycle: prompt.lifecycle,
      promptVersion: prompt.promptVersion
    };
    return createHash('sha256').update(JSON.stringify(payload)).digest('hex');
  }

  private withAvailableActions(prompt: StoredPrompt): StoredPrompt {
    const availableLifecycleActions: NonNullable<StoredPrompt['availableLifecycleActions']> =
      prompt.lifecycle === 'Draft'
        ? ['share', 'deprecate', 'archive']
        : prompt.lifecycle === 'Shared'
          ? ['deprecate']
          : prompt.lifecycle === 'Deprecated'
            ? ['archive']
            : [];
    return { ...prompt, availableLifecycleActions };
  }
}
