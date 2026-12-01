export interface AssetSpec { file: string; used: string; ratio: string; prompt: string }
export const assetManifest: AssetSpec[] = [
  { file: 'images/hero-exterior.jpg', used: 'Hero Beranda', ratio: '16:9, min 2400px', prompt: 'Foto arsitektur eksterior rumah sakit modern bergaya tropis, fasad kayu dan kaca, overhang lebar, taman hijau, cahaya pagi hangat, suasana tenang, tanpa orang yang dapat dikenali.' },
  { file: 'images/lobby.jpg', used: 'Scene Welcome Inside', ratio: '16:9, min 2400px', prompt: 'Lobi rumah sakit modern, atrium tinggi dengan cahaya alami, meja informasi kayu, tanaman indoor, lantai terrazzo, palet teal dan krem.' },
  { file: 'images/room-standard.jpg', used: 'Galeri & Room Showcase', ratio: '4:3', prompt: 'Kamar rawat inap standard modern, bersih, tempat tidur pasien, jendela besar, warna netral teal-sage.' },
  { file: 'images/room-vip.jpg', used: 'Galeri & Room Showcase', ratio: '4:3', prompt: 'Kamar VIP rumah sakit seperti kamar hotel, sofa pendamping, pantry kecil, pemandangan taman.' },
  { file: 'images/healing-garden.jpg', used: 'Galeri', ratio: '3:2', prompt: 'Taman atap rumah sakit dengan tanaman tropis, jalur jalan, bangku kayu teduh, cahaya sore.' },
  { file: 'images/waiting-area.jpg', used: 'Galeri', ratio: '3:2', prompt: 'Ruang tunggu rumah sakit luas dengan cahaya alami, kursi nyaman, area anak, layar antrean.' },
  { file: 'images/mri-room.jpg', used: 'Teknologi Medis', ratio: '16:9', prompt: 'Ruang pemeriksaan MRI modern, pencahayaan lembut ambient, meja pemeriksaan, suasana menenangkan.' },
  { file: 'images/doctors/*.jpg', used: 'Profil dokter', ratio: '4:5', prompt: 'Potret profesional dokter, latar polos mint, pencahayaan studio lembut, jas dokter, senyum ramah. Gunakan model berizin.' },
  { file: 'models/hospital.glb', used: 'Hospital Explorer (opsional)', ratio: '—', prompt: 'Model Blender gedung 4 lantai. Setiap lantai node "floor-1".."floor-4"; ruangan bernama sesuai id (mis. "room-lobby"). Lihat README bagian Mengganti aset 3D.' },
  { file: 'models/mri-scanner.glb', used: 'Medical Procedure (opsional)', ratio: '—', prompt: 'Model alat MRI dengan node "gantry", "table".' },
]
