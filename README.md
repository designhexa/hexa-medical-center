# HEXA Medical Center — Interactive Healthcare Experience

> **A Better Healthcare Experience.** · *Explore. Understand. Prepare.*

Website rumah sakit demonstrasi (data **fiktif**) yang dibangun di atas **HEXA Experience Engine** — kumpulan engine modular
(Scene, 3D Explorer, Hotspot, Journey, Motion, Content) yang dapat dipakai ulang untuk properti, perkapalan, manufaktur,
pendidikan, dan showroom produk.

React 19 · Vite · TypeScript · Tailwind CSS v4 · shadcn-style UI (Radix Slot + CVA) · React Three Fiber / Three.js / drei · GSAP ScrollTrigger · Framer Motion · React Router · Zustand · Lucide.

## Menjalankan

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck  # pemeriksaan TypeScript
npm run build      # tsc -b && vite build
npm run preview    # menyajikan hasil build
```

Tidak ada backend dan tidak ada aset eksternal. Semua data berasal dari `src/data/*` (mock TypeScript); tidak ada data yang dikirim ke layanan luar.

## Fitur (status)

| Area | Rute | Status |
|---|---|---|
| Homepage sinematik 9 scene (hero parallax, masuk lobi scroll-driven, gedung 3D exploded, bento layanan, preview perjalanan, teknologi 3D, dokter, galeri, penutup) | `/` | ✅ |
| **Hospital Explorer** 3D prosedural: orbit/zoom/reset, auto-rotate, exploded view, isolasi lantai, dinding transparan, highlight ruangan, hotspot, fokus kamera halus, rute animasi, tooltip, toggle 2D/3D, sidebar + panel detail + bottom-sheet mobile | `/explore` | ✅ |
| **Patient Journey Simulator** — 5 jenis kunjungan, denah interaktif, rute & marker beranimasi, percabangan kondisional (penunjang/farmasi), checklist, ulangi | `/patient-journey` | ✅ |
| Layanan & detail | `/services`, `/services/:slug` | ✅ |
| **Smart Doctor Finder** (13 dokter fiktif; cari, filter spesialisasi/hari/hari ini) + profil | `/doctors`, `/doctors/:id` | ✅ |
| **Appointment Booking** 6 langkah + validasi + ringkasan (simulasi, tanpa data sensitif, tanpa kirim data) | `/appointment` | ✅ |
| **Human Body Explorer** (SVG interaktif; navigasi layanan, bukan diagnosis) | `/body-explorer` | ✅ |
| **Medical Procedure** — katalog + pengalaman **MRI** lengkap (3D, 6 tahap, hotspot, play/pause/replay, timeline, persiapan, FAQ) | `/medical-procedures`, `/medical-procedures/mri` | ✅ MRI · CT/USG/Lab/X-Ray/MCU = *Coming soon* (halaman jelas) |
| **Room Showcase** — 4 kelas kamar, ruang 3D prosedural dengan hotspot, perbandingan | `/facilities`, `/facilities/:slug` | ✅ |
| **Medical Check-up Package Builder** — 5 paket, bandingkan, susun, estimasi harga demo → reservasi | `/medical-checkup` | ✅ |
| Tentang, Kontak (+ info IGD demo) | `/about`, `/contact` | ✅ |

**Belum selesai / catatan jujur**
- Aset adalah **dummy konsisten** di `public/images` (SVG, termasuk 13 avatar dokter) dan `public/models` (GLB kotak) — lihat `docs/ASSET-MANIFEST.md`. Galeri, fasilitas, dan avatar dokter memuat berkas ini (dengan fallback SVG inline bila berkas hilang); hero beranda memakai render 3D `public/images/hero-render.jpg` (3200×1800, dirender dari model gedung prosedural dengan cahaya senja, bayangan, dan refleksi; fallback ke SVG berlapis).
- Pengalaman prosedur selain MRI baru berupa halaman *Coming soon*. Remotion (video edukasi) belum dipasang — memang opsional.
- Jalur **GLB** (`GlbBuilding`) sudah diuji dengan `hospital.glb` dummy (exploded view jalan); **belum diuji dengan aset Blender nyata**.
- Pengujian saat ini: `tsc`, build, sapuan semua rute (tanpa error konsol, tanpa tautan mati), dan skrip uji fungsional Playwright manual. Belum ada suite test otomatis di repo.
- Audit WCAG 2.2 AA formal & Lighthouse belum dijalankan; fondasinya (skip-link, fokus terlihat, ARIA, reduced motion, kontras palet) sudah ada.

## Struktur proyek

```
src/
├── app/                      router (semua halaman lazy / code-split)
├── components/ui|layout|shared
├── engine/                   ← HEXA Experience Engine (tanpa dependensi domain RS)
│   ├── scene/                SceneSection (scroll progress → MotionValue), LazyMount
│   ├── explorer/             tipe ModelSpec, layout(), routeTo(), store, ProceduralBuilding,
│   │                         GlbBuilding, ExplorerCanvas, CameraRig, FloorPlan2D
│   ├── hotspot/              Hotspot, HotspotMarker, HotspotPanel, HtmlOverlay/OverlayCanvas
│   ├── journey/              JourneyConfig, resolveSteps, useJourney (percabangan)
│   ├── motion/               Reveal/MaskReveal, Parallax, PageTransition, reduced-motion
│   └── content/              defineCollection(), PageConfig
├── experiences/healthcare/   hospital-explorer · patient-journey · human-body · medical-procedure · room-showcase · home
├── features/                 doctor-finder · appointment · medical-checkup
├── pages/  data/  hooks/  stores/  types/  utils/  styles/
```

Prinsip: `engine/*` hanya menerima **konfigurasi** (spec, step, hotspot) dan tidak mengimpor `data/` rumah sakit. Domain RS hidup di `experiences/` dan `data/`.

### Ringkasan engine

| Engine | API utama | Konfigurasi |
|---|---|---|
| Scene | `<SceneSection id label scrollLength pinned>`, `useSceneProgress()` | `SceneConfig` |
| 3D Explorer | `layoutModel(spec)`, `routeTo()`, `<ExplorerCanvas/>` (dimuat via `LazyExplorerCanvas`), `useExplorerStore` | `ModelSpec` (lantai → ruangan, koridor, inti vertikal, `glbUrl`) |
| Hotspot | `<HotspotMarker>`, `<HotspotPanel>`, `OverlayCanvas` | `Hotspot` (posisi 3D, konten, fokus) |
| Journey | `useJourney(config)`, `resolveSteps()` | `JourneyConfig` (steps, `requires`, `flags`) |
| Motion | `Reveal`, `MaskReveal`, `Parallax`, `PageTransition`, `useReducedMotion` | preferensi sistem + toggle manual |
| Content | `defineCollection(items)` | tipe konten bebas |

## Mengganti aset 3D (Blender → GLB)

1. Ekspor satu file `.glb` dengan node bernama **`floor-1` … `floor-4`** dan, di dalamnya, node **`room-<id>`** (id sama dengan `src/data/hospital.ts`, mis. `room-lobby`, `room-poli-jantung`).
2. Letakkan di `public/models/hospital.glb`.
3. Set `VITE_HOSPITAL_GLB=/models/hospital.glb` (mis. di `.env.local`) — atau isi `glbUrl` pada `hospitalSpec`.
4. Exploded view, isolasi lantai, klik & highlight ruangan akan memakai node tersebut. Jika GLB gagal dimuat, model prosedural dipakai otomatis (ErrorBoundary).

Untuk model lain (MRI, kamar), ganti komponen prosedural di `experiences/healthcare/medical-procedure/` / `room-showcase/` dengan `useGLTF` memakai pola yang sama.

## Menambah experience module baru

1. Buat folder `src/experiences/<industri>/<modul>/`.
2. Definisikan konten di `src/data/` memakai tipe engine (`ModelSpec`, `JourneyConfig`, `Hotspot`) dan `defineCollection`.
3. Susun UI dari engine: `LazyExplorerCanvas` + `layoutModel(spec)` untuk 3D, `useJourney` + `FloorPlan2D` untuk alur, `SceneSection` untuk scroll-storytelling.
4. Tambahkan halaman di `src/pages/` (lazy) dan rute di `src/app/router.tsx`. Impor kode 3D hanya lewat komponen `Lazy*` agar tidak masuk bundle awal.

## Performa & aksesibilitas

- Semua halaman code-split; three/r3f/drei hanya diunduh saat viewport 3D dibutuhkan (`LazyMount` + dynamic import); homepage tidak memuat semua model sekaligus.
- DPR adaptif (`PerformanceMonitor`), fallback WebGL → denah 2D / placeholder statis; `ErrorBoundary` di tiap viewport 3D; skeleton pemuat.
- Reduced motion: mengikuti `prefers-reduced-motion` + toggle manual ("Kurangi gerak") di menu mobile & footer; scene pinned menjadi layout statis berisi keadaan akhir. Tombol "Lewati pengalaman sinematik" di hero.
- Tombol **IGD** selalu terlihat (navbar desktop, tombol mengambang di mobile). Informasi dokter, layanan, reservasi, dan IGD tidak bergantung pada 3D.
- Tidak ada scroll hijacking: scene memakai `position: sticky` + scroll native; ScrollTrigger hanya membaca progress.

## Catatan konten & keselamatan

Semua dokter, jadwal, tarif, kontak, dan alur adalah data demonstrasi. Reservasi adalah simulasi (tidak meminta NIK/BPJS/rekam medis, tidak mengirim data). Human Body Explorer bukan alat diagnosis. Konten medis (mis. MRI) harus ditinjau tenaga kesehatan sebelum publikasi.
