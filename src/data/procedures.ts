import { defineCollection } from '@/engine/content'
export interface Procedure { id: string; slug: string; name: string; short: string; duration: string; status: 'ready' | 'coming-soon'; icon: string; about: string }
export const procedures = defineCollection<Procedure>([
  { id: 'mri', slug: 'mri', name: 'MRI', short: 'Pencitraan dengan medan magnet dan gelombang radio.', duration: '30–60 menit', status: 'ready', icon: 'Magnet', about: 'MRI (Magnetic Resonance Imaging) menghasilkan gambar detail jaringan lunak tanpa radiasi pengion.' },
  { id: 'ct', slug: 'ct-scan', name: 'CT Scan', short: 'Pencitraan potong-lintang dengan sinar-X.', duration: '10–30 menit', status: 'ready', icon: 'ScanLine', about: 'CT Scan menggabungkan banyak citra sinar-X dari berbagai sudut menjadi gambar potongan tubuh yang rinci — cepat dan andal, termasuk untuk kondisi darurat.' },
  { id: 'usg', slug: 'usg', name: 'USG', short: 'Pencitraan dengan gelombang suara.', duration: '15–30 menit', status: 'ready', icon: 'Radio', about: 'USG memakai gelombang suara frekuensi tinggi untuk menampilkan organ secara langsung, tanpa radiasi dan aman untuk ibu hamil.' },
  { id: 'lab', slug: 'laboratorium', name: 'Pemeriksaan Laboratorium', short: 'Analisis sampel darah, urin, dan lainnya.', duration: '15–45 menit', status: 'ready', icon: 'FlaskConical', about: 'Laboratorium klinik kami menganalisis sampel darah, urin, dan cairan tubuh lain dengan alat otomatis dan kontrol mutu harian.' },
  { id: 'xray', slug: 'digital-x-ray', name: 'Digital X-Ray', short: 'Rontgen digital cepat dengan dosis terkendali.', duration: '5–15 menit', status: 'ready', icon: 'Scan', about: 'Digital X-Ray menghasilkan citra tulang dan paru dengan dosis rendah, dan hasilnya langsung tersedia secara digital.' },
  { id: 'mcu', slug: 'medical-checkup', name: 'Medical Check-up', short: 'Rangkaian pemeriksaan kesehatan berkala.', duration: '2–4 jam', status: 'coming-soon', icon: 'ClipboardCheck', about: 'Rangkaian pemeriksaan terstruktur. Lihat juga Paket Medical Check-up.' },
])

export const MRI_DISCLAIMER = 'Visualisasi ini menyederhanakan alat dan prosedur. Radiografer akan memandu Anda langsung pada hari pemeriksaan.'

export interface MriStep { id: string; title: string; text: string; duration: number; table: number; cam: [number, number, number]; target: [number, number, number]; scan?: boolean; patient: boolean; hotspot?: string }
export const mriSteps: MriStep[] = [
  { id: 'intro', title: 'Mengenal alat MRI', text: 'MRI memakai magnet kuat dan gelombang radio — bukan sinar-X — untuk membuat gambar bagian dalam tubuh. Alatnya berbentuk terowongan terbuka di kedua sisi.', duration: 6, table: 0, cam: [5.5, 2.6, 6], target: [0, 1.1, 0], patient: false },
  { id: 'screening', title: 'Persiapan & skrining keselamatan', text: 'Sebelum masuk, petugas menanyakan riwayat Anda, termasuk implan atau alat medis di tubuh. Perhiasan dan benda logam dilepas karena magnet sangat kuat.', duration: 7, table: 0, cam: [-4.2, 2.2, 5.2], target: [-3, 1.1, 2], patient: false, hotspot: 'lemari' },
  { id: 'enter', title: 'Memasuki ruang pemeriksaan', text: 'Anda diantar radiografer ke ruang pemeriksaan dan dipandu berbaring di meja pemeriksaan.', duration: 6, table: 0, cam: [3, 2.2, 6.5], target: [0, 1, 1], patient: true },
  { id: 'position', title: 'Posisi pasien di meja', text: 'Radiografer mengatur posisi dan memasang coil penerima sinyal. Anda diberi pelindung telinga dan tombol panggil darurat.', duration: 7, table: 0.25, cam: [2.4, 2.4, 3.4], target: [0, 1, 0.6], patient: true, hotspot: 'meja' },
  { id: 'scan', title: 'Proses pemindaian', text: 'Meja bergerak masuk ke terowongan. Suara berdetak keras adalah hal normal. Anda perlu tetap diam; radiografer memantau dan dapat berbicara dengan Anda melalui interkom.', duration: 10, table: 1, cam: [4.4, 1.6, 2.6], target: [0, 1.1, -0.4], patient: true, scan: true, hotspot: 'bore' },
  { id: 'done', title: 'Pemeriksaan selesai', text: 'Meja keluar dari terowongan dan Anda dibantu bangun. Hasil dibaca dokter radiologi dan dijelaskan oleh dokter yang merujuk.', duration: 6, table: 0.1, cam: [4.2, 2.4, 5], target: [0, 1, 0.3], patient: true },
]
export const mriHotspots = [
  { id: 'bore', label: 'Terowongan (bore)', title: 'Terowongan magnet', description: 'Magnet superkonduktor berada di dalam rumah alat. Medan magnet ini yang membuat MRI sangat sensitif terhadap logam.', position: [0, 1.7, -0.6] as [number, number, number], tag: 'Alat' },
  { id: 'meja', label: 'Meja pemeriksaan', title: 'Meja bergerak', description: 'Meja memposisikan bagian tubuh yang diperiksa tepat di pusat magnet, bergerak perlahan masuk dan keluar.', position: [0, 1.0, 1.6] as [number, number, number], tag: 'Alat' },
  { id: 'lemari', label: 'Loker barang', title: 'Loker barang logam', description: 'Perhiasan, jam, kunci, dan kartu bermagnet disimpan di loker sebelum masuk ruang pemeriksaan.', position: [-3.4, 1.5, 1.2] as [number, number, number], tag: 'Keselamatan' },
  { id: 'console', label: 'Ruang kendali', title: 'Ruang kendali radiografer', description: 'Radiografer memantau dan mengatur pemindaian dari balik kaca, serta dapat berbicara dengan Anda.', position: [3.4, 1.6, -1.5] as [number, number, number], tag: 'Tim' },
]
export const mriPrep = ['Ikuti instruksi puasa jika diberikan oleh petugas', 'Informasikan jika memiliki implan, alat pacu jantung, atau pernah operasi', 'Lepaskan perhiasan, jam tangan, dan benda logam lain', 'Kenakan pakaian nyaman tanpa komponen logam', 'Informasikan jika Anda merasa takut ruangan sempit', 'Hadir 15–30 menit sebelum jadwal']
export const mriFaq = [
  { q: 'Apakah MRI menggunakan radiasi?', a: 'MRI tidak memakai radiasi pengion seperti sinar-X; ia memakai medan magnet dan gelombang radio. Pertanyaan khusus sebaiknya diajukan kepada dokter atau radiografer.' },
  { q: 'Mengapa suaranya keras?', a: 'Kumparan gradien bergetar saat pemindaian sehingga menimbulkan bunyi berdetak. Pelindung telinga akan diberikan.' },
  { q: 'Berapa lama pemeriksaan?', a: 'Umumnya 30–60 menit, tergantung bagian tubuh dan jenis pemeriksaan.' },
  { q: 'Bagaimana jika saya tidak nyaman di dalam alat?', a: 'Anda memegang tombol panggil dan dapat menghubungi radiografer kapan saja.' },
  { q: 'Apakah semua orang boleh menjalani MRI?', a: 'Tidak semua. Kondisi tertentu (mis. beberapa implan logam) perlu ditinjau tenaga kesehatan terlebih dahulu.' },
]
