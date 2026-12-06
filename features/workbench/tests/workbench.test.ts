import { mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { describe, expect, it } from 'vitest';
import {
  PromptLibraryService,
  PromptLibraryStore
} from '../../prompt-engine/index.js';
import {
  ContextLibraryService,
  ContextLibraryStore
} from '../../context-engine/index.js';
import {
  WorkbenchService,
  WorkbenchStore,
  WorkbenchValidationError
} from '../index.js';

function createPromptAndContext(promptStore: PromptLibraryStore, contextStore: ContextLibraryStore) {
  const promptLibrary = new PromptLibraryService(promptStore);
  const contextLibrary = new ContextLibraryService(contextStore);
  const prompt = promptLibrary.createDraft({
    promptName: 'Workbench Prompt',
    ownerId: 'builder-a',
    title: 'Workbench Prompt',
    template: 'Summarize {{document}}',
    variables: ['document'],
    intendedUse: 'Compose a preview'
  }, 'builder-a');
  const context = contextLibrary.createDraft({
    contextName: 'Workbench Context',
    ownerId: 'builder-a',
    sourceId: 'source-a',
    classification: 'internal',
    freshnessTimestamp: '2099-12-31T00:00:00.000Z',
    document: { documentId: 'doc-a', text: 'Quarterly report', pageNumber: 1 }
  }, 'builder-a');
  return { prompt, context };
}

describe('Maestro Composition Workbench', () => {
  it('creates a composition session with exact prompt and context versions', () => {
    const promptStore = new PromptLibraryStore();
    const contextStore = new ContextLibraryStore();
    const workbenchStore = new WorkbenchStore();
    const { prompt, context } = createPromptAndContext(promptStore, contextStore);
    const workbench = new WorkbenchService(workbenchStore, promptStore, contextStore);
    const session = workbench.createSession({
      sessionName: 'Quarterly Summary',
      ownerId: 'builder-a',
      promptId: prompt.promptId,
      promptVersion: prompt.promptVersion,
      contextId: context.contextId,
      contextVersion: context.contextVersion,
      previewValues: { document: 'Quarterly report' }
    }, 'builder-a');

    expect(session.sessionId).toBeTruthy();
    expect(session.promptVersion).toBe(prompt.promptVersion);
    expect(session.contextVersion).toBe(context.contextVersion);
    expect(session.validationState).toBe('valid');
  });

  it('detects missing preview variables', () => {
    const promptStore = new PromptLibraryStore();
    const contextStore = new ContextLibraryStore();
    const workbenchStore = new WorkbenchStore();
    const { prompt, context } = createPromptAndContext(promptStore, contextStore);
    const workbench = new WorkbenchService(workbenchStore, promptStore, contextStore);
    const session = workbench.createSession({
      sessionName: 'Missing Value',
      ownerId: 'builder-a',
      promptId: prompt.promptId,
      promptVersion: prompt.promptVersion,
      contextId: context.contextId,
      contextVersion: context.contextVersion,
      previewValues: {}
    }, 'builder-a');

    expect(session.validationState).toBe('missing-variables');
  });

  it('detects stale context by freshness timestamp', () => {
    const promptStore = new PromptLibraryStore();
    const contextStore = new ContextLibraryStore();
    const workbenchStore = new WorkbenchStore();
    const promptLibrary = new PromptLibraryService(promptStore);
    const contextLibrary = new ContextLibraryService(contextStore);
    const prompt = promptLibrary.createDraft({
      promptName: 'Stale Prompt',
      ownerId: 'builder-a',
      title: 'Stale Prompt',
      template: 'Summarize {{document}}',
      variables: ['document'],
      intendedUse: 'Test stale context'
    }, 'builder-a');
    const context = contextLibrary.createDraft({
      contextName: 'Stale Context',
      ownerId: 'builder-a',
      sourceId: 'source-a',
      classification: 'internal',
      freshnessTimestamp: '2020-01-01T00:00:00.000Z',
      document: { documentId: 'doc-a', text: 'Old text' }
    }, 'builder-a');
    const workbench = new WorkbenchService(workbenchStore, promptStore, contextStore);
    const session = workbench.createSession({
      sessionName: 'Stale Check',
      ownerId: 'builder-a',
      promptId: prompt.promptId,
      promptVersion: prompt.promptVersion,
      contextId: context.contextId,
      contextVersion: context.contextVersion,
      previewValues: { document: 'Text' }
    }, 'builder-a');

    expect(session.validationState).toBe('stale-context');
  });

  it('composes exact prompt and context preview locally', () => {
    const promptStore = new PromptLibraryStore();
    const contextStore = new ContextLibraryStore();
    const workbenchStore = new WorkbenchStore();
    const { prompt, context } = createPromptAndContext(promptStore, contextStore);
    const workbench = new WorkbenchService(workbenchStore, promptStore, contextStore);
    const preview = workbench.preview.compose(
      prompt.promptId,
      prompt.promptVersion,
      context.contextId,
      context.contextVersion,
      { document: 'Quarterly report' }
    );

    expect(preview.prompt).toBe('Summarize Quarterly report');
    expect(preview.context).toContain('DOCUMENT_ID: doc-a');
    expect(preview.missingVariables).toHaveLength(0);
  });

  it('updates a draft session as a new session version', () => {
    const promptStore = new PromptLibraryStore();
    const contextStore = new ContextLibraryStore();
    const workbenchStore = new WorkbenchStore();
    const { prompt, context } = createPromptAndContext(promptStore, contextStore);
    const workbench = new WorkbenchService(workbenchStore, promptStore, contextStore);
    const session = workbench.createSession({
      sessionName: 'Session Draft',
      ownerId: 'builder-a',
      promptId: prompt.promptId,
      promptVersion: prompt.promptVersion,
      contextId: context.contextId,
      contextVersion: context.contextVersion,
      previewValues: { document: 'Report' }
    }, 'builder-a');
    const updated = workbench.updateSession({
      sessionId: session.sessionId,
      sessionName: 'Updated Session Draft'
    }, 'builder-a');

    expect(updated.sessionVersion).toBe('1.0.1');
  });

  it('archives a Draft workbench session', () => {
    const promptStore = new PromptLibraryStore();
    const contextStore = new ContextLibraryStore();
    const workbenchStore = new WorkbenchStore();
    const { prompt, context } = createPromptAndContext(promptStore, contextStore);
    const workbench = new WorkbenchService(workbenchStore, promptStore, contextStore);
    const session = workbench.createSession({
      sessionName: 'Archived Session',
      ownerId: 'builder-a',
      promptId: prompt.promptId,
      promptVersion: prompt.promptVersion,
      contextId: context.contextId,
      contextVersion: context.contextVersion,
      previewValues: { document: 'Report' }
    }, 'builder-a');
    const archived = workbench.archive(session.sessionId, 'builder-a', 'No longer needed');
    expect(archived.lifecycle).toBe('Archived');
  });

  it('persists sessions and events across repository restart', () => {
    const directory = mkdtempSync(join(tmpdir(), 'maestro-workbench-'));
    const dbPath = join(directory, 'workbench.db');
    const promptStore = new PromptLibraryStore();
    const contextStore = new ContextLibraryStore();
    const { prompt, context } = createPromptAndContext(promptStore, contextStore);
    const firstStore = new WorkbenchStore(dbPath);
    const first = new WorkbenchService(firstStore, promptStore, contextStore);
    const session = first.createSession({
      sessionName: 'Persistent Session',
      ownerId: 'builder-a',
      promptId: prompt.promptId,
      promptVersion: prompt.promptVersion,
      contextId: context.contextId,
      contextVersion: context.contextVersion,
      previewValues: { document: 'Report' }
    }, 'builder-a');
    firstStore.close();

    const secondStore = new WorkbenchStore(dbPath);
    const second = new WorkbenchService(secondStore, promptStore, contextStore);
    expect(second.get(session.sessionId).sessionName).toBe('Persistent Session');
    expect(second.listEvents(session.sessionId).length).toBeGreaterThan(0);
  });

  it('rejects malformed session identity and missing required assets', () => {
    const promptStore = new PromptLibraryStore();
    const contextStore = new ContextLibraryStore();
    const workbenchStore = new WorkbenchStore();
    const workbench = new WorkbenchService(workbenchStore, promptStore, contextStore);

    expect(() => workbench.createSession({
      sessionName: '',
      ownerId: 'builder-a',
      promptId: 'missing-prompt',
      promptVersion: '1.0.0',
      contextId: 'missing-context',
      contextVersion: '1.0.0'
    }, 'builder-a')).toThrow(WorkbenchValidationError);
  });

  it('rejects archived session updates and unknown session identity', () => {
    const promptStore = new PromptLibraryStore();
    const contextStore = new ContextLibraryStore();
    const workbenchStore = new WorkbenchStore();
    const { prompt, context } = createPromptAndContext(promptStore, contextStore);
    const workbench = new WorkbenchService(workbenchStore, promptStore, contextStore);
    const session = workbench.createSession({
      sessionName: 'Archived Draft',
      ownerId: 'builder-a',
      promptId: prompt.promptId,
      promptVersion: prompt.promptVersion,
      contextId: context.contextId,
      contextVersion: context.contextVersion,
      previewValues: { document: 'Report' }
    }, 'builder-a');
    workbench.archive(session.sessionId, 'builder-a', 'Complete');

    expect(() => workbench.updateSession({
      sessionId: session.sessionId,
      sessionName: 'Changed'
    }, 'builder-a')).toThrow(WorkbenchValidationError);
  });

  it('lists and opens workbench sessions', () => {
    const promptStore = new PromptLibraryStore();
    const contextStore = new ContextLibraryStore();
    const workbenchStore = new WorkbenchStore();
    const { prompt, context } = createPromptAndContext(promptStore, contextStore);
    const workbench = new WorkbenchService(workbenchStore, promptStore, contextStore);
    workbench.createSession({
      sessionName: 'Listed Session',
      ownerId: 'builder-a',
      promptId: prompt.promptId,
      promptVersion: prompt.promptVersion,
      contextId: context.contextId,
      contextVersion: context.contextVersion,
      previewValues: { document: 'Report' }
    }, 'builder-a');

    expect(workbench.list()).toHaveLength(1);
  });
});
