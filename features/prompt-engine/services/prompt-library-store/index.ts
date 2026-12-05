import Database from 'better-sqlite3';
import type {
  PromptLibraryEvent,
  StoredPrompt
} from '../../models/types.js';

export class PromptLibraryStore {
  readonly database: Database.Database;

  constructor(dbPath = ':memory:') {
    this.database = new Database(dbPath);
    this.database.pragma('journal_mode = WAL');
    this.initialize();
  }

  private initialize(): void {
    this.database.exec(`
      CREATE TABLE IF NOT EXISTS prompt_versions (
        promptId TEXT NOT NULL,
        promptVersion TEXT NOT NULL,
        promptName TEXT NOT NULL,
        ownerId TEXT NOT NULL,
        lifecycle TEXT NOT NULL,
        serializedPrompt TEXT NOT NULL,
        contentHash TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL,
        PRIMARY KEY (promptId, promptVersion)
      );
      CREATE INDEX IF NOT EXISTS idx_prompt_owner ON prompt_versions(ownerId);
      CREATE INDEX IF NOT EXISTS idx_prompt_lifecycle ON prompt_versions(lifecycle);
      CREATE INDEX IF NOT EXISTS idx_prompt_name ON prompt_versions(promptName);

      CREATE TABLE IF NOT EXISTS prompt_events (
        eventId TEXT PRIMARY KEY,
        eventType TEXT NOT NULL,
        promptId TEXT NOT NULL,
        promptVersion TEXT NOT NULL,
        actorId TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        payloadHash TEXT NOT NULL,
        reason TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_prompt_event_prompt
        ON prompt_events(promptId, promptVersion);
    `);
  }

  save(prompt: StoredPrompt): void {
    this.database.prepare(`
      INSERT INTO prompt_versions (
        promptId,
        promptVersion,
        promptName,
        ownerId,
        lifecycle,
        serializedPrompt,
        contentHash,
        createdAt,
        updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      prompt.promptId,
      prompt.promptVersion,
      prompt.promptName,
      prompt.ownerId,
      prompt.lifecycle,
      JSON.stringify(prompt),
      prompt.contentHash,
      prompt.createdAt,
      prompt.updatedAt
    );
  }

  get(promptId: string, promptVersion?: string): StoredPrompt {
    const row = promptVersion
      ? this.database.prepare(`
          SELECT serializedPrompt FROM prompt_versions
          WHERE promptId = ? AND promptVersion = ?
          LIMIT 1
        `).get(promptId, promptVersion) as { serializedPrompt: string } | undefined
      : this.database.prepare(`
          SELECT serializedPrompt FROM prompt_versions
          WHERE promptId = ?
          ORDER BY createdAt DESC, promptVersion DESC
          LIMIT 1
        `).get(promptId) as { serializedPrompt: string } | undefined;

    if (!row) {
      throw new Error(`Prompt not found: ${promptId}${promptVersion ? `@${promptVersion}` : ''}`);
    }
    return JSON.parse(row.serializedPrompt) as StoredPrompt;
  }

  transition(prompt: StoredPrompt): StoredPrompt {
    this.database.prepare(`
      UPDATE prompt_versions
      SET lifecycle = ?, serializedPrompt = ?, contentHash = ?, updatedAt = ?
      WHERE promptId = ? AND promptVersion = ?
    `).run(
      prompt.lifecycle,
      JSON.stringify(prompt),
      prompt.contentHash,
      prompt.updatedAt,
      prompt.promptId,
      prompt.promptVersion
    );
    return this.get(prompt.promptId, prompt.promptVersion);
  }

  getAll(promptId: string): StoredPrompt[] {
    const rows = this.database.prepare(`
      SELECT serializedPrompt FROM prompt_versions
      WHERE promptId = ?
      ORDER BY createdAt ASC
    `).all(promptId) as Array<{ serializedPrompt: string }>;
    return rows.map((row) => JSON.parse(row.serializedPrompt) as StoredPrompt);
  }

  list(options: { nameContains?: string; lifecycle?: StoredPrompt['lifecycle']; ownerId?: string } = {}): StoredPrompt[] {
    const latestByPrompt = new Map<string, StoredPrompt>();
    const rows = this.database.prepare(`
      SELECT serializedPrompt FROM prompt_versions
      ORDER BY createdAt ASC
    `).all() as Array<{ serializedPrompt: string }>;

    for (const row of rows) {
      const prompt = JSON.parse(row.serializedPrompt) as StoredPrompt;
      latestByPrompt.set(prompt.promptId, prompt);
    }

    let prompts = [...latestByPrompt.values()];
    if (options.nameContains) {
      const query = options.nameContains.trim().toLowerCase();
      prompts = prompts.filter((prompt) =>
        prompt.promptName.toLowerCase().includes(query) ||
        prompt.title.toLowerCase().includes(query)
      );
    }
    if (options.lifecycle) {
      prompts = prompts.filter((prompt) => prompt.lifecycle === options.lifecycle);
    }
    if (options.ownerId) {
      prompts = prompts.filter((prompt) => prompt.ownerId === options.ownerId);
    }
    return prompts.sort((left, right) => left.promptName.localeCompare(right.promptName));
  }

  appendEvent(event: PromptLibraryEvent): void {
    this.database.prepare(`
      INSERT INTO prompt_events (
        eventId,
        eventType,
        promptId,
        promptVersion,
        actorId,
        timestamp,
        payloadHash,
        reason
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      event.eventId,
      event.eventType,
      event.promptId,
      event.promptVersion,
      event.actorId,
      event.timestamp,
      event.payloadHash,
      event.reason
    );
  }

  listEvents(promptId?: string): PromptLibraryEvent[] {
    const rows = promptId
      ? this.database.prepare(`
          SELECT * FROM prompt_events
          WHERE promptId = ?
          ORDER BY timestamp ASC
        `).all(promptId) as PromptLibraryEvent[]
      : this.database.prepare(`
          SELECT * FROM prompt_events
          ORDER BY timestamp ASC
        `).all() as PromptLibraryEvent[];
    return rows;
  }

  close(): void {
    this.database.close();
  }
}
