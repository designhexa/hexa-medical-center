import { useEffect, useMemo, type MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import type { LaidOutModel, LaidOutRoom } from './types'

/**
 * Pengganti model prosedural: memuat GLB/GLTF dari Blender.
 * Konvensi penamaan node: `floor-1` … `floor-N` (lantai) dan `room-<id>` (ruangan; id sama dengan data ModelSpec).
 * Lantai dipisah (exploded) dengan menggeser node `floor-N` pada sumbu Y.
 */
export function GlbBuilding({ url, model, explodeRef, isolatedFloor, selectedRoomId, onSelectRoom }: {
  url: string; model: LaidOutModel; explodeRef: MutableRefObject<number>; isolatedFloor: string | null; selectedRoomId: string | null; onSelectRoom: (r: LaidOutRoom) => void
}) {
  const gltf = useGLTF(url)
  const scene = useMemo(() => gltf.scene.clone(true), [gltf.scene])
  const floors = useMemo(() => {
    const out: { node: THREE.Object3D; level: number; baseY: number; id: string }[] = []
    model.floors.forEach((f) => { const n = scene.getObjectByName(`floor-${f.level}`); if (n) out.push({ node: n, level: f.level, baseY: n.position.y, id: f.id }) })
    return out
  }, [scene, model])
  useEffect(() => {
    scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { const mat = (m.material as THREE.Material).clone(); m.material = mat } })
  }, [scene])
  useFrame(() => {
    const ex = explodeRef.current
    floors.forEach((f) => {
      f.node.position.y = f.baseY + (f.level - 1) * model.spec.floorHeight * ex * 1.05
      f.node.visible = !isolatedFloor || isolatedFloor === f.id
    })
    scene.traverse((o) => {
      const m = o as THREE.Mesh
      if (!m.isMesh || !o.parent) return
      let n: THREE.Object3D | null = o; let roomId: string | null = null
      while (n) { if (n.name.startsWith('room-')) { roomId = n.name.slice(5); break } n = n.parent }
      const mat = m.material as THREE.MeshStandardMaterial
      if (mat.emissive) mat.emissive.set(roomId && roomId === selectedRoomId ? '#0fb2b6' : '#000000').multiplyScalar(0.5)
    })
  })
  return (
    <primitive object={scene} onClick={(e: { stopPropagation: () => void; object: THREE.Object3D }) => {
      let n: THREE.Object3D | null = e.object
      while (n) { if (n.name.startsWith('room-')) { const r = model.roomById(n.name.slice(5)); if (r) { e.stopPropagation(); onSelectRoom(r) } return } n = n.parent }
    }} />
  )
}
