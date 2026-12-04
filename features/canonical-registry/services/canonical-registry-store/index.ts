import Database from 'better-sqlite3';
import type {
  CanonicalRegistryEvent,
  CanonicalRegistryFilter,
  CanonicalRegistryResource
} from '../../models/types.js';

export class CanonicalRegistryStore {
  readonly database: Database.Database;

  constructor(dbPath = ':memory:') {
    this.database = new Database(dbPath);
    this.database.pragma('journal_mode = WAL');
    this.initialize();
  }

  private initialize(): void {
    this.database.exec(`
      CREATE TABLE IF NOT EXISTS canonical_registry_resources (
        resourceId TEXT NOT NULL,
        resourceName TEXT NOT NULL,
        kind TEXT NOT NULL,
        version TEXT NOT NULL,
        ownerId TEXT NOT NULL,
        ownerLayer TEXT NOT NULL,
        lifecycle TEXT NOT NULL,
        health TEXT NOT NULL,
        provenance TEXT NOT NULL,
        metadata TEXT NOT NULL,
        contentHash TEXT NOT NULL,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL,
        PRIMARY KEY (resourceId, version)
      );
      CREATE INDEX IF NOT EXISTS idx_canonical_registry_kind
        ON canonical_registry_resources(kind);
      CREATE INDEX IF NOT EXISTS idx_canonical_registry_lifecycle
        ON canonical_registry_resources(lifecycle);
      CREATE INDEX IF NOT EXISTS idx_canonical_registry_owner
        ON canonical_registry_resources(ownerId);
      CREATE UNIQUE INDEX IF NOT EXISTS uq_canonical_registry_identity
        ON canonical_registry_resources(kind, resourceName, ownerId, version);

      CREATE TABLE IF NOT EXISTS canonical_registry_events (
        eventId TEXT PRIMARY KEY,
        eventType TEXT NOT NULL,
        resourceId TEXT NOT NULL,
        resourceVersion TEXT NOT NULL,
        actorId TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        payloadHash TEXT NOT NULL,
        reason TEXT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_canonical_registry_event_resource
        ON canonical_registry_events(resourceId, resourceVersion);
    `);
  }

  save(resource: CanonicalRegistryResource): void {
    this.database.prepare(`
      INSERT INTO canonical_registry_resources (
        resourceId,
        resourceName,
        kind,
        version,
        ownerId,
        ownerLayer,
        lifecycle,
        health,
        provenance,
        metadata,
        contentHash,
        createdAt,
        updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      resource.resourceId,
      resource.resourceName,
      resource.kind,
      resource.version,
      resource.ownerId,
      resource.ownerLayer,
      resource.lifecycle,
      resource.health,
      resource.provenance,
      JSON.stringify(resource.metadata),
      resource.contentHash,
      resource.createdAt,
      resource.updatedAt
    );
  }

  get(resourceId: string, version?: string): CanonicalRegistryResource {
    const row = version
      ? this.database.prepare(`
          SELECT * FROM canonical_registry_resources
          WHERE resourceId = ? AND version = ?
          LIMIT 1
        `).get(resourceId, version) as Record<string, unknown> | undefined
      : this.database.prepare(`
          SELECT * FROM canonical_registry_resources
          WHERE resourceId = ?
          ORDER BY createdAt DESC
          LIMIT 1
        `).get(resourceId) as Record<string, unknown> | undefined;

    if (!row) {
      throw new Error(`Canonical registry resource not found: ${resourceId}${version ? `@${version}` : ''}`);
    }
    return this.deserialize(row);
  }

  list(filter: CanonicalRegistryFilter = {}): CanonicalRegistryResource[] {
    const clauses: string[] = [];
    const values: unknown[] = [];
    if (filter.kind) {
      clauses.push('kind = ?');
      values.push(filter.kind);
    }
    if (filter.lifecycle) {
      clauses.push('lifecycle = ?');
      values.push(filter.lifecycle);
    }
    if (filter.ownerId) {
      clauses.push('ownerId = ?');
      values.push(filter.ownerId);
    }
    if (filter.ownerLayer) {
      clauses.push('ownerLayer = ?');
      values.push(filter.ownerLayer);
    }
    if (filter.health) {
      clauses.push('health = ?');
      values.push(filter.health);
    }
    if (filter.nameContains) {
      clauses.push('resourceName LIKE ?');
      values.push(`%${filter.nameContains}%`);
    }

    const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = this.database.prepare(`
      SELECT * FROM canonical_registry_resources
      ${where}
      ORDER BY resourceName ASC, createdAt ASC
    `).all(...values) as Array<Record<string, unknown>>;

    return rows.map((row) => this.deserialize(row));
  }

  findDuplicate(
    kind: CanonicalRegistryResource['kind'],
    resourceName: string,
    ownerId: string,
    excludeResourceId?: string
  ): CanonicalRegistryResource[] {
    const rows = this.database.prepare(`
      SELECT * FROM canonical_registry_resources
      WHERE kind = ? AND resourceName = ? AND ownerId = ?
        AND lifecycle IN ('registered', 'active')
    `).all(kind, resourceName, ownerId) as Array<Record<string, unknown>>;

    return rows
      .map((row) => this.deserialize(row))
      .filter((resource) => resource.resourceId !== excludeResourceId);
  }

  transition(
    resourceId: string,
    version: string,
    lifecycle: CanonicalRegistryResource['lifecycle'],
    reason: string
  ): CanonicalRegistryResource {
    const current = this.get(resourceId, version);
    const now = new Date().toISOString();
    this.database.prepare(`
      UPDATE canonical_registry_resources
      SET lifecycle = ?, updatedAt = ?
      WHERE resourceId = ? AND version = ?
    `).run(lifecycle, now, resourceId, version);
    const updated = this.get(resourceId, version);
    return updated;
  }

  appendEvent(event: CanonicalRegistryEvent): void {
    this.database.prepare(`
      INSERT INTO canonical_registry_events (
        eventId,
        eventType,
        resourceId,
        resourceVersion,
        actorId,
        timestamp,
        payloadHash,
        reason
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      event.eventId,
      event.eventType,
      event.resourceId,
      event.resourceVersion,
      event.actorId,
      event.timestamp,
      event.payloadHash,
      event.reason
    );
  }

  listEvents(resourceId?: string): CanonicalRegistryEvent[] {
    const rows = resourceId
      ? this.database.prepare(`
          SELECT * FROM canonical_registry_events
          WHERE resourceId = ?
          ORDER BY timestamp ASC
        `).all(resourceId) as CanonicalRegistryEvent[]
      : this.database.prepare(`
          SELECT * FROM canonical_registry_events
          ORDER BY timestamp ASC
        `).all() as CanonicalRegistryEvent[];
    return rows;
  }

  close(): void {
    this.database.close();
  }

  private deserialize(row: Record<string, unknown>): CanonicalRegistryResource {
    return {
      resourceId: String(row.resourceId),
      resourceName: String(row.resourceName),
      kind: row.kind as CanonicalRegistryResource['kind'],
      version: String(row.version),
      ownerId: String(row.ownerId),
      ownerLayer: row.ownerLayer as CanonicalRegistryResource['ownerLayer'],
      lifecycle: row.lifecycle as CanonicalRegistryResource['lifecycle'],
      health: row.health as CanonicalRegistryResource['health'],
      provenance: String(row.provenance),
      metadata: JSON.parse(String(row.metadata)) as Record<string, unknown>,
      contentHash: String(row.contentHash),
      createdAt: String(row.createdAt),
      updatedAt: String(row.updatedAt)
    };
  }
}
