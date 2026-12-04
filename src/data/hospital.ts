import { layoutModel, type ModelSpec } from '@/engine/explorer'

export const hospitalSpec: ModelSpec = {
  id: 'hexa-medical-center',
  name: 'HEXA Medical Center',
  footprint: { w: 32, d: 16 },
  corridorWidth: 2.4,
  floorHeight: 3.2,
  coreWidth: 3,
  entranceRoomId: 'lobby',
  // Opsional: model GLB dari Blender (lihat README). Kosongkan untuk memakai model prosedural.
  glbUrl: import.meta.env.VITE_HOSPITAL_GLB || undefined,
  floors: [
    {
      id: 'f1', level: 1, name: 'Lantai 1', tagline: 'Penerimaan, IGD & penunjang',
      rooms: [
        { id: 'igd', name: 'IGD', category: 'emergency', side: 'N', width: 7, furniture: 'bed', serviceSlug: 'igd', exteriorDoor: true, description: 'Instalasi Gawat Darurat beroperasi 24 jam. Pintu IGD berada di sisi belakang gedung dengan area drop zone ambulans langsung dari jalan lingkar.', hours: '24 jam', highlights: ['Triase cepat', 'Pintu & drop zone terpisah', 'Ruang resusitasi'] },
        { id: 'registration', name: 'Pendaftaran', category: 'public', side: 'N', width: 5, furniture: 'counter', openSides: ['corridor'], description: 'Loket pendaftaran pasien baru dan lama, verifikasi data, serta informasi antrean.', hours: '07.00–20.00', highlights: ['Pasien baru & lama', 'Mesin antrean mandiri', 'Pusat informasi'] },
        { id: 'lab', name: 'Laboratorium', category: 'diagnostic', side: 'N', width: 5, furniture: 'lab', serviceSlug: 'medical-checkup', description: 'Pemeriksaan laboratorium klinik dengan ruang pengambilan sampel yang tenang dan privat.', hours: '07.00–21.00', highlights: ['Pengambilan sampel', 'Hasil digital', 'Ruang puasa'] },
        { id: 'radiology', name: 'Radiologi', category: 'diagnostic', side: 'N', width: 6, furniture: 'scanner', description: 'Digital X-Ray, USG, CT Scan, dan MRI dalam satu zona terpadu.', hours: '07.00–21.00', highlights: ['MRI & CT Scan', 'Digital X-Ray', 'USG'] },
        { id: 'pharmacy', name: 'Farmasi', category: 'support', side: 'S', width: 10.2, furniture: 'pharmacy', description: 'Penyerahan obat dan konseling penggunaan obat oleh apoteker.', hours: '07.00–22.00', highlights: ['Konseling obat', 'Antrean terpisah'] },
        { id: 'lobby', name: 'Main Lobby', category: 'public', side: 'S', width: 11.6, furniture: 'seats', openSides: ['corridor', 'E'], description: 'Lobi utama terbuka dengan meja informasi melengkung, lounge tamu, dan akses ke seluruh lantai — menyatu dengan ruang tunggu dan area pendaftaran.', hours: '24 jam', highlights: ['Atrium tropis', 'Pusat informasi', 'Akses kursi roda'] },
        { id: 'waiting', name: 'Ruang Tunggu', category: 'public', side: 'S', width: 7.2, furniture: 'seats', openSides: ['W'], description: 'Ruang tunggu luas dengan layar antrean dan area ramah anak.', hours: '07.00–21.00', highlights: ['Layar antrean', 'Area anak', 'Pantry'] },
      ],
    },
    {
      id: 'f2', level: 2, name: 'Lantai 2', tagline: 'Poliklinik rawat jalan',
      rooms: [
        { id: 'poli-anak', name: 'Poli Anak', category: 'clinic', side: 'N', width: 5, furniture: 'desk', serviceSlug: 'kesehatan-anak', description: 'Poliklinik kesehatan anak dengan ruang periksa bertema ramah anak.', hours: 'Sen–Sab, 08.00–15.00', highlights: ['Imunisasi', 'Tumbuh kembang'] },
        { id: 'poli-gigi', name: 'Poli Gigi', category: 'clinic', side: 'N', width: 5, furniture: 'desk', serviceSlug: 'gigi-mulut', description: 'Layanan gigi dan mulut dengan unit dental modern.', hours: 'Sen–Sab, 08.00–16.00', highlights: ['Dental unit', 'Rontgen gigi'] },
        { id: 'poli-pd', name: 'Poli Penyakit Dalam', category: 'clinic', side: 'N', width: 6, furniture: 'desk', serviceSlug: 'penyakit-dalam', description: 'Konsultasi penyakit dalam dan pengelolaan kondisi kronis.', hours: 'Sen–Sab, 08.00–17.00', highlights: ['Konsultasi', 'Edukasi pasien'] },
        { id: 'poli-mata', name: 'Poli Mata', category: 'clinic', side: 'S', width: 5, furniture: 'desk', serviceSlug: 'mata', description: 'Pemeriksaan mata dengan ruang gelap untuk pemeriksaan penunjang.', hours: 'Sen–Jum, 08.00–15.00', highlights: ['Ruang pemeriksaan gelap'] },
        { id: 'poli-jantung', name: 'Poli Jantung', category: 'clinic', side: 'S', width: 6, furniture: 'desk', serviceSlug: 'jantung', description: 'Poliklinik jantung dan pembuluh darah dengan ruang EKG dan treadmill.', hours: 'Sen–Sab, 08.00–17.00', highlights: ['EKG', 'Treadmill', 'Echocardiography'] },
        { id: 'poli-saraf', name: 'Poli Saraf', category: 'clinic', side: 'S', width: 5, furniture: 'desk', serviceSlug: 'saraf', description: 'Konsultasi dan pemeriksaan saraf dengan ruang tindakan terpisah.', hours: 'Sen–Jum, 09.00–16.00', highlights: ['EEG', 'Konsultasi'] },
      ],
    },
    {
      id: 'f3', level: 3, name: 'Lantai 3', tagline: 'Rawat inap',
      rooms: [
        { id: 'rawat-deluxe', name: 'Kamar Deluxe', category: 'inpatient', side: 'N', width: 20.8, units: 4, tier: 'deluxe', furniture: 'ward', serviceSlug: 'rawat-inap', description: 'Empat kamar Deluxe dengan area duduk pendamping dan jendela lebar.', hours: '24 jam', highlights: ['4 kamar', 'Area duduk', 'Jendela lebar'] },
        { id: 'rawat-vip', name: 'Kamar VIP', category: 'inpatient', side: 'N', width: 23.2, units: 4, tier: 'vip', furniture: 'ward', serviceSlug: 'rawat-inap', description: 'Empat kamar VIP dengan sofa pendamping, pantry kecil, dan pemandangan taman.', hours: '24 jam', highlights: ['4 kamar', 'Sofa pendamping', 'Pantry'] },
        { id: 'rawat-standard', name: 'Kamar Standard', category: 'inpatient', side: 'S', width: 18.4, units: 4, tier: 'standard', furniture: 'ward', serviceSlug: 'rawat-inap', description: 'Empat kamar Standard, masing-masing dua tempat tidur dengan gordyn pemisah dan kamar mandi dalam.', hours: '24 jam', highlights: ['4 kamar', '2 tempat tidur per kamar', 'Kamar mandi dalam'] },
        { id: 'rawat-executive', name: 'Kamar Eksekutif', category: 'inpatient', side: 'S', width: 18.6, units: 3, tier: 'executive', furniture: 'ward', serviceSlug: 'rawat-inap', description: 'Tiga kamar eksekutif dengan ruang duduk pendamping, pantry, dan kamar mandi dalam.', hours: '24 jam', highlights: ['3 kamar', 'Ruang duduk', 'Pantry'] },
        { id: 'nurse-station', name: 'Nurse Station', category: 'support', side: 'S', width: 5.6, furniture: 'counter', description: 'Pos perawat di ujung timur lantai, tepat di samping tangga dan lift — titik pertama yang ditemui saat tiba di lantai rawat inap.', hours: '24 jam', highlights: ['Pemantauan 24 jam'] },
      ],
    },
    {
      id: 'f4', level: 4, name: 'Lantai 4', tagline: 'Check-up, rehabilitasi & taman',
      rooms: [
        { id: 'mcu', name: 'Medical Check-up Center', category: 'wellness', side: 'N', width: 9, furniture: 'desk', serviceSlug: 'medical-checkup', description: 'Pusat medical check-up dengan alur pemeriksaan satu lantai dan lounge tamu.', hours: 'Sen–Sab, 07.00–14.00', highlights: ['Alur satu lantai', 'Lounge tamu', 'Hasil terpadu'] },
        { id: 'rehab', name: 'Ruang Rehabilitasi', category: 'wellness', side: 'N', width: 8, furniture: 'gym', serviceSlug: 'orthopedi', description: 'Ruang fisioterapi dan rehabilitasi dengan peralatan latihan.', hours: 'Sen–Sab, 08.00–17.00', highlights: ['Fisioterapi', 'Latihan terpandu'] },
        { id: 'garden', name: 'Healing Garden', category: 'wellness', side: 'S', width: 10, furniture: 'garden', description: 'Taman atap terbuka untuk pasien, pendamping, dan staf — ruang tenang di tengah kota.', hours: '07.00–18.00', highlights: ['Taman atap', 'Area duduk teduh'] },
        { id: 'support', name: 'Fasilitas Pendukung', category: 'support', side: 'S', width: 5, furniture: 'seats', description: 'Kafetaria, musala, dan ruang keluarga untuk pendamping pasien.', hours: '07.00–21.00', highlights: ['Kafetaria', 'Musala', 'Ruang keluarga'] },
      ],
    },
  ],
}

export const hospital = layoutModel(hospitalSpec)

export const categoryMeta: Record<string, { label: string; color: string }> = {
  public: { label: 'Area Publik', color: '#b8d5c5' },
  emergency: { label: 'Darurat', color: '#e06a5f' },
  clinic: { label: 'Poliklinik', color: '#5fb3b3' },
  diagnostic: { label: 'Penunjang', color: '#7aa6d6' },
  inpatient: { label: 'Rawat Inap', color: '#d9c48f' },
  wellness: { label: 'Wellness', color: '#9fcf9a' },
  support: { label: 'Pendukung', color: '#cfd8d3' },
}
