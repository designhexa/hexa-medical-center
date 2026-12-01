import type { LaidOutModel } from './types'
/** Teks langkah rute ilustratif dari pintu masuk (untuk panel detail & aksesibilitas). */
export function describeRoute(model: LaidOutModel, toId: string): string[] {
  const to = model.roomById(toId)
  if (!to) return []
  const lobby = model.roomById(model.spec.entranceRoomId)!
  const steps = ['Masuk melalui pintu utama di sisi selatan gedung, menuju Main Lobby.']
  if (to.id === lobby.id) return ['Anda tiba di Main Lobby tepat setelah pintu utama.']
  steps.push('Dari lobi, masuk ke koridor utama.')
  if (to.level > 1) steps.push(`Menuju lift/tangga di ujung timur koridor, naik ke ${model.floors.find((f) => f.level === to.level)?.name}.`)
  const dir = to.side === 'N' ? 'utara' : 'selatan'
  steps.push(`Ikuti koridor menuju ${to.name} di sisi ${dir}.`)
  steps.push(`Tiba di ${to.name}.`)
  return steps
}
