import { randomUUID } from 'node:crypto';
import type {
  PromptLibraryEvent,
  PromptLibraryEventType,
  StoredPrompt
} from '../../models/types.js';
import type { PromptLibraryStore } from '../prompt-library-store/index.js';

export class PromptLibraryEventBus {
  constructor(private readonly store: PromptLibraryStore) {}

  publish(
    eventType: PromptLibraryEventType,
    prompt: StoredPrompt,
    actorId: string,
    reason: string
  ): PromptLibraryEvent {
    const event: PromptLibraryEvent = {
      eventId: `prompt-event-${randomUUID()}`,
      eventType,
      promptId: prompt.promptId,
      promptVersion: prompt.promptVersion,
      actorId,
      timestamp: new Date().toISOString(),
      payloadHash: prompt.contentHash,
      reason
    };
    this.store.appendEvent(event);
    return event;
  }
}
