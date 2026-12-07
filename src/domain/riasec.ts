export type RiasecCode = 'R' | 'I' | 'A' | 'S' | 'E' | 'C';

export interface RiasecOption {
  id: string;
  label: string;
  weights: Partial<Record<RiasecCode, number>>;
}

export interface RiasecQuestion {
  id: number;
  prompt: string;
  context: string;
  options: [RiasecOption, RiasecOption, RiasecOption, RiasecOption];
}

export interface RiasecCategoryProfile {
  code: RiasecCode;
  name: string;
  indonesianLabel: string;
  shortDesc: string;
  characteristics: string[];
  activities: string[];
  educationRecommendations: string[];
  careerRecommendations: string[];
  developmentTips: string[];
  accentColor: string;
}

export interface RiasecCalculationResult {
  rawScores: Record<RiasecCode, number>;
  scores: Record<RiasecCode, number>;
  ranked: Array<{
    code: RiasecCode;
    score: number;
    rawScore: number;
    profile: RiasecCategoryProfile;
  }>;
  dominantCategory: RiasecCategoryProfile;
  secondaryCategory: RiasecCategoryProfile;
  dominantCode: string;
  disclaimer: string;
}

export const RIASEC_DISCLAIMER =
  'Hasil tes eksplorasi minat ini merupakan alat bantu pengenalan diri awal, bukan penentu mutlak jurusan atau masa depan siswa. Diskusikan hasil ini bersama Guru BK dan orang tua.';

export const RIASEC_PROFILES: Record<RiasecCode, RiasecCategoryProfile> = {
  R: {
    code: 'R',
    name: 'Realistic',
    indonesianLabel: 'Praktis & Teknis',
    shortDesc: 'Menyukai kegiatan praktik langsung, mengoperasikan alat, teknologi, alam, dan olahraga.',
    characteristics: [
      'Belajar paling cepat melalui praktik langsung daripada sekadar membaca teori.',
      'Terampil merakit, memperbaiki, atau mengoperasikan perangkat dan peralatan.',
      'Menyukai aktivitas fisik, kegiatan luar ruangan, dan hasil kerja yang nyata terlihat.',
    ],
    activities: [
      'Ekstrakurikuler robotika, elektronika, atau otomotif sekolah',
      'Pramuka, pencinta alam, atau kegiatan olahraga tim',
      'Membuat proyek kerajinan kayu, desain 3D, atau merakit komputer',
    ],
    educationRecommendations: [
      'SMA Peminatan MIPA / Fisika & Informatika Terapan',
      'SMK Teknik Mesin, Elektronika, Jaringan Komputer, atau Agribisnis',
      'Kuliah: Teknik Mesin, Teknik Elektro, Teknik Sipil, Arsitektur Lansekap, Ilmu Keolahragaan',
    ],
    careerRecommendations: [
      'Insinyur Robotik & Otomasi',
      'Teknisi Jaringan & Infrastruktur IT',
      'Arsitek Lansekap / Ahli Konservasi Alam',
      'Fisioterapis Olahraga / Instruktur Teknis',
    ],
    developmentTips: [
      'Ikuti lomba karya ilmiah terapan atau proyek perakitan sederhana di sekolah.',
      'Latih ketelitian membaca gambar teknis dan petunjuk keselamatan kerja.',
      'Gabungkan keterampilan praktik dengan kemampuan komunikasi agar mudah bekerja dalam tim.',
    ],
    accentColor: '#2563EB',
  },
  I: {
    code: 'I',
    name: 'Investigative',
    indonesianLabel: 'Riset & Analisis',
    shortDesc: 'Tertarik meneliti, mengamati pola, memecahkan teka-teki logika, dan memahami cara kerja sesuatu.',
    characteristics: [
      'Memiliki rasa ingin tahu tinggi dan senang bertanya "mengapa" dan "bagaimana".',
      'Menyukai tantangan logika, eksperimen ilmiah, serta analisis data atau informasi.',
      'Cenderung berpikir kritis, objektif, dan tekun saat memecahkan masalah rumit.',
    ],
    activities: [
      'Kelompok Ilmiah Remaja (KIR) dan Olimpiade Sains Nasional (OSN)',
      'Klub pemrograman (coding), catur, atau eksperimen laboratorium',
      'Membaca buku sains populer, dokumenter, atau melakukan riset mini',
    ],
    educationRecommendations: [
      'SMA Peminatan MIPA (Matematika, Biologi, Kimia, Fisika) atau Informatika',
      'SMK Rekayasa Perangkat Lunak (RPL) atau Analisis Kimia',
      'Kuliah: Ilmu Komputer, Kedokteran, Farmasi, Statistika, Bioteknologi, Matematika',
    ],
    careerRecommendations: [
      'Peneliti Sains / Analis Data',
      'Pengembang Perangkat Lunak (Software Engineer)',
      'Dokter / Apoteker / Ahli Bioteknologi',
      'Analis Keamanan Siber',
    ],
    developmentTips: [
      'Biasakan mencatat hasil pengamatan dan berlatih menyusun hipotesis sederhana.',
      'Ikuti proyek riset sekolah atau kompetisi sains untuk melatih pemecahan masalah nyata.',
      'Luangkan waktu melatih keterampilan presentasi agar ide analisismu mudah dipahami orang lain.',
    ],
    accentColor: '#4F46E5',
  },
  A: {
    code: 'A',
    name: 'Artistic',
    indonesianLabel: 'Seni & Kreativitas',
    shortDesc: 'Menyukai ekspresi diri, estetika, desain visual, musik, penulisan kreatif, dan ide orisinal.',
    characteristics: [
      'Kaya imajinasi dan senang mencari cara baru yang unik dalam menyelesaikan tugas.',
      'Peka terhadap warna, komposisi visual, alunan musik, maupun gaya bahasa.',
      'Merasa bersemangat saat diberi kebebasan berkreasi tanpa aturan yang terlalu kaku.',
    ],
    activities: [
      'Ekstrakurikuler seni rupa, desain grafis, fotografi, atau teater',
      'Paduan suara, band sekolah, tari tradisional/modern, atau mading kreatif',
      'Menulis cerpen, komik digital, atau membuat video edukatif',
    ],
    educationRecommendations: [
      'SMA Peminatan Bahasa & Budaya, Seni, atau Humaniora',
      'SMK Desain Komunikasi Visual (DKV), Animasi, Multimedia, atau Tata Busana',
      'Kuliah: Desain Komunikasi Visual, Arsitektur, Perfilman, Sastra, Seni Musik',
    ],
    careerRecommendations: [
      'Desainer UI/UX & Ilustrator Digital',
      'Kreator Konten / Sutradara / Animator',
      'Penulis Kreatif / Jurnalis Budaya',
      'Arsitek Interior',
    ],
    developmentTips: [
      'Bangun portofolio karya sejak SMP/SMA melalui buku sketsa atau folder karya digital.',
      'Pelajari dasar perangkat lunak desain atau penyuntingan multimedia secara bertahap.',
      'Latih manajemen waktu agar proyek kreatif selalu selesai tepat tenggat.',
    ],
    accentColor: '#7C3AED',
  },
  S: {
    code: 'S',
    name: 'Social',
    indonesianLabel: 'Sosial & Membantu',
    shortDesc: 'Senang berinteraksi, mendengarkan orang lain, mengajar, bekerja sama, dan memberi dampak sosial.',
    characteristics: [
      'Hangat, empatik, dan mudah memahami perasaan teman atau orang di sekitar.',
      'Merasa puas ketika dapat menjelaskan pelajaran atau membantu teman yang kesulitan.',
      'Menyukai kerja kelompok, kegiatan bakti sosial, dan komunikasi yang membangun.',
    ],
    activities: [
      'Palang Merah Remaja (PMR), Duta Kesehatan, atau Relawan Sekolah',
      'Mentor sebaya (tutor belajar teman sekelas) atau OSIS bidang sosial',
      'Kegiatan keagamaan, pengabdian masyarakat, atau klub debat empatik',
    ],
    educationRecommendations: [
      'SMA Peminatan IPS (Sosiologi, Psikologi, Antropologi) atau MIPA (untuk bidang kesehatan)',
      'SMK Keperawatan, Pekerjaan Sosial, atau Layanan Perhotelan',
      'Kuliah: Psikologi, Bimbingan dan Konseling, Pendidikan Guru, Keperawatan, Ilmu Komunikasi',
    ],
    careerRecommendations: [
      'Psikolog / Konselor Pendidikan',
      'Guru / Dosen / Pelatih Pengembangan Diri',
      'Tenaga Kesehatan (Perawat, Dokter, Ahli Gizi)',
      'Spesialis Sumber Daya Manusia (HRD) / Pekerja Sosial',
    ],
    developmentTips: [
      'Latih keterampilan mendengar aktif dan komunikasi asertif dalam diskusi kelas.',
      'Ikuti kegiatan sukarelawan atau mentoring teman sebaya di sekolah.',
      'Pelajari cara menjaga batasan energi diri agar tetap sehat saat membantu orang lain.',
    ],
    accentColor: '#0284C7',
  },
  E: {
    code: 'E',
    name: 'Enterprising',
    indonesianLabel: 'Kepemimpinan & Bisnis',
    shortDesc: 'Tertarik memimpin organisasi, meyakinkan orang lain, berwirausaha, dan mengambil inisiatif.',
    characteristics: [
      'Percaya diri berbicara di depan umum dan mampu memotivasi anggota kelompok.',
      'Suka merancang rencana kegiatan, melihat peluang usaha, dan mengambil keputusan.',
      'Berorientasi pada target, tantangan baru, dan pencapaian bersama tim.',
    ],
    activities: [
      'Pengurus OSIS, MPK, atau ketua panitia pentas seni dan lomba sekolah',
      'Klub kewirausahaan siswa (bazar sekolah) dan klub debat/public speaking',
      'Menjadi MC acara sekolah atau koordinator proyek kelas',
    ],
    educationRecommendations: [
      'SMA Peminatan IPS (Ekonomi, Sosiologi) atau Bahasa',
      'SMK Pemasaran, Bisnis Daring, atau Manajemen Perkantoran',
      'Kuliah: Manajemen Bisnis, Ilmu Hukum, Hubungan Internasional, Ilmu Komunikasi, Kewirausahaan',
    ],
    careerRecommendations: [
      'Pengusaha / Pendiri Rintisan (Startup Founder)',
      'Manajer Produk / Spesialis Pemasaran Digital',
      'Pengacara / Diplomat / Juru Bicara Publik',
      'Koordinator Acara (Event Director)',
    ],
    developmentTips: [
      'Ambil peran koordinator atau ketua kelompok kecil dalam tugas proyek sekolah.',
      'Asah kemampuan bernegosiasi, berbicara di depan umum, dan mendengar masukan tim.',
      'Belajar dasar literasi keuangan sederhana melalui proyek bazar atau koperasi siswa.',
    ],
    accentColor: '#6D28D9',
  },
  C: {
    code: 'C',
    name: 'Conventional',
    indonesianLabel: 'Administrasi & Keteraturan',
    shortDesc: 'Menyukai kerapian, pengelolaan jadwal, pencatatan akurat, aturan yang jelas, dan sistem terstruktur.',
    characteristics: [
      'Teliti, rapi, dan dapat diandalkan dalam mengelola dokumen, jadwal, atau catatan keuangan.',
      'Nyaman bekerja dengan panduan yang jelas, langkah terurut, dan target yang terukur.',
      'Cepat mendeteksi kesalahan ketik, ketidaksesuaian angka, atau jadwal yang bentrok.',
    ],
    activities: [
      'Sekretaris atau bendahara kelas / OSIS',
      'Pengelola perpustakaan sekolah, koperasi siswa, atau arsip dokumentasi',
      'Menggunakan spreadsheet/tabel untuk merapikan jadwal belajar atau anggaran acara',
    ],
    educationRecommendations: [
      'SMA Peminatan Ekonomi / Matematika / Informatika',
      'SMK Akuntansi dan Keuangan Lembaga, atau Otomatisasi Tata Kelola Perkantoran',
      'Kuliah: Akuntansi, Administrasi Bisnis, Sistem Informasi, Manajemen Perpajakan, Ilmu Perpustakaan',
    ],
    careerRecommendations: [
      'Akuntan / Auditor Keuangan',
      'Analis Operasional & Sistem Informasi',
      'Administrator Proyek / Sekretaris Eksekutif',
      'Pengelola Arsip Digital & Kepatuhan Data',
    ],
    developmentTips: [
      'Latih penggunaan aplikasi pengolah angka (spreadsheet) dan perencana jadwal digital.',
      'Berperan sebagai pencatat rapat atau pengelola anggaran kegiatan kelas.',
      'Kombinasikan ketelitianmu dengan keterbukaan terhadap ide kreatif baru dari tim.',
    ],
    accentColor: '#1D4ED8',
  },
};

/**
 * 18 Pertanyaan Eksplorasi Minat RIASEC untuk siswa SMP & SMA.
 * Keseimbangan Matematis:
 * Setiap kategori (R, I, A, S, E, C) muncul sebagai bobot utama (+3) tepat pada 12 opsi
 * di antara 18 × 4 = 72 opsi, dan tidak pernah muncul dua kali sebagai bobot utama dalam satu pertanyaan.
 * Skor maksimum teoretis tiap kategori adalah 36 (12 × 3).
 */
export const RIASEC_QUESTIONS: RiasecQuestion[] = [
  {
    id: 1,
    context: 'Minat Ekstrakurikuler & Klub',
    prompt: 'Jika sekolah membuka pendaftaran ekstrakurikuler baru, klub mana yang paling ingin kamu ikuti?',
    options: [
      { id: '1a', label: 'Klub Robotika, Bengkel Kreatif, atau Pencinta Alam & Olahraga', weights: { R: 3 } },
      { id: '1b', label: 'Kelompok Ilmiah Remaja (KIR), Klub Sains, atau Klub Coding', weights: { I: 3 } },
      { id: '1c', label: 'Klub Desain Grafis, Teater, Musik, atau Fotografi', weights: { A: 3 } },
      { id: '1d', label: 'Palang Merah Remaja (PMR), Duta Kesehatan, atau Relawan Sebaya', weights: { S: 3 } },
    ],
  },
  {
    id: 2,
    context: 'Minat Aktivitas Mata Pelajaran',
    prompt: 'Aktivitas belajar di pelajaran sekolah mana yang paling kamu tunggu-tunggu?',
    options: [
      { id: '2a', label: 'Presentasi ide bisnis di kelas IPS/Prakarya atau latihan debat', weights: { E: 3 } },
      { id: '2b', label: 'Mengolah tabel data, pembukuan kas, atau latihan soal terstruktur', weights: { C: 3 } },
      { id: '2c', label: 'Praktik langsung merakit alat di pelajaran Prakarya, Fisika, atau PJOK', weights: { R: 3 } },
      { id: '2d', label: 'Membuat puisi, komik, poster digital, atau karya di kelas Seni & Bahasa', weights: { A: 3 } },
    ],
  },
  {
    id: 3,
    context: 'Minat Proyek Digital & Aplikasi',
    prompt: 'Jika tim kelasmu membuat proyek aplikasi atau website sekolah, peran mana yang paling cocok dengan minatmu?',
    options: [
      { id: '3a', label: 'Mencari tahu logika pemrograman, rumus fitur, dan memperbaiki bug kode', weights: { I: 3 } },
      { id: '3b', label: 'Mewawancarai teman-teman agar aplikasi benar-benar membantu kebutuhan siswa', weights: { S: 3 } },
      { id: '3c', label: 'Mempromosikan aplikasi ke kelas lain dan mengajak sponsor mendukung proyek', weights: { E: 3 } },
      { id: '3d', label: 'Menyusun jadwal pengerjaan, daftar tugas tim, dan merapikan file dokumentasi', weights: { C: 3 } },
    ],
  },
  {
    id: 4,
    context: 'Hobi di Rumah Saat Libur',
    prompt: 'Saat libur sekolah dan bebas dari tugas, hobi apa yang paling sering membuatmu lupa waktu?',
    options: [
      { id: '4a', label: 'Merakit model fisik, menyetel sepeda, berkebun, atau berolahraga di luar', weights: { R: 3 } },
      { id: '4b', label: 'Menonton video eksperimen sains, dokumenter teknologi, atau bermain catur', weights: { I: 3 } },
      { id: '4c', label: 'Menggambar karakter, mengedit video estetik, atau mengaransemen musik', weights: { A: 3 } },
      { id: '4d', label: 'Mengajari adik/teman belajar atau ikut kegiatan bakti sosial lingkungan', weights: { S: 3 } },
    ],
  },
  {
    id: 5,
    context: 'Minat Kepanitiaan Pentas Seni',
    prompt: 'Jika kamu menjadi panitia Pentas Seni atau acara sekolah, posisi mana yang paling kamu minati?',
    options: [
      { id: '5a', label: 'Ketua panitia yang mengoordinasi tim, bernegosiasi, dan memotivasi anggota', weights: { E: 3 } },
      { id: '5b', label: 'Bendahara atau sekretaris yang mencatat rincian anggaran dan jadwal acara', weights: { C: 3 } },
      { id: '5c', label: 'Tim perlengkapan yang memasang sound system, panggung, dan instalasi teknis', weights: { R: 3 } },
      { id: '5d', label: 'Tim kreatif yang merancang konsep dekorasi, desain tiket, dan visual panggung', weights: { A: 3 } },
    ],
  },
  {
    id: 6,
    context: 'Minat Topik Bacaan & Tontonan',
    prompt: 'Topik video, podcast, atau buku apa yang paling sering menarik minatmu?',
    options: [
      { id: '6a', label: 'Penemuan ilmiah terbaru, eksperimen lab, atau cara kerja mesin dan komputer', weights: { I: 3 } },
      { id: '6b', label: 'Psikologi remaja, cara membangun pertemanan sehat, dan kisah inspiratif sosial', weights: { S: 3 } },
      { id: '6c', label: 'Kisah pelajar merintis usaha, strategi bisnis, dan teknik public speaking', weights: { E: 3 } },
      { id: '6d', label: 'Tips membuat catatan belajar efektif, mengatur jadwal harian, dan menabung', weights: { C: 3 } },
    ],
  },
  {
    id: 7,
    context: 'Minat Lomba Pelajar',
    prompt: 'Jika guru memintamu memilih satu cabang lomba antarsekolah, mana yang paling sesuai minatmu?',
    options: [
      { id: '7a', label: 'Lomba ketangkasan Pramuka, perakitan robot, atau turnamen olahraga', weights: { R: 3 } },
      { id: '7b', label: 'Olimpiade Sains (OSN), karya tulis ilmiah, atau kompetisi pemrograman', weights: { I: 3 } },
      { id: '7c', label: 'Lomba desain poster digital, cipta lagu, fotografi, atau seni peran', weights: { A: 3 } },
      { id: '7d', label: 'Lomba duta anti-perundungan, pidato kemanusiaan, atau pertolongan pertama PMR', weights: { S: 3 } },
    ],
  },
  {
    id: 8,
    context: 'Minat Peran di Tugas Kelompok',
    prompt: 'Saat mengerjakan proyek kelompok di kelas, bagian mana yang paling kamu nikmati?',
    options: [
      { id: '8a', label: 'Membagi tugas teman sekelompok dan meyakinkan guru saat sesi tanya jawab', weights: { E: 3 } },
      { id: '8b', label: 'Mengecek kerapian format laporan, daftar pustaka, dan kesesuaian aturan tugas', weights: { C: 3 } },
      { id: '8c', label: 'Membuat alat peraga fisik atau prototipe benda nyata untuk dipraktikkan', weights: { R: 3 } },
      { id: '8d', label: 'Mendesain infografis dan tampilan slide agar menarik perhatian teman sekelas', weights: { A: 3 } },
    ],
  },
  {
    id: 9,
    context: 'Minat Membuat Konten Edukasi',
    prompt: 'Jika kamu membuat akun media sosial khusus karya pelajar, konten apa yang ingin kamu bagikan?',
    options: [
      { id: '9a', label: 'Fakta unik sains, ulasan gadget/teknologi, atau tutorial pemecahan soal logika', weights: { I: 3 } },
      { id: '9b', label: 'Tips belajar bareng, dukungan kesehatan mental remaja, dan aksi sosial', weights: { S: 3 } },
      { id: '9c', label: 'Jualan merchandise/makanan buatan sendiri dan membuat konten promosinya', weights: { E: 3 } },
      { id: '9d', label: 'Konten study planner harian, catatan pelajaran rapi, dan tips atur uang jajan', weights: { C: 3 } },
    ],
  },
  {
    id: 10,
    context: 'Minat Interaksi dengan Teman',
    prompt: 'Dalam pergaulan sehari-hari di sekolah, kegiatan bersama teman seperti apa yang paling kamu sukai?',
    options: [
      { id: '10a', label: 'Menjadi pendengar yang baik dan membantu teman mencari jalan keluar masalahnya', weights: { S: 3 } },
      { id: '10b', label: 'Mengajak teman membuat film pendek, menghias mading, atau latihan musik', weights: { A: 3 } },
      { id: '10c', label: 'Membantu teman menyusun jadwal belajar bersama dan mengingatkan tenggat tugas', weights: { C: 3 } },
      { id: '10d', label: 'Mengajak teman bermain olahraga, bersepeda, atau membuat kerajinan tangan', weights: { R: 3 } },
    ],
  },
  {
    id: 11,
    context: 'Minat Jurusan & Peminatan',
    prompt: 'Jika memilih kelas peminatan atau jurusan ke jenjang berikutnya, bidang mana yang paling menarik hatimu?',
    options: [
      { id: '11a', label: 'Peminatan IPA/Informatika untuk meneliti fenomena alam atau membuat software', weights: { I: 3 } },
      { id: '11b', label: 'Peminatan IPS/Bisnis untuk mempelajari ekonomi, hukum, dan kepemimpinan', weights: { E: 3 } },
      { id: '11c', label: 'Peminatan Seni, Bahasa, atau DKV untuk berkarya di bidang desain dan media', weights: { A: 3 } },
      { id: '11d', label: 'Peminatan Teknik, Otomotif, atau Keolahragaan untuk menguasai praktik lapangan', weights: { R: 3 } },
    ],
  },
  {
    id: 12,
    context: 'Minat Bazar Kewirausahaan Siswa',
    prompt: 'Saat kelasmu membuka stan makanan atau kerajinan di bazar sekolah, tugas mana yang paling kamu sukai?',
    options: [
      { id: '12a', label: 'Menghitung modal awal, mencatat harga bahan, dan menyusun laporan laba rugi', weights: { C: 3 } },
      { id: '12b', label: 'Menawarkan produk dengan menarik dan mengatur strategi agar stan ramai pembeli', weights: { E: 3 } },
      { id: '12c', label: 'Menyiapkan peralatan stan, menata meja display, dan membuat kemasan yang kokoh', weights: { R: 3 } },
      { id: '12d', label: 'Menyambut pembeli dengan ramah dan melayani permintaan mereka dengan sabar', weights: { S: 3 } },
    ],
  },
  {
    id: 13,
    context: 'Gaya Belajar Favorit',
    prompt: 'Saat harus memahami materi ujian yang cukup sulit, cara belajar mana yang paling kamu nikmati?',
    options: [
      { id: '13a', label: 'Mencoba membuktikan rumus atau teori lewat eksperimen dan analisis sebab-akibat', weights: { I: 3 } },
      { id: '13b', label: 'Mengubah materi menjadi sketsa visual, mind map berwarna, atau cerita kreatif', weights: { A: 3 } },
      { id: '13c', label: 'Merangkum pelajaran ke dalam tabel poin-poin yang terurut dan sistematis', weights: { C: 3 } },
      { id: '13d', label: 'Belajar kelompok sambil saling menjelaskan materi dan berdiskusi bersama teman', weights: { S: 3 } },
    ],
  },
  {
    id: 14,
    context: 'Ketertarikan Aktivitas Harian',
    prompt: 'Aktivitas rutin di sekolah mana yang paling terasa alami dan cocok dengan kepribadianmu?',
    options: [
      { id: '14a', label: 'Memperbaiki benda kelas yang rusak, merakit alat peraga, atau praktik lapangan', weights: { R: 3 } },
      { id: '14b', label: 'Memecahkan soal logika tersulit yang belum bisa diselesaikan teman lain', weights: { I: 3 } },
      { id: '14c', label: 'Menggerakkan teman sekelas agar kompak mengikuti kegiatan OSIS atau lomba', weights: { E: 3 } },
      { id: '14d', label: 'Menjaga catatan absensi, jadwal piket, dan arsip kelas selalu rapi dan lengkap', weights: { C: 3 } },
    ],
  },
  {
    id: 15,
    context: 'Minat Proyek Karya Mandiri',
    prompt: 'Jika diberi waktu 1 minggu penuh untuk mengerjakan proyek impianmu sendiri, apa yang akan kamu buat?',
    options: [
      { id: '15a', label: 'Komik digital, animasi pendek, lukisan, atau lagu karya sendiri', weights: { A: 3 } },
      { id: '15b', label: 'Alat penyiram tanaman otomatis atau miniatur rakitan dari barang elektronik', weights: { R: 3 } },
      { id: '15c', label: 'Penelitian mini tentang kebiasaan belajar siswa atau uji kualitas air sekolah', weights: { I: 3 } },
      { id: '15d', label: 'Program belajar sebaya gratis atau kampanye kepedulian sosial di sekolah', weights: { S: 3 } },
    ],
  },
  {
    id: 16,
    context: 'Pencapaian yang Membanggakan',
    prompt: 'Prestasi sekolah seperti apa yang paling membuatmu merasa bangga pada dirimu sendiri?',
    options: [
      { id: '16a', label: 'Berhasil memimpin tim atau kepanitiaan hingga acara sukses dan meriah', weights: { E: 3 } },
      { id: '16b', label: 'Berhasil mengelola kas kelas atau arsip kegiatan tanpa satu pun kesalahan hitung', weights: { C: 3 } },
      { id: '16c', label: 'Berhasil menuntaskan riset ilmiah atau membuat program komputer berjalan mulus', weights: { I: 3 } },
      { id: '16d', label: 'Berhasil mendampingi teman yang kesulitan belajar hingga nilainya meningkat', weights: { S: 3 } },
    ],
  },
  {
    id: 17,
    context: 'Minat Kunjungan Studi',
    prompt: 'Jika sekolah mengadakan kunjungan belajar (field trip), destinasi mana yang paling kamu pilih?',
    options: [
      { id: '17a', label: 'Bengkel rekayasa teknologi, pabrik otomotif, atau pusat konservasi alam', weights: { R: 3 } },
      { id: '17b', label: 'Studio animasi, galeri seni modern, atau tempat produksi film dan musik', weights: { A: 3 } },
      { id: '17c', label: 'Inkubator startup anak muda, gedung hukum, atau stasiun penyiaran media', weights: { E: 3 } },
      { id: '17d', label: 'Pusat konseling remaja, rumah sakit pendidikan, atau sekolah inklusif', weights: { S: 3 } },
    ],
  },
  {
    id: 18,
    context: 'Cita-cita Setelah Lulus',
    prompt: 'Bayangkan dirimu 8 tahun lagi setelah lulus sekolah, aktivitas utama mana yang paling ingin kamu jalani?',
    options: [
      { id: '18a', label: 'Meneliti sains, menganalisis data, atau menciptakan teknologi baru yang bermanfaat', weights: { I: 3 } },
      { id: '18b', label: 'Berkarya sebagai desainer, ilustrator, penulis, atau kreator konten profesional', weights: { A: 3 } },
      { id: '18c', label: 'Membangun usaha sendiri atau memimpin tim untuk mewujudkan target besar', weights: { E: 3 } },
      { id: '18d', label: 'Mengelola sistem keuangan, akuntansi, atau administrasi data yang akurat', weights: { C: 3 } },
    ],
  },
];

const CATEGORY_ORDER: RiasecCode[] = ['R', 'I', 'A', 'S', 'E', 'C'];
export const MAX_RAW_SCORE_PER_CATEGORY = 36;

export function calculateRiasecResult(answers: Record<number, string>): RiasecCalculationResult {
  if (Object.keys(answers).length < RIASEC_QUESTIONS.length) {
    throw new Error('Semua 18 pertanyaan eksplorasi minat harus dijawab terlebih dahulu.');
  }

  const rawScores: Record<RiasecCode, number> = {
    R: 0,
    I: 0,
    A: 0,
    S: 0,
    E: 0,
    C: 0,
  };

  for (const question of RIASEC_QUESTIONS) {
    const selectedOptionId = answers[question.id];
    const matchedOption = question.options.find((opt) => opt.id === selectedOptionId);
    if (!matchedOption) {
      throw new Error(`Jawaban untuk pertanyaan nomor ${question.id} belum valid.`);
    }
    for (const code of CATEGORY_ORDER) {
      const weight = matchedOption.weights[code];
      if (typeof weight === 'number') {
        rawScores[code] += weight;
      }
    }
  }

  const scores: Record<RiasecCode, number> = {
    R: Math.round((rawScores.R / MAX_RAW_SCORE_PER_CATEGORY) * 100),
    I: Math.round((rawScores.I / MAX_RAW_SCORE_PER_CATEGORY) * 100),
    A: Math.round((rawScores.A / MAX_RAW_SCORE_PER_CATEGORY) * 100),
    S: Math.round((rawScores.S / MAX_RAW_SCORE_PER_CATEGORY) * 100),
    E: Math.round((rawScores.E / MAX_RAW_SCORE_PER_CATEGORY) * 100),
    C: Math.round((rawScores.C / MAX_RAW_SCORE_PER_CATEGORY) * 100),
  };

  const ranked = [...CATEGORY_ORDER]
    .sort((a, b) => {
      if (rawScores[b] !== rawScores[a]) {
        return rawScores[b] - rawScores[a];
      }
      return CATEGORY_ORDER.indexOf(a) - CATEGORY_ORDER.indexOf(b);
    })
    .map((code) => ({
      code,
      score: scores[code],
      rawScore: rawScores[code],
      profile: RIASEC_PROFILES[code],
    }));

  const dominantCategory = ranked[0].profile;
  const secondaryCategory = ranked[1].profile;
  const dominantCode = `${ranked[0].code}${ranked[1].code}${ranked[2].code}`;

  return {
    rawScores,
    scores,
    ranked,
    dominantCategory,
    secondaryCategory,
    dominantCode,
    disclaimer: RIASEC_DISCLAIMER,
  };
}
