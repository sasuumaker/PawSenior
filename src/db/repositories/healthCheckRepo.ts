import { getDatabase, generateId } from '../database'
import type { HealthCheck, HealthCheckInput } from '@/src/types'

function parseHealthCheck(row: Record<string, unknown>): HealthCheck {
  return {
    ...row,
    symptoms: JSON.parse((row.symptoms as string) ?? '[]'),
  } as HealthCheck
}

export const healthCheckRepo = {
  async findByPetId(petId: string, limit = 30): Promise<HealthCheck[]> {
    const db = await getDatabase()
    const rows = await db.getAllAsync<Record<string, unknown>>(
      'SELECT * FROM health_checks WHERE pet_id = ? ORDER BY check_date DESC LIMIT ?',
      [petId, limit]
    )
    return rows.map(parseHealthCheck)
  },

  async findByDate(petId: string, date: string): Promise<HealthCheck | null> {
    const db = await getDatabase()
    const row = await db.getFirstAsync<Record<string, unknown>>(
      'SELECT * FROM health_checks WHERE pet_id = ? AND check_date = ?',
      [petId, date]
    )
    return row ? parseHealthCheck(row) : null
  },

  async findById(id: string): Promise<HealthCheck | null> {
    const db = await getDatabase()
    const row = await db.getFirstAsync<Record<string, unknown>>(
      'SELECT * FROM health_checks WHERE id = ?',
      [id]
    )
    return row ? parseHealthCheck(row) : null
  },

  async getYesterday(petId: string): Promise<HealthCheck | null> {
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const dateStr = yesterday.toISOString().split('T')[0]
    return this.findByDate(petId, dateStr)
  },

  async create(input: HealthCheckInput): Promise<HealthCheck> {
    const db = await getDatabase()
    const id = generateId()
    const now = new Date().toISOString()

    await db.runAsync(
      `INSERT INTO health_checks (id, pet_id, check_date, appetite, activity, elimination, weight, symptoms, notes, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        input.pet_id,
        input.check_date,
        input.appetite,
        input.activity,
        input.elimination,
        input.weight ?? null,
        JSON.stringify(input.symptoms ?? []),
        input.notes ?? null,
        now,
        now,
      ]
    )

    return (await this.findById(id))!
  },

  async update(id: string, input: Partial<HealthCheckInput>): Promise<HealthCheck> {
    const db = await getDatabase()
    const existing = await this.findById(id)
    if (!existing) throw new Error(`HealthCheck not found: ${id}`)

    const updated = {
      ...existing,
      ...input,
      symptoms: input.symptoms ?? existing.symptoms,
      updated_at: new Date().toISOString(),
    }

    await db.runAsync(
      `UPDATE health_checks SET appetite = ?, activity = ?, elimination = ?, weight = ?, symptoms = ?, notes = ?, updated_at = ?
       WHERE id = ?`,
      [
        updated.appetite,
        updated.activity,
        updated.elimination,
        updated.weight,
        JSON.stringify(updated.symptoms),
        updated.notes,
        updated.updated_at,
        id,
      ]
    )

    return (await this.findById(id))!
  },

  async delete(id: string): Promise<void> {
    const db = await getDatabase()
    await db.runAsync('DELETE FROM health_checks WHERE id = ?', [id])
  },

  async getWeightHistory(petId: string, limit = 90): Promise<{ date: string; weight: number }[]> {
    const db = await getDatabase()
    return db.getAllAsync(
      `SELECT check_date as date, weight
       FROM health_checks
       WHERE pet_id = ? AND weight IS NOT NULL
       ORDER BY check_date ASC
       LIMIT ?`,
      [petId, limit]
    )
  },

  async todayCount(): Promise<number> {
    const db = await getDatabase()
    const today = new Date().toISOString().split('T')[0]
    const result = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM health_checks WHERE check_date = ?',
      [today]
    )
    return result?.count ?? 0
  },
}
