import * as Sharing from 'expo-sharing'
import { File, Paths } from 'expo-file-system/next'
import { petRepo, medRepo, healthCheckRepo, vetVisitRepo } from '@/src/db/repositories'

export async function exportPetDataCSV(petId: string): Promise<void> {
  const pet = await petRepo.findById(petId)
  if (!pet) throw new Error('Pet not found')

  const [meds, checks, visits] = await Promise.all([
    medRepo.findByPetId(petId),
    healthCheckRepo.findByPetId(petId, 999),
    vetVisitRepo.findByPetId(petId),
  ])

  let csv = `PawSenior Export - ${pet.name}\n\n`

  // Pet info
  csv += `PET INFO\nName,Species,Breed,Birth Date,Weight Unit\n`
  csv += `"${pet.name}","${pet.species}","${pet.breed ?? ''}","${pet.birth_date ?? ''}","${pet.weight_unit}"\n\n`

  // Medications
  csv += `MEDICATIONS\nName,Dosage,Frequency,Schedule,Active\n`
  for (const m of meds) {
    csv += `"${m.name}","${m.dosage}","${m.frequency}","${m.schedule_times.join('; ')}","${m.is_active ? 'Yes' : 'No'}"\n`
  }
  csv += '\n'

  // Health checks
  csv += `HEALTH CHECKS\nDate,Appetite,Activity,Elimination,Weight,Symptoms,Notes\n`
  for (const hc of checks) {
    csv += `"${hc.check_date}",${hc.appetite},${hc.activity},${hc.elimination},${hc.weight ?? ''},"${hc.symptoms.join('; ')}","${hc.notes ?? ''}"\n`
  }
  csv += '\n'

  // Vet visits
  csv += `VET VISITS\nDate,Clinic,Reason,Diagnosis,Cost,Next Visit\n`
  for (const v of visits) {
    csv += `"${v.visit_date}","${v.clinic_name ?? ''}","${v.reason}","${v.diagnosis ?? ''}",${v.cost ?? ''},"${v.next_visit_date ?? ''}"\n`
  }

  const fileName = `pawsenior_${pet.name.replace(/\s/g, '_')}_${new Date().toISOString().split('T')[0]}.csv`
  const file = new File(Paths.cache, fileName)
  file.create()
  file.write(csv)

  await Sharing.shareAsync(file.uri, {
    mimeType: 'text/csv',
    dialogTitle: `Export ${pet.name}'s health data`,
  })
}

export async function exportAllPetsCSV(): Promise<void> {
  const pets = await petRepo.findAll()
  if (pets.length === 0) throw new Error('No pets to export')

  let csv = 'PawSenior Full Export\n\n'

  for (const pet of pets) {
    const [meds, checks, visits] = await Promise.all([
      medRepo.findByPetId(pet.id),
      healthCheckRepo.findByPetId(pet.id, 999),
      vetVisitRepo.findByPetId(pet.id),
    ])

    csv += `=== ${pet.name} (${pet.species}) ===\n`
    csv += `Breed: ${pet.breed ?? 'N/A'}, Born: ${pet.birth_date ?? 'N/A'}\n\n`

    csv += `Health Checks\nDate,Appetite,Activity,Elimination,Weight,Symptoms\n`
    for (const hc of checks) {
      csv += `${hc.check_date},${hc.appetite},${hc.activity},${hc.elimination},${hc.weight ?? ''},${hc.symptoms.join('; ')}\n`
    }

    csv += `\nMedications: ${meds.map((m) => `${m.name} (${m.dosage})`).join(', ')}\n`
    csv += `Vet Visits: ${visits.length}\n\n`
  }

  const fileName = `pawsenior_all_${new Date().toISOString().split('T')[0]}.csv`
  const file = new File(Paths.cache, fileName)
  file.create()
  file.write(csv)

  await Sharing.shareAsync(file.uri, {
    mimeType: 'text/csv',
    dialogTitle: 'Export all pet health data',
  })
}
