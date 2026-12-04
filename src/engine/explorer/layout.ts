import type { LaidOutModel, LaidOutRoom, ModelSpec, Segment } from './types'

/** Menghitung tata letak ruangan di tiap lantai dari spesifikasi (koridor tengah, dua sisi ruangan, inti vertikal di timur). */
export function layoutModel(spec: ModelSpec): LaidOutModel {
  const { w, d } = spec.footprint
  const cw = spec.corridorWidth
  const usable = w - spec.coreWidth
  const x0 = -w / 2
  const bandD = d / 2 - cw / 2
  const floors = spec.floors.map((f) => {
    const rooms: LaidOutRoom[] = []
    for (const side of ['N', 'S'] as const) {
      const list = f.rooms.filter((r) => r.side === side)
      const total = list.reduce((s, r) => s + r.width, 0) || 1
      let cursor = x0
      for (const r of list) {
        const rw = (r.width / total) * usable
        const cx = cursor + rw / 2
        const cz = side === 'N' ? -(cw / 2 + bandD / 2) : cw / 2 + bandD / 2
        rooms.push({ ...r, floorId: f.id, level: f.level, cx, cz, w: rw, d: bandD, doorX: cx, doorZ: side === 'N' ? -cw / 2 : cw / 2 })
        cursor += rw
      }
    }
    return { ...f, rooms }
  })
  const rooms = floors.flatMap((f) => f.rooms)
  const map = new Map(rooms.map((r) => [r.id, r]))
  return { spec, floors, rooms, roomById: (id) => map.get(id), coreX: w / 2 - spec.coreWidth / 2 }
}

function inRoom(model: LaidOutModel, r: LaidOutRoom): [number, number][] {
  void model
  return [[r.doorX, 0], [r.doorX, r.doorZ], [r.cx, r.cz]]
}

/**
 * Rute ilustratif dari pintu masuk (atau ruangan lain) ke ruangan tujuan.
 * Menghasilkan segmen per lantai; perpindahan lantai selalu lewat inti vertikal (lift).
 */
export function routeTo(model: LaidOutModel, toId: string, fromId: 'entrance' | string = 'entrance'): Segment[] {
  const to = model.roomById(toId)
  if (!to) return []
  const lobby = model.roomById(model.spec.entranceRoomId)
  if (!lobby) return []
  const entrancePt: [number, number] = [lobby.doorX, model.spec.footprint.d / 2 + 2.5]
  const startFloorLevel = fromId === 'entrance' ? lobby.level : model.roomById(fromId)?.level ?? lobby.level
  const from = fromId === 'entrance' ? undefined : model.roomById(fromId)

  // titik awal pada koridor
  let start: [number, number][]
  if (!from) start = [entrancePt, [lobby.cx, lobby.cz + lobby.d / 2 - 0.2], [lobby.doorX, lobby.doorZ], [lobby.doorX, 0]]
  else start = [[from.cx, from.cz], [from.doorX, from.doorZ], [from.doorX, 0]]
  const startX = start[start.length - 1][0]

  if (startFloorLevel === to.level) {
    const t = inRoom(model, to)
    return [{ level: to.level, points: dedupe([...start, [t[0][0], 0], ...t.slice(1)]) }]
  }
  // perpindahan lantai lewat area tangga di sisi selatan inti vertikal
  const core = model.coreX
  const stair: [number, number] = [core, stairZ(model)]
  return [
    { level: startFloorLevel, points: dedupe([...start, [core, 0], stair]) },
    { level: to.level, points: dedupe([stair, [core, 0], [to.doorX, 0], [to.doorX, to.doorZ], [to.cx, to.cz]]) },
  ].filter((s) => s.points.length > 1 && startX !== undefined)
}

/** Titik kaki tangga (z) pada inti vertikal, tepat di sisi selatan lobi lift. */
export const stairZ = (model: LaidOutModel) => model.spec.corridorWidth / 2 + 0.9

function dedupe(pts: [number, number][]): [number, number][] {
  return pts.filter((p, i) => i === 0 || p[0] !== pts[i - 1][0] || p[1] !== pts[i - 1][1])
}
