import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { OrbitControls as OC } from 'three-stdlib'

export interface Goal { pos: THREE.Vector3; target: THREE.Vector3 }

/** Interpolasi kamera halus menuju goal; berhenti otomatis ketika pengguna mulai berinteraksi. */
export function CameraRig({ goal, nonce, reduced, controls }: { goal: Goal; nonce: string; reduced: boolean; controls: React.RefObject<OC | null> }) {
  const { camera } = useThree()
  const animating = useRef(true)
  useEffect(() => { animating.current = true }, [nonce])
  useEffect(() => {
    const c = controls.current; if (!c) return
    const stop = () => { animating.current = false }
    c.addEventListener('start', stop)
    return () => c.removeEventListener('start', stop)
  }, [controls])
  useFrame((_, dt) => {
    const c = controls.current; if (!c || !animating.current) return
    const k = reduced ? 1 : 1 - Math.exp(-dt * 3.2)
    camera.position.lerp(goal.pos, k)
    c.target.lerp(goal.target, k)
    c.update()
    if (camera.position.distanceTo(goal.pos) < 0.03 && c.target.distanceTo(goal.target) < 0.03) animating.current = false
  })
  return null
}

