import { useState, type ReactNode } from 'react'

const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }

export function Palm({ x, y, h, lean = 0, s = 1, dark = false, delay = 0 }: { x: number; y: number; h: number; lean?: number; s?: number; dark?: boolean; delay?: number }) {
  const fronds = Array.from({ length: 11 }, (_, i) => -175 + i * 17)
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="sway" style={{ animationDelay: `${delay}s` }}>
        <path d={`M0 0 Q${lean * 0.3} ${-h * 0.5} ${lean} ${-h}`} stroke={dark ? '#1d2f2a' : '#3a2f26'} strokeWidth="13" strokeLinecap="round" fill="none" />
        <g transform={`translate(${lean} ${-h})`}>
          {fronds.map((a, i) => (
            <path key={a} d="M0 0 Q80 -62 170 14 Q84 -22 0 0Z" fill={i % 2 ? (dark ? '#17443a' : '#3f7f65') : dark ? '#10382f' : '#2f6b55'} transform={`rotate(${a}) scale(${0.85 + hash(i + x) * 0.35})`} />
          ))}
        </g>
      </g>
    </g>
  )
}

const Bush = ({ x, y, r, c = '#2f6b55' }: { x: number; y: number; r: number; c?: string }) => (
  <g transform={`translate(${x} ${y})`}><circle r={r} fill={c} /><circle cx={r * 0.7} cy={r * 0.2} r={r * 0.7} fill={c} opacity=".9" /><circle cx={-r * 0.8} cy={r * 0.25} r={r * 0.65} fill={c} opacity=".85" /></g>
)

/** Layer-layer hero: dipisah agar dapat diberi parallax berbeda. */
export function HeroLayers({ layers }: { layers: { sky: (c: ReactNode) => ReactNode; hills: (c: ReactNode) => ReactNode; building: (c: ReactNode) => ReactNode; fore: (c: ReactNode) => ReactNode } }) {
  const B = { x0: 460, x1: 1300, base: 700, fh: 96 }
  const floors = [0, 1, 2, 3]
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" role="img" aria-label="Ilustrasi gedung HEXA Medical Center bergaya arsitektur tropis saat fajar">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0c3236" /><stop offset=".38" stopColor="#1a5659" /><stop offset=".62" stopColor="#6aa896" /><stop offset=".82" stopColor="#cfe4d8" /><stop offset="1" stopColor="#f3efe0" /></linearGradient>
        <radialGradient id="sun" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#fff3d0" stopOpacity=".95" /><stop offset=".35" stopColor="#ffe2a8" stopOpacity=".45" /><stop offset="1" stopColor="#ffe2a8" stopOpacity="0" /></radialGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#0f4a4f" /><stop offset="1" stopColor="#2a8588" /></linearGradient>
        <linearGradient id="lawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a9c9b4" /><stop offset="1" stopColor="#5f9a82" /></linearGradient>
        <linearGradient id="door" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe9b8" /><stop offset="1" stopColor="#fff8e6" /></linearGradient>
        <linearGradient id="pool" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9ed4d6" /><stop offset="1" stopColor="#6fb3b8" /></linearGradient>
        <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f3efe0" stopOpacity="0" /><stop offset="1" stopColor="#f3efe0" stopOpacity=".55" /></linearGradient>
      </defs>

      {layers.sky(
        <g>
          <rect width="1600" height="900" fill="url(#sky)" />
          {Array.from({ length: 36 }).map((_, i) => <circle key={i} cx={hash(i) * 1600} cy={hash(i + 50) * 280} r={hash(i + 9) * 1.4 + 0.4} fill="#fff" opacity={0.25 + hash(i + 3) * 0.5} />)}
          <circle cx="1230" cy="610" r="320" fill="url(#sun)" className="glow-pulse" />
          <circle cx="1230" cy="640" r="46" fill="#fff6dc" opacity=".95" />
          <g className="drift" opacity=".5"><ellipse cx="400" cy="250" rx="150" ry="16" fill="#fff" opacity=".18" /><ellipse cx="520" cy="270" rx="110" ry="12" fill="#fff" opacity=".14" /></g>
        </g>,
      )}
      {layers.hills(
        <g>
          <path d="M0 640 C200 560 380 610 560 576 C760 540 900 610 1100 584 C1300 556 1450 596 1600 560 V760 H0Z" fill="#5e9a86" opacity=".55" />
          <path d="M0 668 C220 620 420 660 640 632 C860 606 1020 664 1240 640 C1400 624 1500 650 1600 636 V780 H0Z" fill="#3f7a6a" opacity=".75" />
          {Array.from({ length: 42 }).map((_, i) => <circle key={i} cx={i * 40 + hash(i) * 20} cy={654 + hash(i + 7) * 14} r={14 + hash(i + 2) * 14} fill="#2f6b55" opacity=".8" />)}
        </g>,
      )}
      {layers.building(
        <g>
          {/* sayap rendah kiri */}
          {[0, 1].map((i) => { const t = B.base - (i + 1) * B.fh; return (
            <g key={`w${i}`}>
              <rect x="250" y={t + 4} width="220" height="82" fill="url(#glass)" />
              {Array.from({ length: 11 }).map((_, j) => <rect key={j} x={256 + j * 20} y={t + 4} width="5" height="82" fill="#c9a679" />)}
              <rect x="240" y={t - 8} width="240" height="12" fill="#f8f8f2" /><rect x="240" y={t + 4} width="240" height="5" fill="#000" opacity=".12" />
            </g>) })}
          {/* massa utama */}
          {floors.map((i) => {
            const t = B.base - (i + 1) * B.fh
            return (
              <g key={i}>
                <rect x={B.x0} y={t + 4} width={B.x1 - B.x0} height="82" fill="url(#glass)" />
                {Array.from({ length: 12 }).map((_, j) => hash(i * 20 + j) > 0.45 && <rect key={j} x={B.x0 + 8 + j * 70} y={t + 14} width="52" height="56" fill="#ffd98f" opacity={0.28 + hash(j + i) * 0.4} />)}
                {Array.from({ length: Math.floor((B.x1 - B.x0) / 20) }).map((_, j) => <rect key={`f${j}`} x={B.x0 + 4 + j * 20} y={t + 4} width="6" height="82" fill="#c9a679" />)}
                <rect x={B.x0 - 24} y={t - 8} width={B.x1 - B.x0 + 48} height="13" fill="#f8f8f2" />
                <rect x={B.x0 - 24} y={t + 5} width={B.x1 - B.x0 + 48} height="6" fill="#000" opacity=".14" />
              </g>
            )
          })}
          {/* atap & panel surya */}
          <rect x={B.x0 - 70} y="296" width={B.x1 - B.x0 + 140} height="16" fill="#fff" />
          <rect x={B.x0 - 70} y="312" width={B.x1 - B.x0 + 140} height="5" fill="#000" opacity=".12" />
          {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M${B.x0 + 20 + i * 52} 292 l34 0 l-8 -14 l-34 0z`} fill="#16444a" />)}
          {/* inti lift & tangga */}
          <rect x="1300" y="240" width="96" height={B.base - 240} fill="#f1f4ef" />
          {Array.from({ length: 9 }).map((_, i) => <rect key={i} x="1318" y={262 + i * 50} width="10" height="34" fill="#103f43" opacity=".7" />)}
          <rect x="1292" y="230" width="112" height="14" fill="#103f43" />
          {/* kanopi masuk */}
          <path d="M740 640 L1020 640 L1054 664 L706 664Z" fill="#fff" /><path d="M706 664 L1054 664 L1054 672 L706 672Z" fill="#000" opacity=".15" />
          <rect x="750" y="664" width="8" height="36" fill="#087f83" /><rect x="1002" y="664" width="8" height="36" fill="#087f83" />
          <rect x="800" y="652" width="160" height="48" fill="url(#door)" /><rect x="878" y="652" width="4" height="48" fill="#103f43" opacity=".5" />
          <rect x="800" y="652" width="160" height="48" fill="#fff" opacity=".12" className="glow-pulse" />
          <rect x={B.x0 - 24} y="696" width={B.x1 - B.x0 + 48} height="8" fill="#e7e3d6" />
          <ellipse cx="880" cy="706" rx="420" ry="10" fill="#000" opacity=".1" />
        </g>,
      )}
      {/* halaman, kolam, jalur */}
      <g>
        <rect y="700" width="1600" height="200" fill="url(#lawn)" />
        <path d="M800 700 L960 700 L1260 900 L500 900Z" fill="#ebe6d6" />
        <path d="M830 700 L930 700 L1100 900 L660 900Z" fill="#f4f0e2" opacity=".7" />
        <rect x="360" y="716" width="300" height="36" rx="8" fill="url(#pool)" /><rect x="1100" y="716" width="300" height="36" rx="8" fill="url(#pool)" />
        {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={380 + i * 40} y={724 + (i % 2) * 8} width="26" height="2" fill="#fff" opacity=".6" />)}
        {Array.from({ length: 6 }).map((_, i) => <rect key={i} x={1120 + i * 40} y={724 + (i % 2) * 8} width="26" height="2" fill="#fff" opacity=".6" />)}
        <rect y="640" width="1600" height="90" fill="url(#fade)" opacity=".6" />
      </g>
      {layers.fore(
        <g>
          <Bush x={560} y={760} r={26} c="#3f7a6a" /><Bush x={1180} y={766} r={24} c="#3f7a6a" /><Bush x={720} y={790} r={20} c="#4f8a78" /><Bush x={1020} y={792} r={22} c="#4f8a78" />
          <Palm x={250} y={960} h={560} lean={-30} s={1.05} delay={0} />
          <Palm x={350} y={940} h={420} lean={50} s={0.8} delay={1.4} />
          <Palm x={1420} y={970} h={600} lean={36} s={1.1} dark delay={0.7} />
          <Palm x={1530} y={940} h={430} lean={-40} s={0.85} dark delay={2.1} />
          <Bush x={100} y={900} r={70} c="#17443a" /><Bush x={1520} y={910} r={80} c="#17443a" /><Bush x={420} y={930} r={60} c="#1f5a4a" /><Bush x={1250} y={940} r={60} c="#1f5a4a" />
        </g>,
      )}
    </svg>
  )
}

/** Close-up pintu masuk — target "kamera mendekat" pada Scene 02. */
function FacadeEntranceSvg() {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" role="img" aria-label="Ilustrasi pintu masuk utama rumah sakit">
      <defs>
        <linearGradient id="fe-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#dfe9e3" /><stop offset="1" stopColor="#f5f4ec" /></linearGradient>
        <linearGradient id="fe-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#0f4a4f" /><stop offset="1" stopColor="#1f7a7d" /></linearGradient>
        <linearGradient id="fe-door" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe3a8" /><stop offset="1" stopColor="#fffaf0" /></linearGradient>
        <linearGradient id="fe-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e9e5d6" /><stop offset="1" stopColor="#cfc9b4" /></linearGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#fe-wall)" />
      {/* langit sisa */}
      <rect width="1600" height="150" fill="#b8d5c5" opacity=".55" />
      {/* dinding kaca & sirip */}
      <rect x="140" y="200" width="1320" height="480" fill="url(#fe-glass)" />
      {Array.from({ length: 66 }).map((_, i) => <rect key={i} x={146 + i * 20} y="200" width="7" height="480" fill="#c9a679" />)}
      {/* kanopi */}
      <path d="M300 150 L1300 150 L1420 230 L180 230Z" fill="#fff" /><path d="M180 230 L1420 230 L1420 250 L180 250Z" fill="#103f43" opacity=".18" />
      {/* bukaan pintu */}
      <rect x="560" y="290" width="480" height="390" fill="#103f43" /><rect x="580" y="310" width="440" height="370" fill="url(#fe-door)" />
      <rect x="796" y="310" width="8" height="370" fill="#103f43" opacity=".55" />
      {[0, 1].map((i) => <rect key={i} x={i ? 830 : 610} y="340" width="150" height="290" fill="#fff" opacity=".22" />)}
      <rect x="545" y="276" width="510" height="14" fill="#087f83" />
      <g opacity=".9"><circle cx="800" cy="238" r="0" /></g>
      {/* kolom */}
      <rect x="440" y="250" width="22" height="430" fill="#087f83" /><rect x="1138" y="250" width="22" height="430" fill="#087f83" />
      {/* lantai */}
      <path d="M0 680 L1600 680 L1600 900 L0 900Z" fill="url(#fe-floor)" />
      <path d="M580 680 L1020 680 L1280 900 L320 900Z" fill="#fff" opacity=".45" />
      <ellipse cx="800" cy="700" rx="260" ry="22" fill="#ffe3a8" opacity=".5" />
      {/* tanaman */}
      <g transform="translate(300 690)"><rect x="-34" y="-8" width="68" height="40" rx="8" fill="#e8e4d4" /><circle cy="-40" r="46" fill="#3f7a6a" /><circle cx="-30" cy="-20" r="30" fill="#2f6b55" /><circle cx="32" cy="-24" r="32" fill="#4f8a78" /></g>
      <g transform="translate(1300 690)"><rect x="-34" y="-8" width="68" height="40" rx="8" fill="#e8e4d4" /><circle cy="-40" r="46" fill="#3f7a6a" /><circle cx="-30" cy="-20" r="30" fill="#4f8a78" /><circle cx="32" cy="-24" r="32" fill="#2f6b55" /></g>
    </svg>
  )
}

/** Interior lobi satu-titik-perspektif. */
function LobbyInteriorSvg() {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" role="img" aria-label="Ilustrasi lobi utama rumah sakit dengan cahaya alami">
      <defs>
        <linearGradient id="li-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e4e0cf" /><stop offset="1" stopColor="#f6f3e6" /></linearGradient>
        <linearGradient id="li-ceil" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#fbfaf4" /><stop offset="1" stopColor="#e3ece7" /></linearGradient>
        <linearGradient id="li-wl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#c9dcd2" /><stop offset="1" stopColor="#e5eee8" /></linearGradient>
        <linearGradient id="li-wr" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor="#c9dcd2" /><stop offset="1" stopColor="#e5eee8" /></linearGradient>
        <linearGradient id="li-garden" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d6ecdd" /><stop offset="1" stopColor="#8fc4a0" /></linearGradient>
        <linearGradient id="li-shaft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".5" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <rect width="1600" height="900" fill="#f1f1e8" />
      <polygon points="0,900 1600,900 1100,560 500,560" fill="url(#li-floor)" />
      <polygon points="0,0 1600,0 1100,260 500,260" fill="url(#li-ceil)" />
      <polygon points="0,0 500,260 500,560 0,900" fill="url(#li-wl)" />
      <polygon points="1600,0 1100,260 1100,560 1600,900" fill="url(#li-wr)" />
      <rect x="500" y="260" width="600" height="300" fill="#f4efe2" />
      {/* jendela taman */}
      <rect x="610" y="290" width="380" height="250" fill="url(#li-garden)" />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={610 + i * 76} y="290" width="5" height="250" fill="#fff" opacity=".85" />)}
      <circle cx="700" cy="470" r="46" fill="#4f8a78" /><circle cx="800" cy="480" r="58" fill="#3f7a6a" /><circle cx="910" cy="474" r="50" fill="#5f9a82" />
      {/* sirip dinding samping */}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => { const t = i / 7; const x = 500 * t, y1 = 260 * t, y2 = 900 - 340 * t; return <g key={i}><line x1={x} y1={y1} x2={x} y2={y2} stroke="#c9a679" strokeWidth={9 - i} /><line x1={1600 - x} y1={y1} x2={1600 - x} y2={y2} stroke="#c9a679" strokeWidth={9 - i} /></g> })}
      {/* strip lampu langit-langit */}
      {[-300, -100, 100, 300].map((o, i) => <polygon key={i} points={`${800 + o * 0.3 - 18},262 ${800 + o * 0.3 + 18},262 ${800 + o * 1.9 + 60},40 ${800 + o * 1.9 - 60},40`} fill="#fff" opacity=".85" />)}
      {/* berkas cahaya */}
      <polygon points="610,290 990,290 1250,900 360,900" fill="url(#li-shaft)" className="glow-pulse" />
      {/* meja resepsionis */}
      <g>
        <polygon points="300,700 740,700 790,650 350,650" fill="#e8e4d4" />
        <rect x="300" y="700" width="440" height="130" fill="#103f43" />
        <rect x="300" y="700" width="440" height="14" fill="#087f83" />
        <rect x="560" y="470" width="360" height="110" fill="#b98f63" /><rect x="580" y="490" width="320" height="70" fill="#a37b52" />
        <rect x="640" y="508" width="200" height="12" rx="6" fill="#f8f8f2" opacity=".9" /><rect x="640" y="530" width="140" height="8" rx="4" fill="#f8f8f2" opacity=".55" />
        <rect x="360" y="610" width="80" height="44" rx="4" fill="#172b30" /><rect x="368" y="618" width="64" height="26" fill="#12363b" />
      </g>
      {/* kursi tunggu kanan */}
      <g>
        <polygon points="1090,740 1500,740 1550,790 1140,790" fill="#e8e4d4" opacity="0" />
        {[0, 1, 2].map((i) => <g key={i}><rect x={1120 + i * 130} y="700" width="116" height="62" rx="14" fill="#087f83" /><rect x={1120 + i * 130} y="662" width="116" height="48" rx="14" fill="#0b6b6e" /></g>)}
        <rect x="1210" y="780" width="170" height="14" rx="7" fill="#b98f63" />
      </g>
      {/* tanaman */}
      <g transform="translate(120 860)"><rect x="-60" y="-20" width="120" height="90" rx="14" fill="#efeadb" /><circle cy="-110" r="110" fill="#3f7a6a" /><circle cx="-80" cy="-60" r="70" fill="#2f6b55" /><circle cx="80" cy="-70" r="76" fill="#4f8a78" /></g>
      <g transform="translate(1500 870)"><rect x="-56" y="-20" width="112" height="90" rx="14" fill="#efeadb" /><circle cy="-100" r="100" fill="#3f7a6a" /><circle cx="-70" cy="-56" r="66" fill="#4f8a78" /><circle cx="76" cy="-64" r="70" fill="#2f6b55" /></g>
      {/* pantulan lantai */}
      <rect y="760" width="1600" height="140" fill="#fff" opacity=".18" />
    </svg>
  )
}

/** Foto (WebP + PNG fallback); bila berkas gagal dimuat, jatuh ke ilustrasi SVG bawaan. */
function Photo({ name, alt, fallback, position = '50% 50%' }: { name: string; alt: string; fallback: ReactNode; position?: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) return <>{fallback}</>
  return (
    <picture>
      <source srcSet={`/images/${name}.webp`} type="image/webp" />
      <img src={`/images/${name}.png`} alt={alt} decoding="async" onError={() => setFailed(true)} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: position }} />
    </picture>
  )
}
export const FacadeEntrance = () => <Photo name="entrance" alt="Pintu masuk utama HEXA Medical Center dengan kanopi kayu dan papan penunjuk arah" fallback={<FacadeEntranceSvg />} />
export const LobbyInterior = () => <Photo name="lobby-interior" alt="Lobi utama HEXA Medical Center dengan meja resepsionis dan cahaya alami" fallback={<LobbyInteriorSvg />} />
