import type {
  CreateContextInput,
  StoredContextAsset,
  UpdateContextInput
} from '../../models/types.js';

export class ContextLibraryValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ContextLibraryValidationError';
  }
}

export class ContextLibraryValidator {
  validateCreate(input: CreateContextInput): void {
    this.requireText(input.contextName, 'contextName', 3, 120);
    this.requireText(input.ownerId, 'ownerId', 1, 120);
    this.requireText(input.sourceId, 'sourceId', 1, 120);
    this.validateClassification(input.classification);
    this.validateTimestamp(input.freshnessTimestamp, 'freshnessTimestamp');
    this.validateDocument(input.document);
    this.validateVocabulary(input.vocabulary ?? []);
    this.validateLayoutHints(input.layoutHints ?? []);
    this.validateHistoricalContext(input.historicalContext ?? []);
  }

  validateUpdate(input: UpdateContextInput): void {
    this.requireText(input.contextId, 'contextId', 1, 120);
    if (input.contextName !== undefined) this.requireText(input.contextName, 'contextName', 3, 120);
    if (input.ownerId !== undefined) this.requireText(input.ownerId, 'ownerId', 1, 120);
    if (input.sourceId !== undefined) this.requireText(input.sourceId, 'sourceId', 1, 120);
    if (input.classification !== undefined) this.validateClassification(input.classification);
    if (input.freshnessTimestamp !== undefined) {
      this.validateTimestamp(input.freshnessTimestamp, 'freshnessTimestamp');
    }
    if (input.document !== undefined) this.validateDocument(input.document);
    if (input.vocabulary !== undefined) this.validateVocabulary(input.vocabulary);
    if (input.layoutHints !== undefined) this.validateLayoutHints(input.layoutHints);
    if (input.historicalContext !== undefined) {
      this.validateHistoricalContext(input.historicalContext);
    }
  }

  validateStored(context: StoredContextAsset): void {
    this.requireText(context.contextId, 'contextId', 1, 120);
    this.requireText(context.contextName, 'contextName', 3, 120);
    this.requireText(context.ownerId, 'ownerId', 1, 120);
    this.requireText(context.sourceId, 'sourceId', 1, 120);
    if (!/^\d+\.\d+\.\d+$/.test(context.contextVersion)) {
      throw new ContextLibraryValidationError(
        'contextVersion must use semantic version format x.y.z.'
      );
    }
  }

  validateLifecycleTransition(
    from: StoredContextAsset['lifecycle'],
    to: StoredContextAsset['lifecycle']
  ): void {
    const allowed: Record<StoredContextAsset['lifecycle'], StoredContextAsset['lifecycle'][]> = {
      Draft: ['Shared', 'Deprecated', 'Archived'],
      Shared: ['Deprecated'],
      Deprecated: ['Archived'],
      Archived: []
    };
    if (!allowed[from].includes(to)) {
      throw new ContextLibraryValidationError(
        `Invalid context lifecycle transition: ${from} -> ${to}`
      );
    }
  }

  private validateClassification(classification: StoredContextAsset['classification']): void {
    if (!['public', 'internal', 'confidential', 'restricted'].includes(classification)) {
      throw new ContextLibraryValidationError(
        `Unsupported context classification: ${classification}`
      );
    }
  }

  private validateTimestamp(value: string, label: string): void {
    if (!value.trim() || Number.isNaN(Date.parse(value))) {
      throw new ContextLibraryValidationError(`${label} must be a valid ISO timestamp.`);
    }
  }

  private validateDocument(document: StoredContextAsset['document']): void {
    this.requireText(document.documentId, 'documentId', 1, 120);
    if (typeof document.text !== 'string' || document.text.length > 100000) {
      throw new ContextLibraryValidationError(
        'Document text is required and must not exceed 100000 characters.'
      );
    }
    if (/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|password\s*=|secret\s*=|api[_-]?key\s*=?/i.test(document.text)) {
      throw new ContextLibraryValidationError(
        'Document context must not contain secrets or credential material.'
      );
    }
  }

  private validateVocabulary(entries: StoredContextAsset['vocabulary']): void {
    for (const entry of entries) {
      this.requireText(entry.term, 'vocabulary term', 1, 120);
      this.requireText(entry.definition, 'vocabulary definition', 1, 1000);
    }
  }

  private validateLayoutHints(hints: StoredContextAsset['layoutHints']): void {
    for (const hint of hints) {
      this.requireText(hint.name, 'layout hint name', 1, 120);
      this.requireText(hint.value, 'layout hint value', 1, 1000);
    }
  }

  private validateHistoricalContext(entries: StoredContextAsset['historicalContext']): void {
    for (const entry of entries) {
      this.requireText(entry.runId, 'historical runId', 1, 120);
      this.requireText(entry.summary, 'historical summary', 1, 2000);
      this.validateTimestamp(entry.timestamp, 'historical timestamp');
    }
  }

  private requireText(value: string, label: string, minimum: number, maximum: number): void {
    if (typeof value !== 'string') {
      throw new ContextLibraryValidationError(`${label} is required.`);
    }
    const length = value.trim().length;
    if (length < minimum || length > maximum) {
      throw new ContextLibraryValidationError(
        `${label} must contain between ${minimum} and ${maximum} characters.`
      );
    }
  }
}
