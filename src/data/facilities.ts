import { defineCollection } from '@/engine/content'
import type { Facility } from '@/types'
export const facilities = defineCollection<Facility>([
  { id: 'rawat-inap', slug: 'rawat-inap', name: 'Kamar Rawat Inap', short: 'Empat kelas kamar dengan tur virtual.', description: 'Dari Standard hingga Executive Suite — lihat ruangan secara interaktif sebelum Anda datang.', kind: 'Rawat inap', features: ['4 kelas kamar', 'Tur 3D interaktif', 'Pendamping 24 jam'] },
  { id: 'healing-garden', slug: 'healing-garden', name: 'Healing Garden', short: 'Taman atap untuk pemulihan.', description: 'Taman terbuka di Lantai 4 dengan area duduk teduh, jalur jalan pelan, dan tanaman tropis.', kind: 'Taman', features: ['Taman atap', 'Jalur kursi roda', 'Area duduk teduh'] },
  { id: 'ruang-tunggu', slug: 'ruang-tunggu', name: 'Ruang Tunggu', short: 'Tenang, luas, dan informatif.', description: 'Ruang tunggu dengan cahaya alami, layar antrean, dan area anak.', kind: 'Area publik', features: ['Layar antrean', 'Area anak', 'Pantry'] },
  { id: 'igd', slug: 'igd', name: 'Instalasi Gawat Darurat', short: 'Siaga 24 jam.', description: 'IGD memiliki akses ambulans terpisah dan ruang triase. Pada keadaan darurat, jangan menunggu — hubungi nomor darurat atau datang langsung.', kind: 'Darurat', features: ['24 jam', 'Akses ambulans', 'Ruang resusitasi'] },
  { id: 'medical-checkup-center', slug: 'medical-checkup-center', name: 'Medical Check-up Center', short: 'Alur check-up satu lantai.', description: 'Lounge tamu, stasiun pemeriksaan, dan ruang konsultasi hasil di Lantai 4.', kind: 'Wellness', features: ['Lounge tamu', 'Alur satu lantai'] },
  { id: 'rehabilitasi', slug: 'rehabilitasi', name: 'Ruang Rehabilitasi', short: 'Pemulihan terarah.', description: 'Ruang latihan fisioterapi dengan peralatan dan pendampingan terapis.', kind: 'Wellness', features: ['Fisioterapi', 'Latihan terpandu'] },
])
export const EMERGENCY = { number: '119', label: 'IGD 24 jam', note: 'Dalam keadaan darurat, jangan menunggu. Segera hubungi 119 atau datang langsung ke IGD HEXA Medical Center yang siaga 24 jam.' }
