import { getDatabase, generateId } from '../database'
import type { DoseLog, DoseLogInput } from '@/src/types'

export const doseLogRepo = {
  async findByMedication(medicationId: string, date?: string): Promise<DoseLog[]> {
    const db = await getDatabase()
    if (date) {
      return db.getAllAsync<DoseLog>(
        `SELECT * FROM dose_logs
         WHERE medication_id = ? AND date(scheduled_time) = ?
         ORDER BY scheduled_time ASC`,
        [medicationId, date]
      )
    }
    return db.getAllAsync<DoseLog>(
      'SELECT * FROM dose_logs WHERE medication_id = ? ORDER BY scheduled_time DESC LIMIT 50',
      [medicationId]
    )
  },

  async findTodayByPet(petId: string): Promise<(DoseLog & { med_name: string; pet_name: string })[]> {
    const db = await getDatabase()
    const today = new Date().toISOString().split('T')[0]
    return db.getAllAsync(
      `SELECT dl.*, m.name as med_name, p.name as pet_name
       FROM dose_logs dl
       JOIN medications m ON dl.medication_id = m.id
       JOIN pets p ON m.pet_id = p.id
       WHERE m.pet_id = ? AND date(dl.scheduled_time) = ?
       ORDER BY dl.scheduled_time ASC`,
      [petId, today]
    )
  },

  async findAllToday(): Promise<(DoseLog & { med_name: string; pet_name: string })[]> {
    const db = await getDatabase()
    const today = new Date().toISOString().split('T')[0]
    return db.getAllAsync(
      `SELECT dl.*, m.name as med_name, p.name as pet_name
       FROM dose_logs dl
       JOIN medications m ON dl.medication_id = m.id
       JOIN pets p ON m.pet_id = p.id
       WHERE date(dl.scheduled_time) = ?
       ORDER BY dl.scheduled_time ASC`,
      [today]
    )
  },

  async create(input: DoseLogInput): Promise<DoseLog> {
    const db = await getDatabase()
    const id = generateId()
    const now = new Date().toISOString()

    await db.runAsync(
      `INSERT INTO dose_logs (id, medication_id, scheduled_time, actual_time, status, administered_by, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        input.medication_id,
        input.scheduled_time,
        input.actual_time ?? null,
        input.status,
        input.administered_by ?? null,
        input.notes ?? null,
        now,
      ]
    )

    const result = await db.getFirstAsync<DoseLog>(
      'SELECT * FROM dose_logs WHERE id = ?',
      [id]
    )
    return result!
  },

  async countTodayByMedication(medicationId: string): Promise<number> {
    const db = await getDatabase()
    const today = new Date().toISOString().split('T')[0]
    const result = await db.getFirstAsync<{ count: number }>(
      `SELECT COUNT(*) as count FROM dose_logs
       WHERE medication_id = ? AND date(scheduled_time) = ? AND status = 'taken'`,
      [medicationId, today]
    )
    return result?.count ?? 0
  },

  async hasDuplicateDoseToday(medicationId: string, scheduledTime: string): Promise<boolean> {
    const db = await getDatabase()
    const today = new Date().toISOString().split('T')[0]
    const result = await db.getFirstAsync<{ count: number }>(
      `SELECT COUNT(*) as count FROM dose_logs
       WHERE medication_id = ? AND date(scheduled_time) = ? AND status = 'taken'`,
      [medicationId, today]
    )
    return (result?.count ?? 0) > 0
  },

  async todaySummary(): Promise<{ pending: number; completed: number }> {
    const db = await getDatabase()
    const today = new Date().toISOString().split('T')[0]

    const completed = await db.getFirstAsync<{ count: number }>(
      `SELECT COUNT(*) as count FROM dose_logs
       WHERE date(scheduled_time) = ? AND status = 'taken'`,
      [today]
    )

    const total = await db.getFirstAsync<{ count: number }>(
      `SELECT COUNT(*) as count FROM dose_logs
       WHERE date(scheduled_time) = ?`,
      [today]
    )

    const totalCount = total?.count ?? 0
    const completedCount = completed?.count ?? 0

    return {
      pending: totalCount - completedCount,
      completed: completedCount,
    }
  },
}
