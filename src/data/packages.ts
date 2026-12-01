export interface CheckupItem { id: string; name: string; group: string; price: number }
export const checkupItems: CheckupItem[] = [
  { id: 'i-fisik', name: 'Pemeriksaan fisik & konsultasi dokter', group: 'Dasar', price: 150000 },
  { id: 'i-darah', name: 'Darah lengkap', group: 'Laboratorium', price: 120000 },
  { id: 'i-gula', name: 'Gula darah puasa', group: 'Laboratorium', price: 45000 },
  { id: 'i-lipid', name: 'Profil lemak (kolesterol)', group: 'Laboratorium', price: 160000 },
  { id: 'i-urin', name: 'Urin lengkap', group: 'Laboratorium', price: 60000 },
  { id: 'i-liver', name: 'Fungsi hati', group: 'Laboratorium', price: 140000 },
  { id: 'i-ginjal', name: 'Fungsi ginjal', group: 'Laboratorium', price: 130000 },
  { id: 'i-ekg', name: 'EKG', group: 'Jantung', price: 110000 },
  { id: 'i-treadmill', name: 'Treadmill', group: 'Jantung', price: 350000 },
  { id: 'i-echo', name: 'Echocardiography', group: 'Jantung', price: 450000 },
  { id: 'i-xray', name: 'Rontgen thorax', group: 'Radiologi', price: 140000 },
  { id: 'i-usg', name: 'USG abdomen', group: 'Radiologi', price: 280000 },
  { id: 'i-tulang', name: 'Pemeriksaan kepadatan tulang', group: 'Radiologi', price: 300000 },
  { id: 'i-mata', name: 'Pemeriksaan mata', group: 'Lainnya', price: 90000 },
  { id: 'i-audio', name: 'Audiometri', group: 'Lainnya', price: 95000 },
]
export interface CheckupPackage { id: string; name: string; tagline: string; audience: string; items: string[] }
export const packages: CheckupPackage[] = [
  { id: 'basic', name: 'Basic Health Screening', tagline: 'Pemeriksaan dasar untuk pemantauan rutin.', audience: 'Dewasa', items: ['i-fisik', 'i-darah', 'i-gula', 'i-urin'] },
  { id: 'executive', name: 'Executive Medical Check-up', tagline: 'Cakupan luas dalam satu pagi.', audience: 'Dewasa', items: ['i-fisik', 'i-darah', 'i-gula', 'i-lipid', 'i-urin', 'i-liver', 'i-ginjal', 'i-ekg', 'i-xray', 'i-usg', 'i-mata'] },
  { id: 'heart', name: 'Heart Health Package', tagline: 'Fokus pada kesehatan jantung dan pembuluh darah.', audience: 'Dewasa', items: ['i-fisik', 'i-lipid', 'i-gula', 'i-ekg', 'i-treadmill', 'i-echo', 'i-xray'] },
  { id: 'senior', name: 'Senior Health Package', tagline: 'Dirancang untuk kebutuhan usia lanjut.', audience: 'Usia 60+', items: ['i-fisik', 'i-darah', 'i-gula', 'i-lipid', 'i-ginjal', 'i-ekg', 'i-tulang', 'i-mata', 'i-audio'] },
  { id: 'corporate', name: 'Corporate Medical Check-up', tagline: 'Pemeriksaan karyawan dengan alur kelompok.', audience: 'Perusahaan', items: ['i-fisik', 'i-darah', 'i-gula', 'i-urin', 'i-ekg', 'i-xray', 'i-mata'] },
]
export const PACKAGE_DISCLAIMER = 'Isi paket dan harga hanya ilustrasi, bukan rekomendasi medis personal. Pemilihan pemeriksaan sebaiknya dikonsultasikan dengan dokter.'
