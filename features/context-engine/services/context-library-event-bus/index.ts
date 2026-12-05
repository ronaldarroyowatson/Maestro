import { randomUUID } from 'node:crypto';
import type {
  ContextLibraryEvent,
  ContextLibraryEventType,
  StoredContextAsset
} from '../../models/types.js';
import type { ContextLibraryStore } from '../context-library-store/index.js';

export class ContextLibraryEventBus {
  constructor(private readonly store: ContextLibraryStore) {}

  publish(
    eventType: ContextLibraryEventType,
    context: StoredContextAsset,
    actorId: string,
    reason: string
  ): ContextLibraryEvent {
    const event: ContextLibraryEvent = {
      eventId: `context-event-${randomUUID()}`,
      eventType,
      contextId: context.contextId,
      contextVersion: context.contextVersion,
      actorId,
      timestamp: new Date().toISOString(),
      payloadHash: context.contentHash,
      reason
    };
    this.store.appendEvent(event);
    return event;
  }
}
