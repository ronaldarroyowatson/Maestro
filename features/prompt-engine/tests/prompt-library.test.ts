import { mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { describe, expect, it } from 'vitest';
import {
  PromptLibraryService,
  PromptLibraryStore,
  PromptLibraryValidationError
} from '../index.js';

describe('Prompt Library primary domain', () => {
  it('creates a prompt draft with default governance metadata', () => {
    const store = new PromptLibraryStore();
    const library = new PromptLibraryService(store);
    const prompt = library.createDraft({
      promptName: 'Structured Extractor',
      ownerId: 'builder-a',
      title: 'Structured Extractor',
      template: 'Extract from {{document}}',
      variables: ['document'],
      intendedUse: 'Extract structured document fields'
    }, 'builder-a');

    expect(prompt.promptId).toBeTruthy();
    expect(prompt.promptVersion).toBe('1.0.0');
    expect(prompt.lifecycle).toBe('Draft');
    expect(prompt.prohibitedUse).toBe('None stated');
  });

  it('updates a draft as a new immutable prompt version', () => {
    const store = new PromptLibraryStore();
    const library = new PromptLibraryService(store);
    const draft = library.createDraft({
      promptName: 'Reviewer',
      ownerId: 'builder-a',
      title: 'Reviewer',
      template: 'Review {{document}}',
      variables: ['document'],
      intendedUse: 'Review document quality'
    }, 'builder-a');
    const updated = library.updateDraft({
      promptId: draft.promptId,
      template: 'Review the following carefully:\n{{document}}'
    }, 'builder-a');

    expect(updated.promptVersion).toBe('1.0.1');
    expect(library.getVersions(draft.promptId)).toHaveLength(2);
  });

  it('renders prompt variables without executing provider behavior', () => {
    const store = new PromptLibraryStore();
    const library = new PromptLibraryService(store);
    const prompt = library.createDraft({
      promptName: 'Summarizer',
      ownerId: 'builder-a',
      title: 'Summarizer',
      template: 'Summarize {{document}} for {{audience}}',
      variables: ['document', 'audience'],
      intendedUse: 'Create a summary'
    }, 'builder-a');

    const rendered = library.render(prompt.promptId, prompt.promptVersion, {
      document: 'Quarterly report',
      audience: 'operators'
    });
    expect(rendered).toBe('Summarize Quarterly report for operators');
  });

  it('shares, deprecates, and archives a prompt', () => {
    const store = new PromptLibraryStore();
    const library = new PromptLibraryService(store);
    const prompt = library.createDraft({
      promptName: 'Classifier',
      ownerId: 'builder-a',
      title: 'Classifier',
      template: 'Classify {{document}}',
      variables: ['document'],
      intendedUse: 'Classify input documents'
    }, 'builder-a');

    expect(library.share(prompt.promptId, 'reviewer-a', 'Ready for reuse').lifecycle).toBe('Shared');
    expect(library.deprecate(prompt.promptId, 'reviewer-a', 'Replacement available').lifecycle).toBe('Deprecated');
    expect(library.archive(prompt.promptId, 'reviewer-a', 'No longer maintained').lifecycle).toBe('Archived');
  });

  it('prevents shared prompts from being mutated in place', () => {
    const store = new PromptLibraryStore();
    const library = new PromptLibraryService(store);
    const prompt = library.createDraft({
      promptName: 'Extractor',
      ownerId: 'builder-a',
      title: 'Extractor',
      template: 'Extract {{document}}',
      variables: ['document'],
      intendedUse: 'Extract fields'
    }, 'builder-a');
    library.share(prompt.promptId, 'reviewer-a', 'Ready');

    expect(() => library.updateDraft({
      promptId: prompt.promptId,
      template: 'Changed {{document}}'
    }, 'builder-a')).toThrow(/Only a Draft prompt/i);
  });

  it('rejects missing variables and secret-like prompt content', () => {
    const store = new PromptLibraryStore();
    const library = new PromptLibraryService(store);

    expect(() => library.createDraft({
      promptName: 'Bad Prompt',
      ownerId: 'builder-a',
      title: 'Bad Prompt',
      template: 'Use {{document}}',
      variables: [],
      intendedUse: 'Test missing variable'
    }, 'builder-a')).toThrow(PromptLibraryValidationError);

    expect(() => library.createDraft({
      promptName: 'Secret Prompt',
      ownerId: 'builder-a',
      title: 'Secret Prompt',
      template: 'apiKey=secret-value',
      variables: [],
      intendedUse: 'Test secret rejection'
    }, 'builder-a')).toThrow(PromptLibraryValidationError);
  });

  it('records lifecycle events and persists prompt state across restart', () => {
    const directory = mkdtempSync(join(tmpdir(), 'maestro-prompt-library-'));
    const dbPath = join(directory, 'prompts.db');
    const firstStore = new PromptLibraryStore(dbPath);
    const firstLibrary = new PromptLibraryService(firstStore);
    const prompt = firstLibrary.createDraft({
      promptName: 'Persistent Prompt',
      ownerId: 'builder-a',
      title: 'Persistent Prompt',
      template: 'Process {{document}}',
      variables: ['document'],
      intendedUse: 'Test persistence'
    }, 'builder-a');
    firstLibrary.share(prompt.promptId, 'reviewer-a', 'Ready');
    firstStore.close();

    const secondStore = new PromptLibraryStore(dbPath);
    const secondLibrary = new PromptLibraryService(secondStore);
    expect(secondLibrary.get(prompt.promptId).lifecycle).toBe('Shared');
    expect(secondLibrary.listEvents(prompt.promptId)).toHaveLength(2);
  });

  it('filters prompt lists by lifecycle and name', () => {
    const store = new PromptLibraryStore();
    const library = new PromptLibraryService(store);
    const prompt = library.createDraft({
      promptName: 'Invoice Parser',
      ownerId: 'builder-a',
      title: 'Invoice Parser',
      template: 'Parse {{document}}',
      variables: ['document'],
      intendedUse: 'Parse invoices'
    }, 'builder-a');
    library.share(prompt.promptId, 'reviewer-a', 'Ready');

    expect(library.list({ lifecycle: 'Shared' })).toHaveLength(1);
    expect(library.list({ nameContains: 'invoice' })).toHaveLength(1);
  });
});
