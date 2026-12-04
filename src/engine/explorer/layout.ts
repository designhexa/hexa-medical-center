import type { LaidOutModel, LaidOutRoom, ModelSpec, Segment } from './types'

/**
 * Ukuran model kamar di halaman fasilitas (m): `w` = dari dinding koridor ke jendela, `d` = sepanjang fasad.
 * Bilik kamar di gedung mengikuti proporsi ini (diskalakan seragam agar muat).
 */
export const ROOM_MODEL = {
  standard: { w: 5.4, d: 4.6 },
  deluxe: { w: 6.2, d: 5.2 },
  vip: { w: 7, d: 5.8 },
  executive: { w: 8.4, d: 6.2 },
} as const
/** Lebar minimum koridor dalam (di antara koridor utama dan deretan bilik); kamar eksekutif diberi koridor lebih lapang. */
const SUB_MIN = 1.3
const SUB_MIN_TIER: Partial<Record<keyof typeof ROOM_MODEL, number>> = { executive: 2.1 }
export const UNIT_DOOR_W = 0.85

/**
 * Geometri ruangan bersekat: koridor dalam selebar ruangan di sisi koridor utama (pintu masuk di tengah),
 * lalu deretan bilik menghadap koridor dalam. Tiap bilik: kamar mandi di sudut barat dekat koridor dalam,
 * pintu bilik di sebelahnya, tempat tidur menempel sekat barat sejajar kamar mandi, jendela di fasad.
 * Semua koordinat dunia (x, z).
 */
export function unitGeom(r: LaidOutRoom) {
  const n = Math.max(1, r.units ?? 1)
  const M = ROOM_MODEL[r.tier ?? 'standard']
  const uw = r.w / n
  const s = uw / M.d // skala sepanjang fasad
  const ud = Math.min(r.d - (SUB_MIN_TIER[r.tier ?? 'standard'] ?? SUB_MIN), (uw * M.w) / M.d)
  const sv = ud / M.w // skala dari koridor ke jendela
  const sub = r.d - ud
  const sign = r.side === 'N' ? -1 : 1 // arah menjauhi koridor utama
  const bathU = 1.7 * s, bathV = 1.9 * sv
  const doorU = bathU + 0.12 + UNIT_DOOR_W / 2
  const x0 = r.cx - r.w / 2
  return {
    n, uw, ud, sub, s, sv, sign, bathU, bathV, doorU,
    /** dinding depan bilik (menghadap koridor dalam) */
    frontZ: r.doorZ + sign * sub,
    /** garis tengah koridor dalam */
    subZ: r.doorZ + (sign * sub) / 2,
    /** pusat bilik (arah z) */
    unitZ: r.doorZ + sign * (sub + ud / 2),
    unitX0: (k: number) => x0 + k * uw,
    unitDoorX: (k: number) => x0 + k * uw + doorU,
    /** bilik tujuan rute (bilik tengah) */
    target: Math.floor((n - 1) / 2),
  }
}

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
        // ruangan bersekat: pintu koridor utama di tengah ruangan, menuju koridor dalam
        const doorX = cx
        rooms.push({ ...r, floorId: f.id, level: f.level, cx, cz, w: rw, d: bandD, doorX, doorZ: side === 'N' ? -cw / 2 : cw / 2 })
        cursor += rw
      }
    }
    return { ...f, rooms }
  })
  const rooms = floors.flatMap((f) => f.rooms)
  const map = new Map(rooms.map((r) => [r.id, r]))
  return { spec, floors, rooms, roomById: (id) => map.get(id), coreX: w / 2 - spec.coreWidth / 2 }
}

/** Jalur dari koridor utama (z = 0) masuk ke ruangan hingga titik tujuan di dalamnya. */
function inRoom(r: LaidOutRoom): [number, number][] {
  if (!r.units || r.units < 2) return [[r.doorX, 0], [r.doorX, r.doorZ], [r.cx, r.cz]]
  // ruangan bersekat: pintu koridor utama → koridor dalam → pintu bilik tengah → ke dalam bilik
  const u = unitGeom(r)
  const dx = u.unitDoorX(u.target)
  return [[r.doorX, 0], [r.doorX, r.doorZ], [r.doorX, u.subZ], [dx, u.subZ], [dx, u.frontZ], [dx, u.unitZ]]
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
  else start = inRoom(from).reverse()
  const startX = start[start.length - 1][0]

  // ruangan berpintu luar (IGD) dari luar gedung: masuk langsung lewat pintu belakang dari drop zone
  if (!from && to.exteriorDoor) {
    const back = to.side === 'N' ? -1 : 1
    return [{ level: to.level, points: [[to.cx, back * (model.spec.footprint.d / 2 + 2.5)], [to.cx, to.cz]] }]
  }
  // tujuan lobi utama dari pintu masuk: langsung masuk tanpa memutar lewat koridor
  if (!from && to.id === lobby.id) return [{ level: to.level, points: [entrancePt, [lobby.cx, lobby.cz]] }]
  if (startFloorLevel === to.level) {
    const t = inRoom(to)
    return [{ level: to.level, points: dedupe([...start, [t[0][0], 0], ...t.slice(1)]) }]
  }
  // perpindahan lantai lewat tangga di ujung timur (kanan) gedung
  const st = stairGeom(model)
  // naik: dari koridor lewat lajur samping tangga menuju kaki tangga
  const upFrom: [number, number][] = [[st.laneX, 0], [st.laneX, st.footZ], [st.flightX, st.footZ]]
  // tiba: ujung atas tangga bersebelahan dengan koridor — langsung masuk koridor dari sisi kanan
  const arrive: [number, number][] = [[st.flightX, st.topZ], [st.flightX, 0]]
  return [
    { level: startFloorLevel, points: dedupe([...start, ...upFrom]) },
    { level: to.level, points: dedupe([...arrive, ...inRoom(to)]) },
  ].filter((s) => s.points.length > 1 && startX !== undefined)
}

/**
 * Tata letak tangga di inti vertikal ujung timur: satu lajur tangga di sisi timur yang naik ke arah
 * koridor (−z), sehingga ujung atasnya langsung bertemu koridor lantai berikutnya; lajur jalan di
 * sisi barat menuju kaki tangga. Dipakai bersama oleh model 3D dan perhitungan rute.
 */
export function stairGeom(model: LaidOutModel) {
  const { coreWidth: W, corridorWidth: cw } = model.spec
  const core = model.coreX
  const flightW = 1.4, run = 0.4, steps = 9
  const flightX = core + W / 2 - 0.1 - flightW / 2
  const laneX = (core - W / 2 + (flightX - flightW / 2)) / 2
  const z0 = cw / 2 + 1.0
  const z1 = z0 + steps * run
  return { flightW, run, steps, flightX, laneX, z0, z1, footZ: z1 + 0.45, topZ: z0 - 0.4 }
}

function dedupe(pts: [number, number][]): [number, number][] {
  return pts.filter((p, i) => i === 0 || p[0] !== pts[i - 1][0] || p[1] !== pts[i - 1][1])
}
