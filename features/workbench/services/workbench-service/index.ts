import { createHash, randomUUID } from 'node:crypto';
import type {
  CreateWorkbenchSessionInput,
  UpdateWorkbenchSessionInput,
  WorkbenchEvent,
  WorkbenchSession,
  WorkbenchValidationState
} from '../../models/types.js';
import {
  WorkbenchValidator,
  WorkbenchValidationError
} from '../../models/validation.js';
import type { PromptLibraryStore } from '../../../prompt-engine/services/prompt-library-store/index.js';
import type { ContextLibraryStore } from '../../../context-engine/services/context-library-store/index.js';
import { WorkbenchStore } from '../workbench-store/index.js';
import { WorkbenchEventBus } from '../workbench-event-bus/index.js';
import { WorkbenchPreviewService } from '../workbench-preview/index.js';

export class WorkbenchService {
  readonly validator = new WorkbenchValidator();
  readonly eventBus: WorkbenchEventBus;
  readonly preview: WorkbenchPreviewService;

  constructor(
    private readonly store: WorkbenchStore,
    promptStore: PromptLibraryStore,
    contextStore: ContextLibraryStore
  ) {
    this.eventBus = new WorkbenchEventBus(store);
    this.preview = new WorkbenchPreviewService(promptStore, contextStore);
  }

  createSession(input: CreateWorkbenchSessionInput, actorId: string): WorkbenchSession {
    this.requireActor(actorId);
    this.validator.validateCreate(input);
    const now = new Date().toISOString();
    let preview;
    try {
      preview = this.preview.compose(
        input.promptId,
        input.promptVersion,
        input.contextId,
        input.contextVersion,
        input.previewValues ?? {}
      );
    } catch (error) {
      throw new WorkbenchValidationError(
        `Session assets could not be resolved: ${error instanceof Error ? error.message : 'unknown error'}`
      );
    }
    const session: WorkbenchSession = {
      sessionId: `workbench-session-${randomUUID()}`,
      sessionName: input.sessionName.trim(),
      ownerId: input.ownerId.trim(),
      promptId: input.promptId,
      promptVersion: input.promptVersion,
      contextId: input.contextId,
      contextVersion: input.contextVersion,
      previewValues: { ...(input.previewValues ?? {}) },
      validationState: preview.validationState,
      lifecycle: 'Draft',
      sessionVersion: '1.0.0',
      contentHash: '',
      createdAt: now,
      updatedAt: now
    };
    session.contentHash = this.hash(session);
    this.validator.validateSession(session);
    this.store.save(session);
    this.eventBus.publish('workbench.session.created', session, actorId, 'Workbench session created');
    if (preview.validationState !== 'valid') {
      this.eventBus.publish(
        'workbench.preview.validation-failed',
        session,
        actorId,
        `Preview validation: ${preview.validationState}`
      );
    }
    return this.withAvailableActions(session);
  }

  updateSession(input: UpdateWorkbenchSessionInput, actorId: string): WorkbenchSession {
    this.requireActor(actorId);
    this.validator.validateUpdate(input);
    const current = this.store.get(input.sessionId);
    if (current.lifecycle !== 'Draft') {
      throw new WorkbenchValidationError('Only a Draft Workbench session can be updated.');
    }

    const nextPromptId = input.promptId ?? current.promptId;
    const nextPromptVersion = input.promptVersion ?? current.promptVersion;
    const nextContextId = input.contextId ?? current.contextId;
    const nextContextVersion = input.contextVersion ?? current.contextVersion;
    const nextValues = input.previewValues
      ? { ...input.previewValues }
      : { ...current.previewValues };
    let preview;
    try {
      preview = this.preview.compose(
        nextPromptId,
        nextPromptVersion,
        nextContextId,
        nextContextVersion,
        nextValues
      );
    } catch (error) {
      throw new WorkbenchValidationError(
        `Session assets could not be resolved: ${error instanceof Error ? error.message : 'unknown error'}`
      );
    }
    const next: WorkbenchSession = {
      ...current,
      sessionName: input.sessionName?.trim() ?? current.sessionName,
      ownerId: input.ownerId?.trim() ?? current.ownerId,
      promptId: nextPromptId,
      promptVersion: nextPromptVersion,
      contextId: nextContextId,
      contextVersion: nextContextVersion,
      previewValues: nextValues,
      validationState: preview.validationState,
      sessionVersion: this.nextPatchVersion(current.sessionVersion),
      updatedAt: new Date().toISOString()
    };
    next.contentHash = this.hash(next);
    this.store.save(next);
    this.eventBus.publish('workbench.session.updated', next, actorId, 'Workbench session updated');
    return this.withAvailableActions(next);
  }

  get(
    sessionId: string,
    sessionVersion?: string,
    actorId = 'otto-command-service'
  ): WorkbenchSession {
    if (!sessionId.trim()) {
      throw new WorkbenchValidationError('sessionId is required.');
    }
    const session = this.store.get(sessionId, sessionVersion);
    this.eventBus.publish(
      'workbench.session.opened',
      session,
      actorId,
      'Workbench session opened'
    );
    return this.withAvailableActions(session);
  }

  list(): WorkbenchSession[] {
    return this.store.list().map((session) => this.withAvailableActions(session));
  }

  compose(
    sessionId: string,
    sessionVersion?: string,
    actorId = 'otto-command-service'
  ) {
    const session = this.store.get(sessionId, sessionVersion);
    const preview = this.preview.compose(
      session.promptId,
      session.promptVersion,
      session.contextId,
      session.contextVersion,
      session.previewValues
    );
    this.eventBus.publish(
      preview.validationState === 'valid'
        ? 'workbench.preview.composed'
        : 'workbench.preview.validation-failed',
      session,
      actorId,
      `Workbench preview: ${preview.validationState}`
    );
    return preview;
  }

  archive(sessionId: string, actorId: string, reason: string): WorkbenchSession {
    this.requireActor(actorId);
    if (!reason.trim()) {
      throw new WorkbenchValidationError('Lifecycle transition reason is required.');
    }
    const current = this.store.get(sessionId);
    this.validator.validateLifecycleTransition(current.lifecycle, 'Archived');
    const archived: WorkbenchSession = {
      ...current,
      lifecycle: 'Archived',
      updatedAt: new Date().toISOString()
    };
    archived.contentHash = this.hash(archived);
    const result = this.store.archive(archived);
    this.eventBus.publish(
      'workbench.session.archived',
      result,
      actorId,
      reason
    );
    return this.withAvailableActions(result);
  }

  listEvents(sessionId?: string): WorkbenchEvent[] {
    return this.store.listEvents(sessionId);
  }

  private nextPatchVersion(version: string): string {
    const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
    if (!match) {
      throw new WorkbenchValidationError('Current session version is not semantic.');
    }
    return `${match[1]}.${match[2]}.${Number(match[3]) + 1}`;
  }

  private requireActor(actorId: string): void {
    if (!actorId.trim()) {
      throw new WorkbenchValidationError('actorId is required.');
    }
  }

  private hash(session: WorkbenchSession): string {
    const payload = {
      sessionId: session.sessionId,
      sessionName: session.sessionName,
      ownerId: session.ownerId,
      promptId: session.promptId,
      promptVersion: session.promptVersion,
      contextId: session.contextId,
      contextVersion: session.contextVersion,
      previewValues: session.previewValues,
      validationState: session.validationState,
      lifecycle: session.lifecycle,
      sessionVersion: session.sessionVersion
    };
    return createHash('sha256').update(JSON.stringify(payload)).digest('hex');
  }

  private withAvailableActions(session: WorkbenchSession): WorkbenchSession {
    return {
      ...session,
      availableLifecycleActions: session.lifecycle === 'Draft' ? ['archive'] : []
    };
  }
}
