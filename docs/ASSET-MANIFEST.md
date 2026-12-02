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

## Galeri "A Space for Healing" (beranda)

Letakkan PNG/WebP/JPG di `public/images/galeri/<slug>.<ext>` (rasio 4:5 portrait atau lebih lebar; objek utama di tengah). Selama berkas belum ada, placeholder ilustratif dipakai; begitu ada, placeholder otomatis tidak ditampilkan.

| Slug | Prompt (gaya fotografi arsitektur realistis, konsisten dengan entrance/lobby-interior/hero) |
|---|---|
| `kamar-rawat-inap` | Interior kamar rawat inap VIP rumah sakit modern, tempat tidur pasien elektrik berseprai putih, sofa pendamping krem, jendela lebar menghadap taman tropis, panel kayu hangat, lampu plafon lembut, palet teal-sage-krem, fotorealistik, tanpa orang, 4:5 |
| `healing-garden` | Healing garden taman atap rumah sakit modern, jalur batu alam, bangku kayu teduh, tanaman tropis (monstera, palem, heliconia), pergola kayu, cahaya sore keemasan, gedung kaca berfin kayu di latar, fotorealistik, 4:5 |
| `ruang-tunggu` | Ruang tunggu rumah sakit luas, kursi lounge krem dan teal, area anak kecil, layar antrean digital, jendela besar ke taman, lantai marmer terang, panel kayu vertikal, fotorealistik, beberapa orang dari kejauhan, 4:5 |
| `main-lobby` | Lobi utama rumah sakit: dinding marmer dengan logo HEXA Medical Center (salib teal dengan daun hijau), meja resepsionis oval putih bercahaya, plafon melingkar dengan lampu LED hangat, tanaman indoor. Gunakan `lobby-interior.png` yang sudah ada bila cocok. |
| `medical-checkup-center` | Lounge Medical Check-up Center rumah sakit premium, sofa tamu, meja resepsionis kecil, koridor ke ruang pemeriksaan, signage teal "Medical Check-up", cahaya alami, bersih dan tenang, fotorealistik, 4:5 |

Gaya bersama: arsitektur tropis modern, fin kayu emas, kaca, marmer terang, palet teal #087F83 / deep teal #103F43 / sage / krem, cahaya hangat alami, tanpa teks tambahan selain logo HEXA.
