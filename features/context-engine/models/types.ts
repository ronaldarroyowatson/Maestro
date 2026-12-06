/** Raw document context payload from upstream pipeline nodes. */
export interface DocumentContext {
  documentId: string;
  text: string;
  pageNumber?: number;
}

/** Vocabulary context entries available for domain guidance. */
export interface VocabularyEntry {
  term: string;
  definition: string;
}

/** Layout hint metadata for OCR and parsing guidance. */
export interface LayoutHint {
  name: string;
  value: string;
}

/** Historical context from prior runs, tasks, or revisions. */
export interface HistoricalContext {
  runId: string;
  summary: string;
  timestamp: Date;
}

/** Serialized context payload ready for prompt injection. */
export interface SerializedContext {
  context: string;
  metadata: Record<string, unknown>;
}

export type ContextLifecycle =
  | 'Draft'
  | 'Shared'
  | 'Deprecated'
  | 'Archived';

export type ContextClassification =
  | 'public'
  | 'internal'
  | 'confidential'
  | 'restricted';

export interface StoredHistoricalContext {
  runId: string;
  summary: string;
  timestamp: string;
}

export interface StoredContextAsset {
  contextId: string;
  contextName: string;
  ownerId: string;
  sourceId: string;
  classification: ContextClassification;
  freshnessTimestamp: string;
  document: DocumentContext;
  vocabulary: VocabularyEntry[];
  layoutHints: LayoutHint[];
  historicalContext: StoredHistoricalContext[];
  lifecycle: ContextLifecycle;
  contextVersion: string;
  contentHash: string;
  createdAt: string;
  updatedAt: string;
  availableLifecycleActions?: Array<'share' | 'deprecate' | 'archive'>;
}

export interface CreateContextInput {
  contextName: string;
  ownerId: string;
  sourceId: string;
  classification: ContextClassification;
  freshnessTimestamp: string;
  document: DocumentContext;
  vocabulary?: VocabularyEntry[];
  layoutHints?: LayoutHint[];
  historicalContext?: StoredHistoricalContext[];
}

export interface UpdateContextInput {
  contextId: string;
  contextName?: string;
  ownerId?: string;
  sourceId?: string;
  classification?: ContextClassification;
  freshnessTimestamp?: string;
  document?: DocumentContext;
  vocabulary?: VocabularyEntry[];
  layoutHints?: LayoutHint[];
  historicalContext?: StoredHistoricalContext[];
}

export type ContextLibraryEventType =
  | 'context.created'
  | 'context.updated'
  | 'context.shared'
  | 'context.deprecated'
  | 'context.archived';

export interface ContextLibraryEvent {
  eventId: string;
  eventType: ContextLibraryEventType;
  contextId: string;
  contextVersion: string;
  actorId: string;
  timestamp: string;
  payloadHash: string;
  reason: string;
}
