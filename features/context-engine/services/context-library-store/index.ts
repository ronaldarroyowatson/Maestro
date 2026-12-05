import Database from 'better-sqlite3';
import type {
  ContextLibraryEvent,
  StoredContextAsset
} from '../../models/types.js';

export class ContextLibraryStore {
  readonly database: Database.Database;

  constructor(dbPath = ':memory:') {
    this.database = new Database(dbPath);
    this.database.pragma('journal_mode = WAL');
    this.initialize();
  }

  private initialize(): void {
    this.database.exec(`
      CREATE TABLE IF NOT EXISTS context_versions (
        contextId TEXT NOT NULL,
        contextVersion TEXT NOT NULL,
        contextName TEXT NOT NULL,
        ownerId TEXT NOT NULL,
        lifecycle TEXT NOT NULL,
        serializedContext TEXT NOT NULL,
        contentHash TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL,
        PRIMARY KEY (contextId, contextVersion)
      );
      CREATE INDEX IF NOT EXISTS idx_context_owner ON context_versions(ownerId);
      CREATE INDEX IF NOT EXISTS idx_context_lifecycle ON context_versions(lifecycle);
      CREATE INDEX IF NOT EXISTS idx_context_name ON context_versions(contextName);

      CREATE TABLE IF NOT EXISTS context_events (
        eventId TEXT PRIMARY KEY,
        eventType TEXT NOT NULL,
        contextId TEXT NOT NULL,
        contextVersion TEXT NOT NULL,
        actorId TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        payloadHash TEXT NOT NULL,
        reason TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_context_event_context
        ON context_events(contextId, contextVersion);
    `);
  }

  save(context: StoredContextAsset): void {
    this.database.prepare(`
      INSERT INTO context_versions (
        contextId,
        contextVersion,
        contextName,
        ownerId,
        lifecycle,
        serializedContext,
        contentHash,
        createdAt,
        updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      context.contextId,
      context.contextVersion,
      context.contextName,
      context.ownerId,
      context.lifecycle,
      JSON.stringify(context),
      context.contentHash,
      context.createdAt,
      context.updatedAt
    );
  }

  get(contextId: string, contextVersion?: string): StoredContextAsset {
    const row = contextVersion
      ? this.database.prepare(`
          SELECT serializedContext FROM context_versions
          WHERE contextId = ? AND contextVersion = ?
          LIMIT 1
        `).get(contextId, contextVersion) as { serializedContext: string } | undefined
      : this.database.prepare(`
          SELECT serializedContext FROM context_versions
          WHERE contextId = ?
          ORDER BY createdAt DESC, contextVersion DESC
          LIMIT 1
        `).get(contextId) as { serializedContext: string } | undefined;

    if (!row) {
      throw new Error(`Context not found: ${contextId}${contextVersion ? `@${contextVersion}` : ''}`);
    }
    return JSON.parse(row.serializedContext) as StoredContextAsset;
  }

  getAll(contextId: string): StoredContextAsset[] {
    const rows = this.database.prepare(`
      SELECT serializedContext FROM context_versions
      WHERE contextId = ?
      ORDER BY createdAt ASC
    `).all(contextId) as Array<{ serializedContext: string }>;
    return rows.map((row) => JSON.parse(row.serializedContext) as StoredContextAsset);
  }

  list(options: { nameContains?: string; lifecycle?: StoredContextAsset['lifecycle']; ownerId?: string } = {}): StoredContextAsset[] {
    const latestByContext = new Map<string, StoredContextAsset>();
    const rows = this.database.prepare(`
      SELECT serializedContext FROM context_versions
      ORDER BY createdAt ASC
    `).all() as Array<{ serializedContext: string }>;
    for (const row of rows) {
      const context = JSON.parse(row.serializedContext) as StoredContextAsset;
      latestByContext.set(context.contextId, context);
    }
    let contexts = [...latestByContext.values()];
    if (options.nameContains) {
      const query = options.nameContains.trim().toLowerCase();
      contexts = contexts.filter((context) =>
        context.contextName.toLowerCase().includes(query) ||
        context.sourceId.toLowerCase().includes(query)
      );
    }
    if (options.lifecycle) {
      contexts = contexts.filter((context) => context.lifecycle === options.lifecycle);
    }
    if (options.ownerId) {
      contexts = contexts.filter((context) => context.ownerId === options.ownerId);
    }
    return contexts.sort((left, right) => left.contextName.localeCompare(right.contextName));
  }

  transition(context: StoredContextAsset): StoredContextAsset {
    this.database.prepare(`
      UPDATE context_versions
      SET lifecycle = ?, serializedContext = ?, contentHash = ?, updatedAt = ?
      WHERE contextId = ? AND contextVersion = ?
    `).run(
      context.lifecycle,
      JSON.stringify(context),
      context.contentHash,
      context.updatedAt,
      context.contextId,
      context.contextVersion
    );
    return this.get(context.contextId, context.contextVersion);
  }

  appendEvent(event: ContextLibraryEvent): void {
    this.database.prepare(`
      INSERT INTO context_events (
        eventId,
        eventType,
        contextId,
        contextVersion,
        actorId,
        timestamp,
        payloadHash,
        reason
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      event.eventId,
      event.eventType,
      event.contextId,
      event.contextVersion,
      event.actorId,
      event.timestamp,
      event.payloadHash,
      event.reason
    );
  }

  listEvents(contextId?: string): ContextLibraryEvent[] {
    const rows = contextId
      ? this.database.prepare(`
          SELECT * FROM context_events
          WHERE contextId = ?
          ORDER BY timestamp ASC
        `).all(contextId) as ContextLibraryEvent[]
      : this.database.prepare(`
          SELECT * FROM context_events
          ORDER BY timestamp ASC
        `).all() as ContextLibraryEvent[];
    return rows;
  }

  close(): void {
    this.database.close();
  }
}
