import { getDatabase, generateId } from '../database'
import type { Pet, PetInput } from '@/src/types'

export const petRepo = {
  async findAll(): Promise<Pet[]> {
    const db = await getDatabase()
    return db.getAllAsync<Pet>('SELECT * FROM pets ORDER BY name ASC')
  },

  async findById(id: string): Promise<Pet | null> {
    const db = await getDatabase()
    return db.getFirstAsync<Pet>('SELECT * FROM pets WHERE id = ?', [id])
  },

  async create(input: PetInput): Promise<Pet> {
    const db = await getDatabase()
    const id = generateId()
    const now = new Date().toISOString()

    await db.runAsync(
      `INSERT INTO pets (id, name, species, breed, birth_date, photo_uri, weight_unit, notes, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        input.name,
        input.species,
        input.breed ?? null,
        input.birth_date ?? null,
        input.photo_uri ?? null,
        input.weight_unit,
        input.notes ?? null,
        now,
        now,
      ]
    )

    return (await this.findById(id))!
  },

  async update(id: string, input: Partial<PetInput>): Promise<Pet> {
    const db = await getDatabase()
    const existing = await this.findById(id)
    if (!existing) throw new Error(`Pet not found: ${id}`)

    const updated = { ...existing, ...input, updated_at: new Date().toISOString() }

    await db.runAsync(
      `UPDATE pets SET name = ?, species = ?, breed = ?, birth_date = ?, photo_uri = ?, weight_unit = ?, notes = ?, updated_at = ?
       WHERE id = ?`,
      [
        updated.name,
        updated.species,
        updated.breed,
        updated.birth_date,
        updated.photo_uri,
        updated.weight_unit,
        updated.notes,
        updated.updated_at,
        id,
      ]
    )

    return (await this.findById(id))!
  },

  async delete(id: string): Promise<void> {
    const db = await getDatabase()
    await db.runAsync('DELETE FROM pets WHERE id = ?', [id])
  },

  async count(): Promise<number> {
    const db = await getDatabase()
    const result = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM pets'
    )
    return result?.count ?? 0
  },
}
