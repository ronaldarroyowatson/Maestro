export type CanonicalResourceKind =
  | 'provider'
  | 'model'
  | 'tool'
  | 'mcp'
  | 'context'
  | 'prompt'
  | 'knowledge-source'
  | 'command';

export type CanonicalOwnerLayer = 'otto' | 'maestro';

export type CanonicalResourceLifecycle =
  | 'discovered'
  | 'registered'
  | 'active'
  | 'deprecated'
  | 'retired';

export type CanonicalResourceHealth =
  | 'unknown'
  | 'healthy'
  | 'degraded'
  | 'unreachable'
  | 'missing';

export type CanonicalRegistryResource = {
  resourceId: string;
  resourceName: string;
  kind: CanonicalResourceKind;
  version: string;
  ownerId: string;
  ownerLayer: CanonicalOwnerLayer;
  lifecycle: CanonicalResourceLifecycle;
  health: CanonicalResourceHealth;
  provenance: string;
  metadata: Record<string, unknown>;
  contentHash: string;
  createdAt: string;
  updatedAt: string;
  availableLifecycleActions?: Array<'activate' | 'deprecate' | 'retire'>;
};

export type RegisterCanonicalResourceInput = {
  resourceName: string;
  kind: CanonicalResourceKind;
  version: string;
  ownerId: string;
  ownerLayer: CanonicalOwnerLayer;
  provenance: string;
  health?: CanonicalResourceHealth;
  metadata?: Record<string, unknown>;
};

export type CanonicalRegistryFilter = {
  kind?: CanonicalResourceKind;
  lifecycle?: CanonicalResourceLifecycle;
  ownerId?: string;
  ownerLayer?: CanonicalOwnerLayer;
  health?: CanonicalResourceHealth;
  nameContains?: string;
};

export type CanonicalRegistryEventType =
  | 'registry.resource.discovered'
  | 'registry.resource.registered'
  | 'registry.resource.active'
  | 'registry.resource.deprecated'
  | 'registry.resource.retired';

export type CanonicalRegistryEvent = {
  eventId: string;
  eventType: CanonicalRegistryEventType;
  resourceId: string;
  resourceVersion: string;
  actorId: string;
  timestamp: string;
  payloadHash: string;
  reason: string;
};
