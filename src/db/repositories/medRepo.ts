import { getDatabase, generateId } from '../database'
import type { Medication, MedicationInput } from '@/src/types'

function parseMedication(row: Record<string, unknown>): Medication {
  return {
    ...row,
    schedule_times: JSON.parse((row.schedule_times as string) ?? '[]'),
    is_active: Boolean(row.is_active),
  } as Medication
}

export const medRepo = {
  async findByPetId(petId: string): Promise<Medication[]> {
    const db = await getDatabase()
    const rows = await db.getAllAsync<Record<string, unknown>>(
      'SELECT * FROM medications WHERE pet_id = ? ORDER BY name ASC',
      [petId]
    )
    return rows.map(parseMedication)
  },

  async findActive(petId: string): Promise<Medication[]> {
    const db = await getDatabase()
    const rows = await db.getAllAsync<Record<string, unknown>>(
      'SELECT * FROM medications WHERE pet_id = ? AND is_active = 1 ORDER BY name ASC',
      [petId]
    )
    return rows.map(parseMedication)
  },

  async findById(id: string): Promise<Medication | null> {
    const db = await getDatabase()
    const row = await db.getFirstAsync<Record<string, unknown>>(
      'SELECT * FROM medications WHERE id = ?',
      [id]
    )
    return row ? parseMedication(row) : null
  },

  async create(input: MedicationInput): Promise<Medication> {
    const db = await getDatabase()
    const id = generateId()
    const now = new Date().toISOString()

    await db.runAsync(
      `INSERT INTO medications (id, pet_id, name, dosage, frequency, schedule_times, start_date, end_date, notes, is_active, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
      [
        id,
        input.pet_id,
        input.name,
        input.dosage,
        input.frequency,
        JSON.stringify(input.schedule_times),
        input.start_date,
        input.end_date ?? null,
        input.notes ?? null,
        now,
        now,
      ]
    )

    return (await this.findById(id))!
  },

  async update(id: string, input: Partial<MedicationInput>): Promise<Medication> {
    const db = await getDatabase()
    const existing = await this.findById(id)
    if (!existing) throw new Error(`Medication not found: ${id}`)

    const updated = {
      ...existing,
      ...input,
      schedule_times: input.schedule_times ?? existing.schedule_times,
      updated_at: new Date().toISOString(),
    }

    await db.runAsync(
      `UPDATE medications SET name = ?, dosage = ?, frequency = ?, schedule_times = ?, start_date = ?, end_date = ?, notes = ?, updated_at = ?
       WHERE id = ?`,
      [
        updated.name,
        updated.dosage,
        updated.frequency,
        JSON.stringify(updated.schedule_times),
        updated.start_date,
        updated.end_date,
        updated.notes,
        updated.updated_at,
        id,
      ]
    )

    return (await this.findById(id))!
  },

  async deactivate(id: string): Promise<void> {
    const db = await getDatabase()
    await db.runAsync(
      'UPDATE medications SET is_active = 0, updated_at = ? WHERE id = ?',
      [new Date().toISOString(), id]
    )
  },

  async delete(id: string): Promise<void> {
    const db = await getDatabase()
    await db.runAsync('DELETE FROM medications WHERE id = ?', [id])
  },

  async findAllActive(): Promise<(Medication & { pet_name: string })[]> {
    const db = await getDatabase()
    const rows = await db.getAllAsync<Record<string, unknown>>(
      `SELECT m.*, p.name as pet_name
       FROM medications m
       JOIN pets p ON m.pet_id = p.id
       WHERE m.is_active = 1
       ORDER BY p.name, m.name`,
    )
    return rows.map((row) => ({
      ...parseMedication(row),
      pet_name: row.pet_name as string,
    }))
  },
}
