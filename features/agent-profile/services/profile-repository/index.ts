import Database from 'better-sqlite3';
import type {
  AgentProfile,
  AgentProfileEvent
} from '../../models/types.js';

export class AgentProfileRepository {
  readonly database: Database.Database;

  constructor(dbPath = ':memory:') {
    this.database = new Database(dbPath);
    this.database.pragma('journal_mode = WAL');
    this.initialize();
  }

  private initialize(): void {
    this.database.exec(`
      CREATE TABLE IF NOT EXISTS agent_profile_versions (
        profileId TEXT NOT NULL,
        profileVersion TEXT NOT NULL,
        profileName TEXT NOT NULL,
        ownerId TEXT NOT NULL,
        lifecycleState TEXT NOT NULL,
        serializedProfile TEXT NOT NULL,
        contentHash TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL,
        PRIMARY KEY (profileId, profileVersion)
      );
      CREATE INDEX IF NOT EXISTS idx_agent_profile_owner
        ON agent_profile_versions(ownerId);
      CREATE INDEX IF NOT EXISTS idx_agent_profile_lifecycle
        ON agent_profile_versions(lifecycleState);

      CREATE TABLE IF NOT EXISTS agent_profile_events (
        eventId TEXT PRIMARY KEY,
        eventType TEXT NOT NULL,
        profileId TEXT NOT NULL,
        profileVersion TEXT NOT NULL,
        actorId TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        payloadHash TEXT NOT NULL,
        reason TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_agent_profile_event_profile
        ON agent_profile_events(profileId, profileVersion);
    `);
  }

  save(profile: AgentProfile): void {
    const transaction = this.database.transaction(() => {
      this.database.prepare(`
        INSERT INTO agent_profile_versions (
          profileId,
          profileVersion,
          profileName,
          ownerId,
          lifecycleState,
          serializedProfile,
          contentHash,
          createdAt,
          updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        profile.profileId,
        profile.profileVersion,
        profile.profileName,
        profile.ownerId,
        profile.lifecycleState,
        JSON.stringify(profile),
        profile.contentHash,
        profile.createdAt,
        profile.updatedAt
      );
    });
    transaction();
  }

  get(profileId: string, profileVersion?: string): AgentProfile {
    const row = profileVersion
      ? this.database.prepare(`
          SELECT serializedProfile FROM agent_profile_versions
          WHERE profileId = ? AND profileVersion = ?
          LIMIT 1
        `).get(profileId, profileVersion) as { serializedProfile: string } | undefined
      : this.database.prepare(`
          SELECT serializedProfile FROM agent_profile_versions
          WHERE profileId = ?
          ORDER BY createdAt DESC, profileVersion DESC
          LIMIT 1
        `).get(profileId) as { serializedProfile: string } | undefined;

    if (!row) {
      throw new Error(`Agent Profile not found: ${profileId}${profileVersion ? `@${profileVersion}` : ''}`);
    }
    return JSON.parse(row.serializedProfile) as AgentProfile;
  }

  list(): AgentProfile[] {
    const latestByProfile = new Map<string, AgentProfile>();
    const rows = this.database.prepare(`
      SELECT serializedProfile FROM agent_profile_versions
      ORDER BY createdAt ASC
    `).all() as Array<{ serializedProfile: string }>;

    for (const row of rows) {
      const profile = JSON.parse(row.serializedProfile) as AgentProfile;
      latestByProfile.set(profile.profileId, profile);
    }
    return [...latestByProfile.values()].sort((left, right) =>
      left.profileName.localeCompare(right.profileName)
    );
  }

  getVersions(profileId: string): AgentProfile[] {
    const rows = this.database.prepare(`
      SELECT serializedProfile FROM agent_profile_versions
      WHERE profileId = ?
      ORDER BY createdAt ASC
    `).all(profileId) as Array<{ serializedProfile: string }>;
    return rows.map((row) => JSON.parse(row.serializedProfile) as AgentProfile);
  }

  appendEvent(event: AgentProfileEvent): void {
    this.database.prepare(`
      INSERT INTO agent_profile_events (
        eventId,
        eventType,
        profileId,
        profileVersion,
        actorId,
        timestamp,
        payloadHash,
        reason
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      event.eventId,
      event.eventType,
      event.profileId,
      event.profileVersion,
      event.actorId,
      event.timestamp,
      event.payloadHash,
      event.reason
    );
  }

  listEvents(profileId?: string): AgentProfileEvent[] {
    const rows = profileId
      ? this.database.prepare(`
          SELECT * FROM agent_profile_events
          WHERE profileId = ?
          ORDER BY timestamp ASC
        `).all(profileId) as AgentProfileEvent[]
      : this.database.prepare(`
          SELECT * FROM agent_profile_events
          ORDER BY timestamp ASC
        `).all() as AgentProfileEvent[];
    return rows;
  }

  close(): void {
    this.database.close();
  }
}
