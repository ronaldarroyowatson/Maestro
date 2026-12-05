import { mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { describe, expect, it } from 'vitest';
import {
  ContextLibraryService,
  ContextLibraryStore,
  ContextLibraryValidationError
} from '../index.js';

describe('Maestro Context Library', () => {
  it('creates a context draft with classified structured data', () => {
    const store = new ContextLibraryStore();
    const library = new ContextLibraryService(store);
    const context = library.createDraft({
      contextName: 'Invoice Parsing Context',
      ownerId: 'builder-a',
      sourceId: 'invoice-documentation',
      classification: 'internal',
      freshnessTimestamp: '2026-12-04T12:00:00.000Z',
      document: {
        documentId: 'invoice-1',
        text: 'Invoice number and line items',
        pageNumber: 1
      },
      vocabulary: [{ term: 'PO', definition: 'Purchase order' }],
      layoutHints: [{ name: 'table', value: 'first table contains line items' }]
    }, 'builder-a');

    expect(context.contextId).toBeTruthy();
    expect(context.contextVersion).toBe('1.0.0');
    expect(context.lifecycle).toBe('Draft');
    expect(context.document.documentId).toBe('invoice-1');
  });

  it('updates a draft as a new immutable context version', () => {
    const store = new ContextLibraryStore();
    const library = new ContextLibraryService(store);
    const draft = library.createDraft({
      contextName: 'Policy Context',
      ownerId: 'builder-a',
      sourceId: 'policy-repository',
      classification: 'restricted',
      freshnessTimestamp: '2026-12-04T12:00:00.000Z',
      document: { documentId: 'policy-1', text: 'Policy context' }
    }, 'builder-a');
    const updated = library.updateDraft({
      contextId: draft.contextId,
      document: { documentId: 'policy-1', text: 'Updated policy context', pageNumber: 2 }
    }, 'builder-a');

    expect(updated.contextVersion).toBe('1.0.1');
    expect(library.getVersions(draft.contextId)).toHaveLength(2);
  });

  it('prevents shared contexts from being mutated in place', () => {
    const store = new ContextLibraryStore();
    const library = new ContextLibraryService(store);
    const context = library.createDraft({
      contextName: 'Shared Context',
      ownerId: 'builder-a',
      sourceId: 'source-a',
      classification: 'public',
      freshnessTimestamp: '2026-12-04T12:00:00.000Z',
      document: { documentId: 'doc-a', text: 'Shared text' }
    }, 'builder-a');
    library.share(context.contextId, 'reviewer-a', 'Ready for reuse');

    expect(() => library.updateDraft({
      contextId: context.contextId,
      document: { documentId: 'doc-a', text: 'Changed text' }
    }, 'builder-a')).toThrow(/Only a Draft context/i);
  });

  it('shares, deprecates, and archives contexts', () => {
    const store = new ContextLibraryStore();
    const library = new ContextLibraryService(store);
    const context = library.createDraft({
      contextName: 'Retirement Context',
      ownerId: 'builder-a',
      sourceId: 'source-a',
      classification: 'internal',
      freshnessTimestamp: '2026-12-04T12:00:00.000Z',
      document: { documentId: 'doc-a', text: 'Context text' }
    }, 'builder-a');

    expect(library.share(context.contextId, 'reviewer-a', 'Ready').lifecycle).toBe('Shared');
    expect(library.deprecate(context.contextId, 'reviewer-a', 'Replacement').lifecycle).toBe('Deprecated');
    expect(library.archive(context.contextId, 'reviewer-a', 'Retired').lifecycle).toBe('Archived');
  });

  it('serializes document, vocabulary, layout, and history deterministically', () => {
    const store = new ContextLibraryStore();
    const library = new ContextLibraryService(store);
    const context = library.createDraft({
      contextName: 'Serialized Context',
      ownerId: 'builder-a',
      sourceId: 'source-a',
      classification: 'internal',
      freshnessTimestamp: '2026-12-04T12:00:00.000Z',
      document: { documentId: 'doc-a', text: 'Document text', pageNumber: 3 },
      vocabulary: [{ term: 'SKU', definition: 'Stock keeping unit' }],
      layoutHints: [{ name: 'table', value: 'header row in first position' }],
      historicalContext: [{ runId: 'run-a', summary: 'Previous extraction', timestamp: '2026-12-03T12:00:00.000Z' }]
    }, 'builder-a');
    const serialized = library.serialize(context.contextId, context.contextVersion);

    expect(serialized.context).toContain('DOCUMENT_ID: doc-a');
    expect(serialized.context).toContain('SKU: Stock keeping unit');
    expect(serialized.context).toContain('table: header row in first position');
    expect(serialized.metadata.vocabularyCount).toBe(1);
  });

  it('rejects secret-like document context and invalid timestamps', () => {
    const store = new ContextLibraryStore();
    const library = new ContextLibraryService(store);

    expect(() => library.createDraft({
      contextName: 'Bad Context',
      ownerId: 'builder-a',
      sourceId: 'source-a',
      classification: 'internal',
      freshnessTimestamp: 'not-a-date',
      document: { documentId: 'doc-a', text: 'Document text' }
    }, 'builder-a')).toThrow(ContextLibraryValidationError);

    expect(() => library.createDraft({
      contextName: 'Secret Context',
      ownerId: 'builder-a',
      sourceId: 'source-a',
      classification: 'restricted',
      freshnessTimestamp: '2026-12-04T12:00:00.000Z',
      document: { documentId: 'doc-a', text: 'apiKey=secret-value' }
    }, 'builder-a')).toThrow(ContextLibraryValidationError);
  });

  it('records lifecycle events and persists context across restart', () => {
    const directory = mkdtempSync(join(tmpdir(), 'maestro-context-library-'));
    const dbPath = join(directory, 'contexts.db');
    const firstStore = new ContextLibraryStore(dbPath);
    const firstLibrary = new ContextLibraryService(firstStore);
    const context = firstLibrary.createDraft({
      contextName: 'Persistent Context',
      ownerId: 'builder-a',
      sourceId: 'source-a',
      classification: 'internal',
      freshnessTimestamp: '2026-12-04T12:00:00.000Z',
      document: { documentId: 'doc-a', text: 'Persistent text' }
    }, 'builder-a');
    firstLibrary.share(context.contextId, 'reviewer-a', 'Ready');
    firstStore.close();

    const secondStore = new ContextLibraryStore(dbPath);
    const secondLibrary = new ContextLibraryService(secondStore);
    expect(secondLibrary.get(context.contextId).lifecycle).toBe('Shared');
    expect(secondLibrary.listEvents(context.contextId)).toHaveLength(2);
  });

  it('filters context lists by name, lifecycle, and owner', () => {
    const store = new ContextLibraryStore();
    const library = new ContextLibraryService(store);
    library.createDraft({
      contextName: 'Invoice Context',
      ownerId: 'team-a',
      sourceId: 'invoice-source',
      classification: 'internal',
      freshnessTimestamp: '2026-12-04T12:00:00.000Z',
      document: { documentId: 'invoice-1', text: 'Invoice text' }
    }, 'builder-a');

    expect(library.list({ nameContains: 'invoice' })).toHaveLength(1);
    expect(library.list({ ownerId: 'team-a' })).toHaveLength(1);
    expect(library.list({ lifecycle: 'Draft' })).toHaveLength(1);
  });

  it('rejects malformed context identity and unsupported lifecycle transitions', () => {
    const store = new ContextLibraryStore();
    const library = new ContextLibraryService(store);
    expect(() => library.createDraft({
      contextName: '',
      ownerId: 'builder-a',
      sourceId: 'source-a',
      classification: 'public',
      freshnessTimestamp: '2026-12-04T12:00:00.000Z',
      document: { documentId: 'doc-a', text: 'Text' }
    }, 'builder-a')).toThrow(ContextLibraryValidationError);

    const context = library.createDraft({
      contextName: 'Valid Context',
      ownerId: 'builder-a',
      sourceId: 'source-a',
      classification: 'public',
      freshnessTimestamp: '2026-12-04T12:00:00.000Z',
      document: { documentId: 'doc-a', text: 'Text' }
    }, 'builder-a');
    library.share(context.contextId, 'reviewer-a', 'Ready');
    expect(() => library.archive(context.contextId, 'reviewer-a', 'Too soon'))
      .toThrow(ContextLibraryValidationError);
  });
});
