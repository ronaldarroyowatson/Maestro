import type {
  CreateWorkbenchSessionInput,
  UpdateWorkbenchSessionInput,
  WorkbenchSession
} from './types.js';

export class WorkbenchValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WorkbenchValidationError';
  }
}

export class WorkbenchValidator {
  validateCreate(input: CreateWorkbenchSessionInput): void {
    this.requireText(input.sessionName, 'sessionName', 3, 120);
    this.requireText(input.ownerId, 'ownerId', 1, 120);
    this.requireText(input.promptId, 'promptId', 1, 120);
    this.requireText(input.promptVersion, 'promptVersion', 1, 64);
    this.requireText(input.contextId, 'contextId', 1, 120);
    this.requireText(input.contextVersion, 'contextVersion', 1, 64);
    this.validatePreviewValues(input.previewValues ?? {});
  }

  validateUpdate(input: UpdateWorkbenchSessionInput): void {
    this.requireText(input.sessionId, 'sessionId', 1, 120);
    if (input.sessionName !== undefined) this.requireText(input.sessionName, 'sessionName', 3, 120);
    if (input.ownerId !== undefined) this.requireText(input.ownerId, 'ownerId', 1, 120);
    if (input.promptId !== undefined) this.requireText(input.promptId, 'promptId', 1, 120);
    if (input.promptVersion !== undefined) this.requireText(input.promptVersion, 'promptVersion', 1, 64);
    if (input.contextId !== undefined) this.requireText(input.contextId, 'contextId', 1, 120);
    if (input.contextVersion !== undefined) this.requireText(input.contextVersion, 'contextVersion', 1, 64);
    if (input.previewValues !== undefined) this.validatePreviewValues(input.previewValues);
  }

  validateSession(session: WorkbenchSession): void {
    this.requireText(session.sessionId, 'sessionId', 1, 120);
    this.requireText(session.sessionName, 'sessionName', 3, 120);
    this.requireText(session.ownerId, 'ownerId', 1, 120);
    if (!/^\d+\.\d+\.\d+$/.test(session.sessionVersion)) {
      throw new WorkbenchValidationError(
        'sessionVersion must use semantic version format x.y.z.'
      );
    }
  }

  validateLifecycleTransition(
    from: WorkbenchSession['lifecycle'],
    to: WorkbenchSession['lifecycle']
  ): void {
    const allowed: Record<WorkbenchSession['lifecycle'], WorkbenchSession['lifecycle'][]> = {
      Draft: ['Archived'],
      Archived: []
    };
    if (!allowed[from].includes(to)) {
      throw new WorkbenchValidationError(
        `Invalid Workbench lifecycle transition: ${from} -> ${to}`
      );
    }
  }

  validatePreviewValues(values: Record<string, string>): void {
    for (const [key, value] of Object.entries(values)) {
      if (!key.trim()) {
        throw new WorkbenchValidationError('Preview value keys must not be empty.');
      }
      if (typeof value !== 'string') {
        throw new WorkbenchValidationError(`Preview value "${key}" must be a string.`);
      }
    }
  }

  private requireText(value: string, label: string, minimum: number, maximum: number): void {
    if (typeof value !== 'string') {
      throw new WorkbenchValidationError(`${label} is required.`);
    }
    const length = value.trim().length;
    if (length < minimum || length > maximum) {
      throw new WorkbenchValidationError(
        `${label} must contain between ${minimum} and ${maximum} characters.`
      );
    }
  }
}
