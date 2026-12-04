import type { Hotspot } from '@/engine/hotspot'

type V3 = [number, number, number]
/** Keadaan adegan per tahap: posisi meja (0 = di luar, 1 = masuk penuh), pasien terlihat, dan alat aktif (memindai/berputar). */
export interface GuideStep { id: string; title: string; text: string; duration: number; cam: V3; target: V3; table?: number; patient?: boolean; active?: boolean; hotspot?: string }
export type GuideKind = 'ct' | 'usg' | 'xray' | 'lab'
export interface ProcedureGuide { kind: GuideKind; steps: GuideStep[]; hotspots: Hotspot[]; prep: string[]; faq: { q: string; a: string }[]; note: string }

export const guides: Record<GuideKind, ProcedureGuide> = {
  ct: {
    kind: 'ct',
    steps: [
      { id: 'intro', title: 'Mengenal CT Scan', text: 'CT Scan memakai sinar-X yang berputar mengelilingi tubuh untuk membuat gambar potongan melintang. Gantry-nya berbentuk cincin pendek, jauh lebih terbuka daripada MRI.', duration: 6, cam: [4.6, 2.6, 5.4], target: [0, 1.1, 0.4] },
      { id: 'prep', title: 'Persiapan & kontras', text: 'Petugas mengonfirmasi identitas, riwayat alergi, dan fungsi ginjal. Bila diperlukan, cairan kontras diberikan melalui infus agar pembuluh darah dan organ tampak lebih jelas.', duration: 7, cam: [3.2, 2.2, 4.4], target: [0, 1, 1.4], patient: true },
      { id: 'position', title: 'Posisi di meja', text: 'Anda berbaring telentang. Radiografer mengatur posisi dan sinar penanda agar bagian tubuh yang diperiksa berada tepat di tengah gantry.', duration: 7, cam: [2.4, 2.0, 3.2], target: [0, 1.05, 1.1], patient: true, table: 0.25, hotspot: 'table' },
      { id: 'scan', title: 'Proses pemindaian', text: 'Meja bergerak perlahan melewati gantry sementara tabung sinar-X berputar di dalamnya. Anda mungkin diminta menahan napas beberapa detik. Pemindaian biasanya hanya berlangsung beberapa menit.', duration: 9, cam: [3.4, 1.7, 2.6], target: [0, 1.2, 0.2], patient: true, table: 1, active: true, hotspot: 'ring' },
      { id: 'done', title: 'Pemeriksaan selesai', text: 'Meja keluar dan Anda dapat langsung beraktivitas. Bila memakai kontras, perbanyak minum air putih. Hasil dibaca dokter spesialis radiologi.', duration: 6, cam: [4.2, 2.4, 5], target: [0, 1, 0.8], patient: true, table: 0.1 },
    ],
    hotspots: [
      { id: 'gantry', label: 'Gantry', title: 'Gantry', description: 'Rumah alat berbentuk cincin. Di dalamnya terdapat tabung sinar-X dan detektor.', position: [0.8, 2.0, 0.3], tag: 'CT Scan' },
      { id: 'ring', label: 'Cincin berputar', title: 'Tabung & detektor berputar', description: 'Tabung sinar-X dan detektor berputar mengelilingi tubuh untuk mengambil ratusan citra dari berbagai sudut.', position: [0, 1.75, 0.45], tag: 'CT Scan' },
      { id: 'table', label: 'Meja pasien', title: 'Meja bergerak', description: 'Meja bergerak maju-mundur dengan presisi milimeter agar setiap irisan tubuh terpindai.', position: [0.4, 1.1, 2.1], tag: 'CT Scan' },
    ],
    prep: ['Informasikan bila Anda hamil atau mungkin hamil', 'Sampaikan riwayat alergi, terutama terhadap kontras atau yodium', 'Ikuti instruksi puasa 4–6 jam bila memakai kontras', 'Bawa hasil laboratorium fungsi ginjal bila diminta', 'Lepaskan perhiasan dan benda logam di area yang diperiksa', 'Hadir 30 menit sebelum jadwal'],
    faq: [
      { q: 'Apakah CT Scan memakai radiasi?', a: 'Ya, CT Scan memakai sinar-X dengan dosis yang diatur serendah mungkin sesuai kebutuhan pemeriksaan.' },
      { q: 'Apa bedanya dengan MRI?', a: 'CT Scan lebih cepat dan sangat baik untuk tulang, paru, serta kondisi darurat. MRI lebih rinci untuk jaringan lunak dan tidak memakai radiasi.' },
      { q: 'Apakah terasa sakit?', a: 'Tidak. Anda hanya perlu berbaring diam. Saat kontras masuk, tubuh mungkin terasa hangat sesaat — itu normal.' },
      { q: 'Berapa lama pemeriksaannya?', a: 'Pemindaiannya hanya beberapa menit; keseluruhan proses termasuk persiapan sekitar 10–30 menit.' },
    ],
    note: 'Visualisasi ini menyederhanakan alat dan prosedur. Radiografer akan memandu Anda langsung pada hari pemeriksaan.',
  },
  usg: {
    kind: 'usg',
    steps: [
      { id: 'intro', title: 'Mengenal USG', text: 'Ultrasonografi memakai gelombang suara frekuensi tinggi untuk menampilkan organ secara langsung di layar. Tanpa radiasi, sehingga aman juga untuk ibu hamil.', duration: 6, cam: [2.6, 2.2, 3.8], target: [-0.6, 1.0, 0.1] },
      { id: 'prep', title: 'Persiapan', text: 'Untuk USG perut atas, Anda biasanya diminta berpuasa. Untuk USG kandung kemih atau kandungan awal, Anda diminta minum air dan menahan buang air kecil.', duration: 6, cam: [0.6, 2.2, 3.6], target: [-1.4, 0.8, 0.4], patient: true },
      { id: 'gel', title: 'Gel & transduser', text: 'Dokter mengoleskan gel bening di kulit agar gelombang suara dapat merambat dengan baik, lalu menempelkan transduser (probe) di area yang diperiksa.', duration: 7, cam: [0.4, 1.9, 2.4], target: [-1.5, 0.8, 0.15], patient: true, active: true, hotspot: 'probe' },
      { id: 'scan', title: 'Pencitraan langsung', text: 'Transduser digerakkan perlahan. Gambar organ langsung tampil di monitor dan dokter dapat menjelaskannya kepada Anda saat itu juga.', duration: 8, cam: [1.6, 2.0, 2.4], target: [-0.5, 1.3, 0.1], patient: true, active: true, hotspot: 'monitor' },
      { id: 'done', title: 'Selesai', text: 'Gel dibersihkan dan Anda dapat langsung beraktivitas kembali. Hasil dan foto USG umumnya dapat diterima pada hari yang sama.', duration: 6, cam: [2.8, 2.2, 3.8], target: [-0.8, 0.9, 0.2], patient: true },
    ],
    hotspots: [
      { id: 'monitor', label: 'Layar', title: 'Layar pencitraan', description: 'Menampilkan citra waktu nyata dari gelombang suara yang dipantulkan jaringan.', position: [0.3, 2.15, -0.1], tag: 'USG' },
      { id: 'probe', label: 'Transduser', title: 'Transduser (probe)', description: 'Memancarkan dan menerima gelombang suara frekuensi tinggi; digerakkan dokter di atas kulit.', position: [0.55, 1.22, 0.35], tag: 'USG' },
      { id: 'bed', label: 'Ranjang periksa', title: 'Ranjang periksa', description: 'Sandaran dapat diatur agar Anda nyaman selama pemeriksaan.', position: [-2.3, 0.95, -0.2], tag: 'USG' },
    ],
    prep: ['USG perut atas: puasa 6–8 jam', 'USG kandung kemih/kandungan awal: minum 4–6 gelas air, tahan buang air kecil', 'Kenakan pakaian yang mudah dibuka di area yang diperiksa', 'Bawa hasil USG sebelumnya bila ada', 'Hadir 15 menit sebelum jadwal'],
    faq: [
      { q: 'Apakah USG aman untuk ibu hamil?', a: 'Ya. USG tidak memakai radiasi dan rutin digunakan untuk memantau kehamilan.' },
      { q: 'Apakah gelnya dingin?', a: 'Sedikit sejuk saat pertama dioleskan, tetapi tidak menimbulkan rasa sakit dan mudah dibersihkan.' },
      { q: 'Berapa lama pemeriksaannya?', a: 'Umumnya 15–30 menit, tergantung organ yang diperiksa.' },
      { q: 'Apakah hasilnya bisa langsung diketahui?', a: 'Dokter dapat menjelaskan gambaran awal saat pemeriksaan. Laporan tertulis biasanya siap di hari yang sama.' },
    ],
    note: 'Visualisasi ini menyederhanakan alat dan prosedur. Dokter akan menjelaskan langkahnya kepada Anda saat pemeriksaan.',
  },
  xray: {
    kind: 'xray',
    steps: [
      { id: 'intro', title: 'Mengenal Digital X-Ray', text: 'Rontgen digital memotret tulang, paru, dan organ tertentu memakai sinar-X dosis rendah. Hasilnya langsung tampil di komputer, tanpa menunggu proses film.', duration: 6, cam: [4.6, 3.2, 4.8], target: [0, 1.3, 0] },
      { id: 'prep', title: 'Persiapan', text: 'Anda diminta melepas perhiasan, jam, dan benda logam lain, lalu mengenakan baju pemeriksaan. Sampaikan kepada petugas bila Anda sedang hamil.', duration: 6, cam: [3.4, 2.2, 4.2], target: [0, 1.0, 0.4], patient: true },
      { id: 'position', title: 'Mengatur posisi', text: 'Radiografer mengatur posisi tubuh dan menyejajarkan tabung sinar-X. Cahaya kolimator menandai area yang akan difoto.', duration: 7, cam: [2.6, 2.4, 2.8], target: [0, 1.4, 0.2], patient: true, active: true, hotspot: 'tube' },
      { id: 'capture', title: 'Pengambilan gambar', text: 'Radiografer mengambil gambar dari balik kaca pelindung. Anda diminta diam dan menahan napas sejenak — paparan hanya berlangsung sepersekian detik.', duration: 6, cam: [-3.4, 2.4, 3.8], target: [-0.6, 1.2, 0.4], patient: true, active: true, hotspot: 'screen' },
      { id: 'done', title: 'Selesai', text: 'Citra langsung diperiksa kualitasnya. Anda dapat berganti pakaian kembali, dan hasil dibaca dokter spesialis radiologi.', duration: 6, cam: [4.4, 2.8, 4.6], target: [0, 1.2, 0], patient: true },
    ],
    hotspots: [
      { id: 'tube', label: 'Tabung sinar-X', title: 'Tabung sinar-X & kolimator', description: 'Menghasilkan sinar-X berdosis terkendali. Kolimator membatasi sinar hanya pada area yang diperiksa.', position: [0, 2.6, 0.2], tag: 'Digital X-Ray' },
      { id: 'detector', label: 'Detektor digital', title: 'Detektor digital', description: 'Menangkap citra langsung secara digital sehingga hasil lebih cepat tersedia untuk dokter. Stand dinding dipakai untuk foto posisi berdiri, seperti foto dada.', position: [1.35, 1.45, -1.1], tag: 'Digital X-Ray' },
      { id: 'screen', label: 'Kaca pelindung', title: 'Kaca pelindung timbal', description: 'Radiografer mengoperasikan alat dari balik kaca berlapis timbal yang menahan sinar-X.', position: [-2.1, 1.6, 1.2], tag: 'Keselamatan' },
    ],
    prep: ['Informasikan bila Anda hamil atau mungkin hamil', 'Lepaskan perhiasan, jam, ikat pinggang, dan benda logam lain', 'Kenakan pakaian tanpa kancing atau ritsleting logam', 'Untuk sebagian besar foto rontgen, tidak perlu puasa', 'Bawa hasil rontgen sebelumnya bila ada'],
    faq: [
      { q: 'Seberapa besar dosis radiasinya?', a: 'Dosis rontgen digital sangat rendah dan diatur sesuai kebutuhan pemeriksaan. Area tubuh lain dapat dilindungi apron timbal.' },
      { q: 'Berapa lama pemeriksaannya?', a: 'Sekitar 5–15 menit termasuk persiapan; paparan sinar-X sendiri hanya sepersekian detik.' },
      { q: 'Kapan hasilnya keluar?', a: 'Citra tersedia segera. Laporan dari dokter radiologi umumnya siap di hari yang sama.' },
    ],
    note: 'Visualisasi ini menyederhanakan alat dan prosedur. Radiografer akan memandu Anda langsung pada hari pemeriksaan.',
  },
  lab: {
    kind: 'lab',
    steps: [
      { id: 'intro', title: 'Laboratorium klinik', text: 'Laboratorium memeriksa sampel darah, urin, dan cairan tubuh lain untuk membantu dokter menegakkan diagnosis dan memantau kondisi Anda.', duration: 6, cam: [3.6, 2.6, 4.2], target: [0, 1.1, 0] },
      { id: 'sample', title: 'Pengambilan & pelabelan sampel', text: 'Petugas mengambil sampel, lalu setiap tabung diberi label barcode sesuai identitas Anda agar tidak tertukar. Warna tutup tabung menandai jenis pemeriksaan.', duration: 7, cam: [2.6, 1.7, 1.8], target: [1.3, 1.0, 0.1], hotspot: 'racks' },
      { id: 'centrifuge', title: 'Pemisahan di sentrifus', text: 'Untuk pemeriksaan tertentu, darah diputar dengan kecepatan tinggi agar serum atau plasma terpisah dari sel darah.', duration: 7, cam: [-0.2, 1.9, 1.8], target: [-1, 1.15, 0], active: true, hotspot: 'centrifuge' },
      { id: 'analyze', title: 'Analisis otomatis', text: 'Analyzer otomatis mengukur puluhan parameter secara presisi dengan kontrol mutu harian, lalu mengirim hasilnya ke sistem informasi laboratorium.', duration: 7, cam: [1.6, 1.9, 2.0], target: [0.5, 1.3, 0], active: true, hotspot: 'analyzer' },
      { id: 'result', title: 'Hasil diverifikasi', text: 'Hasil diverifikasi oleh dokter patologi klinik sebelum dikirim kepada dokter Anda dan dapat diambil di loket atau secara digital.', duration: 6, cam: [3.4, 2.4, 4], target: [0, 1.1, 0] },
    ],
    hotspots: [
      { id: 'centrifuge', label: 'Sentrifus', title: 'Sentrifus', description: 'Memisahkan komponen sampel dengan putaran berkecepatan tinggi sebelum dianalisis.', position: [-1, 1.45, 0], tag: 'Laboratorium' },
      { id: 'analyzer', label: 'Analyzer', title: 'Alat analisis otomatis', description: 'Mengukur parameter sampel dan mengirim hasil ke sistem informasi laboratorium.', position: [0.5, 1.75, 0], tag: 'Laboratorium' },
      { id: 'racks', label: 'Rak tabung', title: 'Tabung sampel berlabel', description: 'Setiap tabung diberi label barcode. Warna tutup menandai jenis antikoagulan dan pemeriksaan.', position: [1.4, 1.25, 0.15], tag: 'Laboratorium' },
    ],
    prep: ['Gula darah puasa dan profil lemak: puasa 10–12 jam (air putih boleh)', 'Informasikan obat-obatan yang sedang dikonsumsi', 'Untuk sampel urin, gunakan urin pagi pertama bila diminta', 'Kenakan pakaian berlengan longgar', 'Hadir sesuai jadwal; pengambilan darah pagi lebih dianjurkan'],
    faq: [
      { q: 'Apakah saya harus puasa?', a: 'Tergantung jenis pemeriksaan. Gula darah puasa dan profil lemak memerlukan puasa 10–12 jam; banyak pemeriksaan lain tidak.' },
      { q: 'Kapan hasilnya keluar?', a: 'Pemeriksaan rutin umumnya selesai dalam 2–4 jam. Pemeriksaan khusus dapat memerlukan beberapa hari.' },
      { q: 'Bagaimana cara mengambil hasil?', a: 'Hasil dapat diambil di loket laboratorium atau diterima secara digital, dan akan dijelaskan oleh dokter Anda.' },
    ],
    note: 'Visualisasi ini menyederhanakan alur laboratorium. Petugas akan memandu Anda saat pengambilan sampel.',
  },
}
