import * as THREE from 'three'

/**
 * Manekin pasien berbaring telentang, proporsi dewasa ±168 cm.
 * Titik asal = sendi panggul, tepat di permukaan alas (y = 0). Kepala ke arah −z, wajah menghadap +y.
 * Puncak kepala di z ≈ −0.80, tumit di z ≈ +0.88.
 */
const MAT = {
  skin: new THREE.MeshStandardMaterial({ color: '#d8ae8a', roughness: 0.62 }),
  gown: new THREE.MeshStandardMaterial({ color: '#a7cfc6', roughness: 0.85 }),
  gownDark: new THREE.MeshStandardMaterial({ color: '#8dbdb2', roughness: 0.85 }),
  hair: new THREE.MeshStandardMaterial({ color: '#2f241e', roughness: 0.7 }),
}

type Prof = [r: number, h: number][]
/** Segmen tubuh hasil putaran profil; dir −1 = memanjang ke arah kepala (−z), +1 = ke arah kaki (+z). sx/sy = skala lebar/tebal penampang. */
function seg(p: Prof, dir: 1 | -1, sx = 1, sy = 1, n = 28) {
  // tutup kedua ujung agar tidak tampak berlubang
  const pts: Prof = [[0, p[0][1]], ...p, [0, p[p.length - 1][1]]]
  const g = new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), n)
  g.rotateX(dir === -1 ? -Math.PI / 2 : Math.PI / 2)
  g.scale(sx, sy, 1)
  g.computeVertexNormals()
  return g
}
const sphere = new THREE.SphereGeometry(1, 28, 20)

const G = {
  // panggul → pangkal leher (h positif = ke arah kepala)
  torso: seg([[0.02, -0.13], [0.11, -0.115], [0.155, -0.07], [0.172, 0], [0.166, 0.08], [0.145, 0.18], [0.149, 0.26], [0.166, 0.33], [0.174, 0.39], [0.163, 0.44], [0.125, 0.48], [0.075, 0.505], [0.05, 0.52]], -1, 1, 0.6),
  // rok gaun menutup paha hingga di atas lutut
  skirt: seg([[0.16, -0.375], [0.186, -0.36], [0.192, -0.24], [0.19, -0.1], [0.176, 0.02]], -1, 1, 0.52),
  neck: seg([[0.05, 0], [0.048, 0.05], [0.05, 0.1]], -1, 1, 0.92, 20),
  sleeve: seg([[0.056, 0], [0.058, 0.08], [0.054, 0.15], [0.046, 0.16]], 1, 1, 1, 20),
  upperArm: seg([[0.045, 0], [0.044, 0.1], [0.04, 0.2], [0.035, 0.29], [0.034, 0.3]], 1, 1, 1, 20),
  forearm: seg([[0.034, 0], [0.037, 0.06], [0.032, 0.15], [0.025, 0.25], [0.024, 0.26]], 1, 1, 0.85, 20),
  thigh: seg([[0.088, 0], [0.084, 0.1], [0.074, 0.22], [0.058, 0.36], [0.05, 0.43]], 1, 1, 0.92, 24),
  shin: seg([[0.05, 0], [0.054, 0.06], [0.057, 0.13], [0.044, 0.25], [0.032, 0.38], [0.03, 0.42]], 1, 1, 0.95, 22),
}

function Ellipsoid({ m, p, s, r }: { m: THREE.Material; p: [number, number, number]; s: [number, number, number]; r?: [number, number, number] }) {
  return <mesh geometry={sphere} material={m} position={p} scale={s} rotation={r} castShadow />
}

/** Lengan; side = +1 kanan layar (x positif), −1 kiri. */
function Arm({ side }: { side: 1 | -1 }) {
  return (
    // bahu → menjulur ke arah kaki, sedikit melebar & turun ke alas
    <group position={[side * 0.178, 0.09, -0.45]} rotation={[0.1, side * 0.07, 0]}>
      <Ellipsoid m={MAT.gown} p={[0, 0, 0.02]} s={[0.06, 0.056, 0.07]} />
      <mesh geometry={G.sleeve} material={MAT.gown} castShadow />
      <mesh geometry={G.upperArm} material={MAT.skin} castShadow />
      <group position={[0, 0, 0.29]} rotation={[-0.03, -side * 0.03, 0]}>
        <Ellipsoid m={MAT.skin} p={[0, 0, 0]} s={[0.036, 0.034, 0.036]} />
        <mesh geometry={G.forearm} material={MAT.skin} castShadow />
        {/* tangan: telapak menghadap alas */}
        <group position={[0, -0.006, 0.255]}>
          <Ellipsoid m={MAT.skin} p={[0, 0, 0.05]} s={[0.042, 0.017, 0.06]} />
          <Ellipsoid m={MAT.skin} p={[0, -0.002, 0.12]} s={[0.036, 0.012, 0.04]} />
          <Ellipsoid m={MAT.skin} p={[side * -0.038, 0.002, 0.04]} s={[0.012, 0.012, 0.035]} r={[0, side * 0.5, 0]} />
        </group>
      </group>
    </group>
  )
}

function Leg({ side }: { side: 1 | -1 }) {
  return (
    <group position={[side * 0.09, 0.085, 0]} rotation={[0.07, side * 0.03, 0]}>
      <mesh geometry={G.thigh} material={MAT.skin} castShadow />
      <group position={[0, 0, 0.43]} rotation={[-0.04, 0, 0]}>
        <Ellipsoid m={MAT.skin} p={[0, 0.006, 0]} s={[0.05, 0.048, 0.05]} />
        <mesh geometry={G.shin} material={MAT.skin} castShadow />
        {/* tumit bertumpu di alas; telapak condong ke depan ±30° dan sedikit membuka ke luar */}
        <group position={[0, -0.005, 0.42]} rotation={[0, 0, -side * 0.3]}>
          <Ellipsoid m={MAT.skin} p={[0, -0.006, 0.025]} s={[0.032, 0.032, 0.04]} />
          <group rotation={[0.55, 0, 0]}>
            <Ellipsoid m={MAT.skin} p={[0, 0.07, 0.015]} s={[0.04, 0.095, 0.03]} />
            <Ellipsoid m={MAT.skin} p={[0, 0.155, 0.012]} s={[0.043, 0.03, 0.022]} />
          </group>
        </group>
      </group>
    </group>
  )
}

function Head() {
  return (
    // kepala: rongga belakang bertumpu di alas, wajah ke atas
    <group position={[0, 0.105, -0.685]}>
      <Ellipsoid m={MAT.skin} p={[0, 0, 0]} s={[0.074, 0.095, 0.11]} />
      {/* rahang & dagu, menyatu dengan tengkorak */}
      <Ellipsoid m={MAT.skin} p={[0, 0.02, 0.045]} s={[0.058, 0.07, 0.065]} />
      {/* hidung */}
      <Ellipsoid m={MAT.skin} p={[0, 0.09, 0.012]} s={[0.012, 0.02, 0.024]} r={[0.35, 0, 0]} />
      {/* telinga */}
      <Ellipsoid m={MAT.skin} p={[-0.073, 0.0, 0.0]} s={[0.01, 0.026, 0.02]} />
      <Ellipsoid m={MAT.skin} p={[0.073, 0.0, 0.0]} s={[0.01, 0.026, 0.02]} />
      {/* rambut menutup ubun-ubun dan belakang kepala */}
      <Ellipsoid m={MAT.hair} p={[0, -0.014, -0.016]} s={[0.08, 0.096, 0.112]} />
    </group>
  )
}

/**
 * @param recline sudut sandaran punggung (radian) — tubuh bagian atas berputar di sendi panggul, mis. ranjang USG.
 * @param headLift tinggi bantal/penyangga kepala di atas alas.
 */
export function Patient({ visible = true, recline = 0, headLift = 0.03 }: { visible?: boolean; recline?: number; headLift?: number }) {
  return (
    <group visible={visible}>
      <group rotation={[recline, 0, 0]}>
        <mesh geometry={G.torso} material={MAT.gown} position={[0, 0.103, 0]} castShadow />
        {/* garis leher gaun & tali */}
        <mesh material={MAT.gownDark} position={[0, 0.1, -0.51]} scale={[1, 0.92, 1]}><torusGeometry args={[0.062, 0.009, 8, 24]} /></mesh>
        <mesh geometry={G.neck} material={MAT.skin} position={[0, 0.1 + headLift * 0.5, -0.5]} castShadow />
        <group position={[0, headLift, 0]}><Head /></group>
        <Arm side={1} />
        <Arm side={-1} />
      </group>
      <mesh geometry={G.skirt} material={MAT.gown} position={[0, 0.098, 0]} castShadow />
      <Leg side={1} />
      <Leg side={-1} />
    </group>
  )
}
