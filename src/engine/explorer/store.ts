import { create } from 'zustand'

export type IsolationMode = 'ghost' | 'hide'
export type ViewMode = '3d' | '2d'
interface ExplorerState {
  viewMode: ViewMode
  explode: number
  isolatedFloor: string | null
  isolationMode: IsolationMode
  selectedRoomId: string | null
  hoveredRoomId: string | null
  transparentWalls: boolean
  autoRotate: boolean
  showRoute: boolean
  resetNonce: number
  zoomCmd: { dir: 1 | -1; n: number }
  zoom: (dir: 1 | -1) => void
  setViewMode: (v: ViewMode) => void
  setExplode: (v: number) => void
  toggleExplode: () => void
  isolateFloor: (id: string | null) => void
  selectRoom: (id: string | null, floorId?: string) => void
  hoverRoom: (id: string | null) => void
  toggleWalls: () => void
  toggleAutoRotate: () => void
  toggleRoute: () => void
  resetView: () => void
}
/** Store state eksplorer. Dipakai oleh halaman Explorer; viewport tersemat di homepage memakai props langsung. */
export const useExplorerStore = create<ExplorerState>((set, get) => ({
  viewMode: '3d', explode: 0, isolatedFloor: null, isolationMode: 'hide', selectedRoomId: null, hoveredRoomId: null,
  transparentWalls: false, autoRotate: false, showRoute: true, resetNonce: 0, zoomCmd: { dir: 1, n: 0 },
  zoom: (dir) => set({ zoomCmd: { dir, n: get().zoomCmd.n + 1 } }),
  setViewMode: (viewMode) => set({ viewMode }),
  setExplode: (explode) => set({ explode }),
  toggleExplode: () => set({ explode: get().explode > 0.5 ? 0 : 1 }),
  isolateFloor: (id) => set({ isolatedFloor: id, isolationMode: 'hide', selectedRoomId: null, explode: id ? 0 : get().explode }),
  selectRoom: (id, floorId) => set(id ? { selectedRoomId: id, isolatedFloor: floorId ?? get().isolatedFloor, isolationMode: 'ghost' } : { selectedRoomId: null }),
  hoverRoom: (hoveredRoomId) => set({ hoveredRoomId }),
  toggleWalls: () => set({ transparentWalls: !get().transparentWalls }),
  toggleAutoRotate: () => set({ autoRotate: !get().autoRotate }),
  toggleRoute: () => set({ showRoute: !get().showRoute }),
  resetView: () => set({ isolatedFloor: null, selectedRoomId: null, explode: 0, resetNonce: get().resetNonce + 1, autoRotate: false }),
}))
