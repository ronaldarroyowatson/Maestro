import { randomUUID } from 'node:crypto';
import type {
  WorkbenchEvent,
  WorkbenchEventType,
  WorkbenchSession
} from '../../models/types.js';
import type { WorkbenchStore } from '../workbench-store/index.js';

export class WorkbenchEventBus {
  constructor(private readonly store: WorkbenchStore) {}

  publish(
    eventType: WorkbenchEventType,
    session: WorkbenchSession,
    actorId: string,
    reason: string
  ): WorkbenchEvent {
    const event: WorkbenchEvent = {
      eventId: `workbench-event-${randomUUID()}`,
      eventType,
      sessionId: session.sessionId,
      sessionVersion: session.sessionVersion,
      actorId,
      timestamp: new Date().toISOString(),
      payloadHash: session.contentHash,
      reason
    };
    this.store.appendEvent(event);
    return event;
  }
}
