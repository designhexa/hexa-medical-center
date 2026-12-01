import { motion, useTransform, type MotionValue } from 'framer-motion'
import { Link } from 'react-router-dom'
import { UserPlus, CalendarDays, HeartPulse, Stethoscope, BedDouble, Siren } from 'lucide-react'
import { SceneSection, useSceneProgress } from '@/engine/scene'
import { FacadeEntrance, LobbyInterior } from './art'
import { cn } from '@/utils/cn'

const quick = [
  { t: 'Pendaftaran Pasien', d: 'Alur kunjungan pertama', to: '/patient-journey?type=baru', Icon: UserPlus },
  { t: 'Jadwal Dokter', d: 'Cari berdasarkan hari', to: '/doctors', Icon: CalendarDays },
  { t: 'Medical Check-up', d: 'Bandingkan paket', to: '/medical-checkup', Icon: HeartPulse },
  { t: 'Layanan Spesialis', d: '9 layanan unggulan', to: '/services', Icon: Stethoscope },
  { t: 'Informasi Rawat Inap', d: 'Lihat kamar 3D', to: '/facilities', Icon: BedDouble },
  { t: 'Instalasi Gawat Darurat', d: 'Siaga 24 jam', to: '/facilities/igd', Icon: Siren, alert: true },
]

function QuickCard({ i, p, item }: { i: number; p: MotionValue<number>; item: (typeof quick)[number] }) {
  const s = 0.6 + i * 0.045
  const opacity = useTransform(p, [s, s + 0.12], [0, 1])
  const y = useTransform(p, [s, s + 0.12], [40, 0])
  const { Icon } = item
  return (
    <motion.li style={{ opacity, y }}>
      <Link to={item.to} className={cn('group flex h-full items-center gap-3 rounded-2xl p-3.5 shadow-[var(--shadow-float)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 md:flex-col md:items-start md:gap-4 md:p-5', item.alert ? 'bg-alert text-white' : 'bg-white/85 text-teal-deep hover:bg-white')}>
        <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl md:h-11 md:w-11', item.alert ? 'bg-white/20' : 'bg-mint text-teal')}><Icon size={20} aria-hidden /></span>
        <span><span className="block font-display text-[0.85rem] font-bold leading-tight md:text-sm">{item.t}</span><span className={cn('hidden text-xs md:block', item.alert ? 'text-white/80' : 'text-ink/60')}>{item.d}</span></span>
      </Link>
    </motion.li>
  )
}

function Inner() {
  const p = useSceneProgress()
  const facadeScale = useTransform(p, [0, 0.5], [1, 4.6])
  const facadeOpacity = useTransform(p, [0.32, 0.55], [1, 0])
  const lobbyOpacity = useTransform(p, [0.38, 0.6], [0, 1])
  const lobbyScale = useTransform(p, [0.38, 0.8], [1.25, 1])
  const aOpacity = useTransform(p, [0, 0.06, 0.26, 0.38], [0, 1, 1, 0])
  const aY = useTransform(p, [0.26, 0.38], [0, -30])
  const bOpacity = useTransform(p, [0.5, 0.62], [0, 1])
  const bY = useTransform(p, [0.5, 0.62], [30, 0])
  const scrim = useTransform(p, [0.4, 0.7], [0, 1])
  return (
    <div className="relative h-full min-h-[640px] w-full bg-ivory">
      <motion.div className="absolute inset-0" style={{ opacity: lobbyOpacity, scale: lobbyScale }}><LobbyInterior /></motion.div>
      <motion.div className="absolute inset-0" style={{ opacity: facadeOpacity, scale: facadeScale, transformOrigin: '50% 64%' }}><FacadeEntrance /></motion.div>
      <motion.div aria-hidden className="absolute inset-0 bg-gradient-to-b from-white/70 via-white/10 to-teal-deep/70" style={{ opacity: scrim }} />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-ivory/90 via-ivory/55 to-transparent md:via-ivory/30" />
      <div className="container-x relative flex h-full min-h-[760px] flex-col justify-between gap-10 py-24 md:py-28">
        <div className="relative max-w-2xl">
          <motion.div style={{ opacity: aOpacity, y: aY }} className="absolute inset-x-0 top-0">
            <p className="eyebrow !text-teal">Scene 02 · Welcome Inside</p>
            <h2 className="display-lg mt-3 text-teal-deep">Melangkah masuk.</h2>
            <p className="mt-3 max-w-md text-ink/70">Scroll untuk mendekati pintu masuk utama.</p>
          </motion.div>
          <motion.div style={{ opacity: bOpacity, y: bY }}>
            <p className="eyebrow !text-teal">Welcome Inside</p>
            <h2 className="display-lg mt-3 text-teal-deep">Selamat datang. Semua bermula di lobi.</h2>
            <p className="mt-3 max-w-md text-ink/75">Dari sini, akses cepat membawa Anda ke layanan yang paling sering dibutuhkan.</p>
          </motion.div>
        </div>
        <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-4 lg:grid-cols-6" aria-label="Akses cepat">
          {quick.map((q, i) => <QuickCard key={q.t} i={i} p={p} item={q} />)}
        </ul>
      </div>
    </div>
  )
}
export function WelcomeScene() {
  return <SceneSection id="welcome" label="Welcome Inside — masuk ke lobi" scrollLength={260}><Inner /></SceneSection>
}
