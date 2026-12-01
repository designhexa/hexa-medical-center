let cached: boolean | undefined
/** Mendeteksi dukungan WebGL agar pengalaman 3D dapat jatuh ke alternatif 2D statis. */
export function supportsWebGL(): boolean {
  if (cached !== undefined) return cached
  try {
    const c = document.createElement('canvas')
    cached = !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    cached = false
  }
  return cached
}
