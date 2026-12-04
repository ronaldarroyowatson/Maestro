import type {
  CanonicalOwnerLayer,
  CanonicalResourceKind,
  CanonicalResourceLifecycle,
  CanonicalResourceHealth,
  RegisterCanonicalResourceInput
} from './types.js';

export class CanonicalRegistryValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CanonicalRegistryValidationError';
  }
}

export class CanonicalRegistryValidator {
  validateRegister(input: RegisterCanonicalResourceInput): void {
    this.requireText(input.resourceName, 'resourceName', 2, 120);
    this.requireText(input.version, 'version', 1, 64);
    this.requireText(input.ownerId, 'ownerId', 1, 120);
    this.requireText(input.provenance, 'provenance', 3, 500);

    if (!this.resourceKinds.includes(input.kind)) {
      throw new CanonicalRegistryValidationError(`Unsupported resource kind: ${input.kind}`);
    }
    if (!this.ownerLayers.includes(input.ownerLayer)) {
      throw new CanonicalRegistryValidationError(`Unsupported owner layer: ${input.ownerLayer}`);
    }
    if (input.health !== undefined && !this.healthStates.includes(input.health)) {
      throw new CanonicalRegistryValidationError(`Unsupported health state: ${input.health}`);
    }
    if (!/^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(input.version)) {
      throw new CanonicalRegistryValidationError(
        'version must use semantic version format.'
      );
    }

    this.validateMetadata(input.metadata ?? {});
  }

  validateLifecycleTransition(
    from: CanonicalResourceLifecycle,
    to: CanonicalResourceLifecycle
  ): void {
    const allowed: Record<CanonicalResourceLifecycle, CanonicalResourceLifecycle[]> = {
      discovered: ['registered', 'retired'],
      registered: ['active', 'deprecated', 'retired'],
      active: ['deprecated', 'retired'],
      deprecated: ['active', 'retired'],
      retired: []
    };
    if (!allowed[from].includes(to)) {
      throw new CanonicalRegistryValidationError(
        `Invalid registry lifecycle transition: ${from} -> ${to}`
      );
    }
  }

  private readonly resourceKinds: CanonicalResourceKind[] = [
    'provider',
    'model',
    'tool',
    'mcp',
    'context',
    'prompt',
    'knowledge-source',
    'command'
  ];

  private readonly ownerLayers: CanonicalOwnerLayer[] = ['otto', 'maestro'];

  private readonly healthStates: CanonicalResourceHealth[] = [
    'unknown',
    'healthy',
    'degraded',
    'unreachable',
    'missing'
  ];

  private requireText(value: string, label: string, minimum: number, maximum: number): void {
    if (typeof value !== 'string') {
      throw new CanonicalRegistryValidationError(`${label} is required.`);
    }
    const length = value.trim().length;
    if (length < minimum || length > maximum) {
      throw new CanonicalRegistryValidationError(
        `${label} must contain between ${minimum} and ${maximum} characters.`
      );
    }
  }

  private validateMetadata(metadata: Record<string, unknown>): void {
    const serialized = JSON.stringify(metadata);
    if (/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|password\s*=|secret\s*=|api[_-]?key\s*=?|apikey\s*=?/i.test(serialized)) {
      throw new CanonicalRegistryValidationError(
        'Registry metadata must not contain secrets or credential material.'
      );
    }
  }
}
