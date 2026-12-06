import Database from 'better-sqlite3';
import type {
  WorkbenchEvent,
  WorkbenchSession
} from '../../models/types.js';

export class WorkbenchStore {
  readonly database: Database.Database;

  constructor(dbPath = ':memory:') {
    this.database = new Database(dbPath);
    this.database.pragma('journal_mode = WAL');
    this.initialize();
  }

  private initialize(): void {
    this.database.exec(`
      CREATE TABLE IF NOT EXISTS workbench_sessions (
        sessionId TEXT NOT NULL,
        sessionVersion TEXT NOT NULL,
        sessionName TEXT NOT NULL,
        ownerId TEXT NOT NULL,
        lifecycle TEXT NOT NULL,
        serializedSession TEXT NOT NULL,
        contentHash TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL,
        PRIMARY KEY (sessionId, sessionVersion)
      );
      CREATE INDEX IF NOT EXISTS idx_workbench_owner ON workbench_sessions(ownerId);
      CREATE INDEX IF NOT EXISTS idx_workbench_lifecycle ON workbench_sessions(lifecycle);

      CREATE TABLE IF NOT EXISTS workbench_events (
        eventId TEXT PRIMARY KEY,
        eventType TEXT NOT NULL,
        sessionId TEXT NOT NULL,
        sessionVersion TEXT NOT NULL,
        actorId TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        payloadHash TEXT NOT NULL,
        reason TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_workbench_event_session
        ON workbench_events(sessionId, sessionVersion);
    `);
  }

  save(session: WorkbenchSession): void {
    this.database.prepare(`
      INSERT INTO workbench_sessions (
        sessionId,
        sessionVersion,
        sessionName,
        ownerId,
        lifecycle,
        serializedSession,
        contentHash,
        createdAt,
        updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      session.sessionId,
      session.sessionVersion,
      session.sessionName,
      session.ownerId,
      session.lifecycle,
      JSON.stringify(session),
      session.contentHash,
      session.createdAt,
      session.updatedAt
    );
  }

  get(sessionId: string, sessionVersion?: string): WorkbenchSession {
    const row = sessionVersion
      ? this.database.prepare(`
          SELECT serializedSession FROM workbench_sessions
          WHERE sessionId = ? AND sessionVersion = ?
          LIMIT 1
        `).get(sessionId, sessionVersion) as { serializedSession: string } | undefined
      : this.database.prepare(`
          SELECT serializedSession FROM workbench_sessions
          WHERE sessionId = ?
          ORDER BY createdAt DESC, sessionVersion DESC
          LIMIT 1
        `).get(sessionId) as { serializedSession: string } | undefined;

    if (!row) {
      throw new Error(`Workbench session not found: ${sessionId}${sessionVersion ? `@${sessionVersion}` : ''}`);
    }
    return JSON.parse(row.serializedSession) as WorkbenchSession;
  }

  getVersions(sessionId: string): WorkbenchSession[] {
    const rows = this.database.prepare(`
      SELECT serializedSession FROM workbench_sessions
      WHERE sessionId = ?
      ORDER BY createdAt ASC
    `).all(sessionId) as Array<{ serializedSession: string }>;
    return rows.map((row) => JSON.parse(row.serializedSession) as WorkbenchSession);
  }

  list(): WorkbenchSession[] {
    const latest = new Map<string, WorkbenchSession>();
    const rows = this.database.prepare(`
      SELECT serializedSession FROM workbench_sessions
      ORDER BY createdAt ASC
    `).all() as Array<{ serializedSession: string }>;
    for (const row of rows) {
      const session = JSON.parse(row.serializedSession) as WorkbenchSession;
      latest.set(session.sessionId, session);
    }
    return [...latest.values()].sort((left, right) => left.sessionName.localeCompare(right.sessionName));
  }

  archive(session: WorkbenchSession): WorkbenchSession {
    this.database.prepare(`
      UPDATE workbench_sessions
      SET lifecycle = ?, serializedSession = ?, contentHash = ?, updatedAt = ?
      WHERE sessionId = ? AND sessionVersion = ?
    `).run(
      session.lifecycle,
      JSON.stringify(session),
      session.contentHash,
      session.updatedAt,
      session.sessionId,
      session.sessionVersion
    );
    return this.get(session.sessionId, session.sessionVersion);
  }

  appendEvent(event: WorkbenchEvent): void {
    this.database.prepare(`
      INSERT INTO workbench_events (
        eventId,
        eventType,
        sessionId,
        sessionVersion,
        actorId,
        timestamp,
        payloadHash,
        reason
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      event.eventId,
      event.eventType,
      event.sessionId,
      event.sessionVersion,
      event.actorId,
      event.timestamp,
      event.payloadHash,
      event.reason
    );
  }

  listEvents(sessionId?: string): WorkbenchEvent[] {
    const rows = sessionId
      ? this.database.prepare(`
          SELECT * FROM workbench_events
          WHERE sessionId = ?
          ORDER BY timestamp ASC
        `).all(sessionId) as WorkbenchEvent[]
      : this.database.prepare(`
          SELECT * FROM workbench_events
          ORDER BY timestamp ASC
        `).all() as WorkbenchEvent[];
    return rows;
  }

  close(): void {
    this.database.close();
  }
}
