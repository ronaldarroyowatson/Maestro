import type { VersionedArtifact } from '../../../src/shared/index.js';

/** Versioned prompt template artifact. */
export interface PromptTemplate extends VersionedArtifact {
  title: string;
  template: string;
  variables: string[];
}

/** Resolved prompt material ready for provider inference. */
export interface PromptRenderResult {
  prompt: string;
  templateId: string;
  templateVersion: string;
}

/** Version trace of all components contributing to prompt construction. */
export interface PromptVersion {
  promptId: string;
  promptVersion: string;
  components: Array<{ artifactId: string; artifactVersion: string; artifactType: string }>;
  createdAt: Date;
}

export type PromptLifecycle =
  | 'Draft'
  | 'Shared'
  | 'Evaluated'
  | 'Approved'
  | 'Deprecated'
  | 'Archived';

export interface StoredPrompt {
  promptId: string;
  promptName: string;
  ownerId: string;
  title: string;
  template: string;
  variables: string[];
  intendedUse: string;
  prohibitedUse: string;
  knownLimitations: string[];
  lifecycle: PromptLifecycle;
  promptVersion: string;
  contentHash: string;
  createdAt: string;
  updatedAt: string;
  availableLifecycleActions?: Array<'share' | 'deprecate' | 'archive'>;
}

export interface CreatePromptInput {
  promptName: string;
  ownerId: string;
  title: string;
  template: string;
  variables?: string[];
  intendedUse: string;
  prohibitedUse?: string;
  knownLimitations?: string[];
}

export interface UpdatePromptInput {
  promptId: string;
  promptName?: string;
  ownerId?: string;
  title?: string;
  template?: string;
  variables?: string[];
  intendedUse?: string;
  prohibitedUse?: string;
  knownLimitations?: string[];
}

export type PromptEventType =
  | 'prompt.created'
  | 'prompt.updated'
  | 'prompt.shared'
  | 'prompt.deprecated'
  | 'prompt.archived';

export type PromptLibraryEventType = PromptEventType;

export interface PromptLibraryEvent {
  eventId: string;
  eventType: PromptEventType;
  promptId: string;
  promptVersion: string;
  actorId: string;
  timestamp: string;
  payloadHash: string;
  reason: string;
}
