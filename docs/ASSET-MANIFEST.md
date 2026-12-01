# Manifest Aset

Seluruh visual saat ini adalah **placeholder ilustratif** (SVG/prosedural) agar semua fitur berfungsi tanpa aset eksternal. Letakkan aset asli sesuai nama berkas di bawah (di `src/assets/` atau `public/`) lalu ganti pemakaian `ArtPlaceholder` / `Portrait`. Sumber data: `src/data/assetManifest.ts`.

| Berkas | Dipakai di | Rasio | Prompt / deskripsi pembuatan |
|---|---|---|---|
| `images/hero-exterior.jpg` | Hero Beranda | 16:9, min 2400px | Foto arsitektur eksterior rumah sakit modern bergaya tropis, fasad kayu dan kaca, overhang lebar, taman hijau, cahaya pagi hangat, suasana tenang, tanpa orang yang dapat dikenali. |
| `images/lobby.jpg` | Scene Welcome Inside | 16:9, min 2400px | Lobi rumah sakit modern, atrium tinggi dengan cahaya alami, meja informasi kayu, tanaman indoor, lantai terrazzo, palet teal dan krem. |
| `images/room-standard.jpg` | Galeri & Room Showcase | 4:3 | Kamar rawat inap standard modern, bersih, tempat tidur pasien, jendela besar, warna netral teal-sage. |
| `images/room-vip.jpg` | Galeri & Room Showcase | 4:3 | Kamar VIP rumah sakit seperti kamar hotel, sofa pendamping, pantry kecil, pemandangan taman. |
| `images/healing-garden.jpg` | Galeri | 3:2 | Taman atap rumah sakit dengan tanaman tropis, jalur jalan, bangku kayu teduh, cahaya sore. |
| `images/waiting-area.jpg` | Galeri | 3:2 | Ruang tunggu rumah sakit luas dengan cahaya alami, kursi nyaman, area anak, layar antrean. |
| `images/mri-room.jpg` | Teknologi Medis | 16:9 | Ruang pemeriksaan MRI modern, pencahayaan lembut ambient, meja pemeriksaan, suasana menenangkan. |
| `images/doctors/*.jpg` | Profil dokter | 4:5 | Potret profesional dokter, latar polos mint, pencahayaan studio lembut, jas dokter, senyum ramah. Gunakan model berizin. |
| `models/hospital.glb` | Hospital Explorer (opsional) | — | Model Blender gedung 4 lantai. Setiap lantai node "floor-1".."floor-4"; ruangan bernama sesuai id (mis. "room-lobby"). Lihat README bagian Mengganti aset 3D. |
| `models/mri-scanner.glb` | Medical Procedure (opsional) | — | Model alat MRI dengan node "gantry", "table". |

> Foto dokter hanya boleh memakai model berizin. Data dokter di situs ini fiktif dan ditandai sebagai demonstrasi.
