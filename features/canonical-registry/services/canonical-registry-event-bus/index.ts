import { randomUUID } from 'node:crypto';
import type {
  CanonicalRegistryEvent,
  CanonicalRegistryEventType,
  CanonicalRegistryResource
} from '../../models/types.js';
import type { CanonicalRegistryStore } from '../canonical-registry-store/index.js';

export class CanonicalRegistryEventBus {
  constructor(private readonly store: CanonicalRegistryStore) {}

  publish(
    eventType: CanonicalRegistryEventType,
    resource: CanonicalRegistryResource,
    actorId: string,
    reason: string
  ): CanonicalRegistryEvent {
    const event: CanonicalRegistryEvent = {
      eventId: `canonical-registry-event-${randomUUID()}`,
      eventType,
      resourceId: resource.resourceId,
      resourceVersion: resource.version,
      actorId,
      timestamp: new Date().toISOString(),
      payloadHash: resource.contentHash,
      reason
    };
    this.store.appendEvent(event);
    return event;
  }
}
