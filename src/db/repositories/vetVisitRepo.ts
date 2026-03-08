import { getDatabase, generateId } from '../database'
import type { VetVisit, VetVisitInput } from '@/src/types'

export const vetVisitRepo = {
  async findByPetId(petId: string): Promise<VetVisit[]> {
    const db = await getDatabase()
    return db.getAllAsync<VetVisit>(
      'SELECT * FROM vet_visits WHERE pet_id = ? ORDER BY visit_date DESC',
      [petId]
    )
  },

  async findById(id: string): Promise<VetVisit | null> {
    const db = await getDatabase()
    return db.getFirstAsync<VetVisit>(
      'SELECT * FROM vet_visits WHERE id = ?',
      [id]
    )
  },

  async create(input: VetVisitInput): Promise<VetVisit> {
    const db = await getDatabase()
    const id = generateId()
    const now = new Date().toISOString()

    await db.runAsync(
      `INSERT INTO vet_visits (id, pet_id, visit_date, clinic_name, reason, diagnosis, cost, next_visit_date, notes, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        input.pet_id,
        input.visit_date,
        input.clinic_name ?? null,
        input.reason,
        input.diagnosis ?? null,
        input.cost ?? null,
        input.next_visit_date ?? null,
        input.notes ?? null,
        now,
        now,
      ]
    )

    return (await this.findById(id))!
  },

  async update(id: string, input: Partial<VetVisitInput>): Promise<VetVisit> {
    const db = await getDatabase()
    const existing = await this.findById(id)
    if (!existing) throw new Error(`VetVisit not found: ${id}`)

    const updated = { ...existing, ...input, updated_at: new Date().toISOString() }

    await db.runAsync(
      `UPDATE vet_visits SET visit_date = ?, clinic_name = ?, reason = ?, diagnosis = ?, cost = ?, next_visit_date = ?, notes = ?, updated_at = ?
       WHERE id = ?`,
      [
        updated.visit_date,
        updated.clinic_name,
        updated.reason,
        updated.diagnosis,
        updated.cost,
        updated.next_visit_date,
        updated.notes,
        updated.updated_at,
        id,
      ]
    )

    return (await this.findById(id))!
  },

  async delete(id: string): Promise<void> {
    const db = await getDatabase()
    await db.runAsync('DELETE FROM vet_visits WHERE id = ?', [id])
  },

  async findUpcoming(limit = 5): Promise<(VetVisit & { pet_name: string })[]> {
    const db = await getDatabase()
    const today = new Date().toISOString().split('T')[0]
    return db.getAllAsync(
      `SELECT v.*, p.name as pet_name
       FROM vet_visits v
       JOIN pets p ON v.pet_id = p.id
       WHERE v.next_visit_date >= ?
       ORDER BY v.next_visit_date ASC
       LIMIT ?`,
      [today, limit]
    )
  },
}
