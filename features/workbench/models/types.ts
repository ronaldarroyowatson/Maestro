export type WorkbenchSessionLifecycle = 'Draft' | 'Archived';

export type WorkbenchValidationState =
  | 'valid'
  | 'missing-variables'
  | 'missing-assets'
  | 'stale-context'
  | 'invalid';

export interface WorkbenchSession {
  sessionId: string;
  sessionName: string;
  ownerId: string;
  promptId: string;
  promptVersion: string;
  contextId: string;
  contextVersion: string;
  previewValues: Record<string, string>;
  validationState: WorkbenchValidationState;
  lifecycle: WorkbenchSessionLifecycle;
  sessionVersion: string;
  contentHash: string;
  createdAt: string;
  updatedAt: string;
  availableLifecycleActions?: Array<'archive'>;
}

export interface CreateWorkbenchSessionInput {
  sessionName: string;
  ownerId: string;
  promptId: string;
  promptVersion: string;
  contextId: string;
  contextVersion: string;
  previewValues?: Record<string, string>;
}

export interface UpdateWorkbenchSessionInput {
  sessionId: string;
  sessionName?: string;
  ownerId?: string;
  promptId?: string;
  promptVersion?: string;
  contextId?: string;
  contextVersion?: string;
  previewValues?: Record<string, string>;
}

export type WorkbenchEventType =
  | 'workbench.session.created'
  | 'workbench.session.updated'
  | 'workbench.session.opened'
  | 'workbench.session.archived'
  | 'workbench.preview.composed'
  | 'workbench.preview.validation-failed';

export interface WorkbenchEvent {
  eventId: string;
  eventType: WorkbenchEventType;
  sessionId: string;
  sessionVersion: string;
  actorId: string;
  timestamp: string;
  payloadHash: string;
  reason: string;
}

export interface WorkbenchPreview {
  prompt: string;
  context: string;
  missingVariables: string[];
  staleContext: boolean;
  validationState: WorkbenchValidationState;
  promptId: string;
  promptVersion: string;
  contextId: string;
  contextVersion: string;
  metadata: Record<string, unknown>;
}
