import type { LaidOutModel } from './types'
/** Teks langkah rute ilustratif dari pintu masuk (untuk panel detail & aksesibilitas). */
export function describeRoute(model: LaidOutModel, toId: string): string[] {
  const to = model.roomById(toId)
  if (!to) return []
  const lobby = model.roomById(model.spec.entranceRoomId)!
  if (to.exteriorDoor) return [`Masuk lewat pintu ${to.name} di sisi ${to.side === 'N' ? 'belakang (utara)' : 'depan (selatan)'} gedung.`, 'Kendaraan dapat berhenti di area drop zone tepat di depan pintu.', `Tiba di ${to.name}.`]
  const steps = ['Masuk melalui pintu utama di sisi selatan gedung, menuju Main Lobby.']
  if (to.id === lobby.id) return ['Anda tiba di Main Lobby tepat setelah pintu utama.']
  steps.push('Dari lobi, masuk ke koridor utama.')
  if (to.level > 1) steps.push(`Menuju lift/tangga di ujung timur koridor, naik ke ${model.floors.find((f) => f.level === to.level)?.name}.`)
  const dir = to.side === 'N' ? 'utara' : 'selatan'
  if (to.units && to.units > 1) {
    steps.push(`Ikuti koridor utama menuju pintu ${to.name} di sisi ${dir}.`)
    steps.push(`Masuk ke koridor dalam ${to.name}; pintu ${to.units} bilik kamar berderet di sepanjang koridor ini.`)
  } else steps.push(`Ikuti koridor menuju ${to.name} di sisi ${dir}.`)
  steps.push(`Tiba di ${to.name}.`)
  return steps
}
