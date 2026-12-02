# Manifest Aset

Saat ini semua aset adalah **dummy yang konsisten** (palet & gaya yang sama dengan UI) dan sudah tersedia di `public/images/` (SVG) dan `public/models/` (GLB kotak). Ganti dengan aset asli memakai nama berkas yang sama (atau ubah ekstensi + rujukan). Sumber data: `src/data/assetManifest.ts`.

- Regenerasi GLB dummy: `python3 scripts/generate-dummy-glb.py scripts/hospital-layout.json public/models` (node `floor-N` / `room-<id>`).
- Mencoba GLB di Explorer: `VITE_HOSPITAL_GLB=/models/hospital.glb npm run dev`.
- Tambahan dummy: `images/exterior.svg`, `images/entrance.svg`, `images/lobby-interior.svg`, `images/mcu.svg`.

| Berkas | Dipakai di | Rasio | Prompt / deskripsi untuk aset asli |
|---|---|---|---|
| `images/hero-render.png` | Hero Beranda | 16:9, min 2400px | Foto arsitektur eksterior rumah sakit modern bergaya tropis, fasad kayu dan kaca, overhang lebar, taman hijau, cahaya pagi hangat, suasana tenang, tanpa orang yang dapat dikenali. |
| `images/lobby.svg` | Scene Welcome Inside | 16:9, min 2400px | Lobi rumah sakit modern, atrium tinggi dengan cahaya alami, meja informasi kayu, tanaman indoor, lantai terrazzo, palet teal dan krem. |
| `images/room-standard.svg` | Galeri & Room Showcase | 4:3 | Kamar rawat inap standard modern, bersih, tempat tidur pasien, jendela besar, warna netral teal-sage. |
| `images/room-vip.svg` | Galeri & Room Showcase | 4:3 | Kamar VIP rumah sakit seperti kamar hotel, sofa pendamping, pantry kecil, pemandangan taman. |
| `images/healing-garden.svg` | Galeri | 3:2 | Taman atap rumah sakit dengan tanaman tropis, jalur jalan, bangku kayu teduh, cahaya sore. |
| `images/waiting-area.svg` | Galeri | 3:2 | Ruang tunggu rumah sakit luas dengan cahaya alami, kursi nyaman, area anak, layar antrean. |
| `images/mri-room.svg` | Teknologi Medis | 16:9 | Ruang pemeriksaan MRI modern, pencahayaan lembut ambient, meja pemeriksaan, suasana menenangkan. |
| `images/doctors/<id>.svg` | Profil dokter | 4:5 | Potret profesional dokter, latar polos mint, pencahayaan studio lembut, jas dokter, senyum ramah. Gunakan model berizin. |
| `models/hospital.glb` | Hospital Explorer (opsional) | — | Model Blender gedung 4 lantai. Setiap lantai node "floor-1".."floor-4"; ruangan bernama sesuai id (mis. "room-lobby"). Lihat README bagian Mengganti aset 3D. |
| `models/mri-scanner.glb` | Medical Procedure (opsional) | — | Model alat MRI dengan node "gantry", "table". |

> Foto dokter asli hanya boleh memakai model berizin. Data dokter di situs ini fiktif.

## Gambar layanan

Letakkan 9 gambar di `public/images/layanan/<slug>.<webp|jpg|jpeg|png|avif>` (folder `public/image/layanan/` juga dibaca). Slug: `jantung`, `kesehatan-anak`, `kebidanan-kandungan`, `gigi-mulut`, `penyakit-dalam`, `orthopedi`, `mata`, `saraf`, `medical-checkup`. Dipakai di kartu bento beranda (dengan overlay warna agar teks terbaca) dan di banner halaman `/services/:slug`. Bila berkas tidak ada, tampilan lama (ikon + lingkaran) dipakai.
