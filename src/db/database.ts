import * as SQLite from 'expo-sqlite'
import { SCHEMA_VERSION, migrations } from './schema'

let db: SQLite.SQLiteDatabase | null = null

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db

  db = await SQLite.openDatabaseAsync('pawsenior.db')

  // Enable WAL mode for better concurrency
  await db.execAsync('PRAGMA journal_mode = WAL;')
  // Enable foreign key constraints
  await db.execAsync('PRAGMA foreign_keys = ON;')

  await runMigrations(db)

  return db
}

async function runMigrations(database: SQLite.SQLiteDatabase): Promise<void> {
  // Create migrations tracking table
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS schema_version (
      version INTEGER PRIMARY KEY
    );
  `)

  const result = await database.getFirstAsync<{ version: number }>(
    'SELECT MAX(version) as version FROM schema_version'
  )
  const currentVersion = result?.version ?? 0

  for (let v = currentVersion + 1; v <= SCHEMA_VERSION; v++) {
    const migration = migrations[v]
    if (migration) {
      await database.execAsync(migration)
      await database.runAsync(
        'INSERT INTO schema_version (version) VALUES (?)',
        [v]
      )
    }
  }
}

export function generateId(): string {
  // UUID v4 compatible hex string for future cloud sync
  const bytes = new Uint8Array(16)
  for (let i = 0; i < 16; i++) {
    bytes[i] = Math.floor(Math.random() * 256)
  }
  // Set version 4
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  // Set variant
  bytes[8] = (bytes[8] & 0x3f) | 0x80

  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')

  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}
