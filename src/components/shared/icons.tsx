import { HeartPulse, Baby, Flower2, Smile, Stethoscope, Bone, Eye, Brain, ClipboardCheck, Magnet, ScanLine, Radio, FlaskConical, Scan, type LucideIcon } from 'lucide-react'
const map: Record<string, LucideIcon> = { HeartPulse, Baby, Flower2, Smile, Stethoscope, Bone, Eye, Brain, ClipboardCheck, Magnet, ScanLine, Radio, FlaskConical, Scan }
export function Icon({ name, ...p }: { name: string; size?: number; className?: string; 'aria-hidden'?: boolean }) {
  const C = map[name] ?? Stethoscope
  return <C aria-hidden {...p} />
}
