import { Link } from 'react-router-dom'
export function Logo({ light }: { light?: boolean }) {
  return (
    <Link to="/" aria-label="HEXA Medical Center — Beranda" className="group flex items-center gap-2.5">
      <svg width="34" height="34" viewBox="0 0 32 32" aria-hidden className="transition-transform duration-500 group-hover:rotate-[30deg]">
        <path d="M16 3l11.5 6.6v12.8L16 29 4.5 22.4V9.6z" fill={light ? 'none' : '#103f43'} stroke={light ? '#b8d5c5' : '#103f43'} strokeWidth="2" />
        <path d="M16 10v12M10.5 13v6M21.5 13v6" stroke={light ? '#fff' : '#b8d5c5'} strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <span className={`font-display leading-none ${light ? 'text-white' : 'text-teal-deep'}`}>
        <span className="block text-[1.15rem] font-extrabold tracking-[0.12em]">HEXA</span>
        <span className="block text-[0.6rem] font-semibold uppercase tracking-[0.3em] opacity-70">Medical Center</span>
      </span>
    </Link>
  )
}
