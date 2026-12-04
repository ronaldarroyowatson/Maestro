import { randomUUID } from 'node:crypto';
import type {
  AgentProfile,
  AgentProfileEvent,
  AgentProfileEventType
} from '../../models/types.js';
import type { AgentProfileRepository } from '../profile-repository/index.js';

export class AgentProfileEventBus {
  constructor(private readonly repository: AgentProfileRepository) {}

  publish(
    eventType: AgentProfileEventType,
    profile: AgentProfile,
    actorId: string,
    reason: string
  ): AgentProfileEvent {
    const event: AgentProfileEvent = {
      eventId: `profile-event-${randomUUID()}`,
      eventType,
      profileId: profile.profileId,
      profileVersion: profile.profileVersion,
      actorId,
      timestamp: new Date().toISOString(),
      payloadHash: profile.contentHash,
      reason
    };
    this.repository.appendEvent(event);
    return event;
  }
}
