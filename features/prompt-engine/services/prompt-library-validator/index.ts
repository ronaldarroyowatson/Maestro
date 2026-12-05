import type {
  CreatePromptInput,
  StoredPrompt,
  UpdatePromptInput
} from '../../models/types.js';

export class PromptLibraryValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PromptLibraryValidationError';
  }
}

export class PromptLibraryValidator {
  validateCreate(input: CreatePromptInput): void {
    this.requireText(input.promptName, 'promptName', 3, 120);
    this.requireText(input.ownerId, 'ownerId', 1, 120);
    this.requireText(input.title, 'title', 3, 160);
    this.requireText(input.template, 'template', 3, 20000);
    this.requireText(input.intendedUse, 'intendedUse', 3, 500);
    this.validateSecretLikeText(input.template, 'template');
    this.validateVariables(input.template, input.variables ?? []);
  }

  validateUpdate(input: UpdatePromptInput): void {
    this.requireText(input.promptId, 'promptId', 1, 120);
    if (input.promptName !== undefined) this.requireText(input.promptName, 'promptName', 3, 120);
    if (input.ownerId !== undefined) this.requireText(input.ownerId, 'ownerId', 1, 120);
    if (input.title !== undefined) this.requireText(input.title, 'title', 3, 160);
    if (input.template !== undefined) {
      this.requireText(input.template, 'template', 3, 20000);
      this.validateSecretLikeText(input.template, 'template');
    }
    if (input.intendedUse !== undefined) {
      this.requireText(input.intendedUse, 'intendedUse', 3, 500);
    }
  }

  validateStored(prompt: StoredPrompt): void {
    this.requireText(prompt.promptId, 'promptId', 1, 120);
    this.requireText(prompt.promptName, 'promptName', 3, 120);
    this.requireText(prompt.title, 'title', 3, 160);
    this.requireText(prompt.template, 'template', 3, 20000);
    this.validateVariables(prompt.template, prompt.variables);
    if (!/^\d+\.\d+\.\d+$/.test(prompt.promptVersion)) {
      throw new PromptLibraryValidationError(
        'promptVersion must use semantic version format x.y.z.'
      );
    }
  }

  validateLifecycleTransition(from: StoredPrompt['lifecycle'], to: StoredPrompt['lifecycle']): void {
    const allowed: Record<StoredPrompt['lifecycle'], StoredPrompt['lifecycle'][]> = {
      Draft: ['Shared', 'Deprecated', 'Archived'],
      Shared: ['Draft', 'Deprecated', 'Archived'],
      Evaluated: ['Approved', 'Deprecated', 'Archived'],
      Approved: ['Deprecated', 'Archived'],
      Deprecated: ['Archived'],
      Archived: []
    };
    if (!allowed[from].includes(to)) {
      throw new PromptLibraryValidationError(
        `Invalid prompt lifecycle transition: ${from} -> ${to}`
      );
    }
  }

  private validateVariables(template: string, variables: string[]): void {
    const placeholders = new Set(
      Array.from(template.matchAll(/{{\s*([a-zA-Z][a-zA-Z0-9_.-]*)\s*}}/g), (match) => match[1])
    );
    for (const variable of variables) {
      if (!variable.trim()) {
        throw new PromptLibraryValidationError('Prompt variables must not contain empty names.');
      }
    }
    for (const placeholder of placeholders) {
      if (!variables.includes(placeholder)) {
        throw new PromptLibraryValidationError(
          `Template placeholder "${placeholder}" is missing from variables.`
        );
      }
    }
  }

  private requireText(value: string, label: string, minimum: number, maximum: number): void {
    if (typeof value !== 'string') {
      throw new PromptLibraryValidationError(`${label} is required.`);
    }
    const length = value.trim().length;
    if (length < minimum || length > maximum) {
      throw new PromptLibraryValidationError(
        `${label} must contain between ${minimum} and ${maximum} characters.`
      );
    }
  }

  private validateSecretLikeText(value: string, label: string): void {
    if (/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|password\s*=|secret\s*=|api[_-]?key\s*=?|apikey\s*=?/i.test(value)) {
      throw new PromptLibraryValidationError(
        `${label} must not contain secrets or credential material.`
      );
    }
  }
}
