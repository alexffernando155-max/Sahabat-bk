package com.sahabatbk.app.domain

enum class RiasecCode {
    R, I, A, S, E, C
}

data class RiasecOption(
    val id: String,
    val label: String,
    val primaryCode: RiasecCode,
    val weight: Int = 3
)

data class RiasecQuestion(
    val id: Int,
    val context: String,
    val prompt: String,
    val options: List<RiasecOption>
)

data class RiasecCategoryProfile(
    val code: RiasecCode,
    val name: String,
    val indonesianLabel: String,
    val shortDesc: String,
    val characteristics: List<String>,
    val activities: List<String>,
    val educationRecommendations: List<String>,
    val careerRecommendations: List<String>,
    val developmentTips: List<String>
)

data class RiasecRankedItem(
    val code: RiasecCode,
    val scorePercent: Int,
    val rawScore: Int,
    val profile: RiasecCategoryProfile
)

data class RiasecCalculationResult(
    val rawScores: Map<RiasecCode, Int>,
    val scoresPercent: Map<RiasecCode, Int>,
    val ranked: List<RiasecRankedItem>,
    val dominantCategory: RiasecCategoryProfile,
    val secondaryCategory: RiasecCategoryProfile,
    val dominantCode: String,
    val disclaimer: String = DISCLAIMER
)

object RiasecEngine {
    const val MAX_RAW_SCORE_PER_CATEGORY = 36
    const val DISCLAIMER =
        "Hasil tes eksplorasi minat ini merupakan alat bantu pengenalan diri awal, bukan penentu mutlak jurusan atau masa depan siswa. Diskusikan hasil ini bersama Guru BK dan orang tua."

    val profiles: Map<RiasecCode, RiasecCategoryProfile> = mapOf(
        RiasecCode.R to RiasecCategoryProfile(
            code = RiasecCode.R,
            name = "Realistic",
            indonesianLabel = "Praktis & Teknis",
            shortDesc = "Menyukai kegiatan praktik langsung, mengoperasikan alat, teknologi, alam, dan olahraga.",
            characteristics = listOf(
                "Belajar paling cepat melalui praktik langsung daripada sekadar teori.",
                "Terampil merakit, memperbaiki, atau mengoperasikan perangkat dan peralatan.",
                "Menyukai aktivitas fisik, kegiatan luar ruangan, dan hasil kerja yang nyata."
            ),
            activities = listOf(
                "Ekstrakurikuler robotika, elektronika, atau otomotif sekolah",
                "Pramuka, pencinta alam, atau kegiatan olahraga tim",
                "Membuat proyek kerajinan, desain 3D, atau merakit komputer"
            ),
            educationRecommendations = listOf(
                "SMA Peminatan MIPA / Fisika & Informatika Terapan",
                "SMK Teknik Mesin, Elektronika, Jaringan Komputer, atau Agribisnis",
                "Kuliah: Teknik Mesin, Teknik Elektro, Teknik Sipil, Ilmu Keolahragaan"
            ),
            careerRecommendations = listOf(
                "Insinyur Robotik & Otomasi",
                "Teknisi Jaringan & Infrastruktur IT",
                "Arsitek Lansekap / Konservasi Alam",
                "Fisioterapis Olahraga / Instruktur Teknis"
            ),
            developmentTips = listOf(
                "Ikuti lomba karya ilmiah terapan atau proyek perakitan sederhana.",
                "Latih ketelitian membaca gambar teknis dan keselamatan kerja.",
                "Gabungkan keterampilan praktik dengan kemampuan komunikasi tim."
            )
        ),
        RiasecCode.I to RiasecCategoryProfile(
            code = RiasecCode.I,
            name = "Investigative",
            indonesianLabel = "Riset & Analisis",
            shortDesc = "Tertarik meneliti, mengamati pola, memecahkan teka-teki logika, dan memahami cara kerja sesuatu.",
            characteristics = listOf(
                "Memiliki rasa ingin tahu tinggi dan senang bertanya mengapa dan bagaimana.",
                "Menyukai tantangan logika, eksperimen ilmiah, serta analisis data.",
                "Berpikir kritis, objektif, dan tekun saat memecahkan masalah rumit."
            ),
            activities = listOf(
                "Kelompok Ilmiah Remaja (KIR) dan Olimpiade Sains Nasional (OSN)",
                "Klub pemrograman (coding), catur, atau eksperimen laboratorium",
                "Membaca buku sains populer dan melakukan riset mini"
            ),
            educationRecommendations = listOf(
                "SMA Peminatan MIPA (Matematika, Biologi, Kimia, Fisika) atau Informatika",
                "SMK Rekayasa Perangkat Lunak (RPL) atau Analisis Kimia",
                "Kuliah: Ilmu Komputer, Kedokteran, Farmasi, Statistika, Bioteknologi"
            ),
            careerRecommendations = listOf(
                "Peneliti Sains / Analis Data",
                "Pengembang Perangkat Lunak (Software Engineer)",
                "Dokter / Apoteker / Ahli Bioteknologi",
                "Analis Keamanan Siber"
            ),
            developmentTips = listOf(
                "Biasakan mencatat hasil pengamatan dan berlatih menyusun hipotesis.",
                "Ikuti proyek riset sekolah atau kompetisi sains.",
                "Latih keterampilan presentasi agar ide analisismu mudah dipahami."
            )
        ),
        RiasecCode.A to RiasecCategoryProfile(
            code = RiasecCode.A,
            name = "Artistic",
            indonesianLabel = "Seni & Kreativitas",
            shortDesc = "Menyukai ekspresi diri, estetika, desain visual, musik, penulisan kreatif, dan ide orisinal.",
            characteristics = listOf(
                "Kaya imajinasi dan senang mencari cara baru yang unik.",
                "Peka terhadap warna, komposisi visual, musik, maupun gaya bahasa.",
                "Bersemangat saat diberi kebebasan berkreasi."
            ),
            activities = listOf(
                "Ekstrakurikuler seni rupa, desain grafis, fotografi, atau teater",
                "Paduan suara, band sekolah, tari, atau mading kreatif",
                "Menulis cerpen, komik digital, atau video edukatif"
            ),
            educationRecommendations = listOf(
                "SMA Peminatan Bahasa & Budaya, Seni, atau Humaniora",
                "SMK Desain Komunikasi Visual (DKV), Animasi, Multimedia",
                "Kuliah: Desain Komunikasi Visual, Arsitektur, Perfilman, Sastra"
            ),
            careerRecommendations = listOf(
                "Desainer UI/UX & Ilustrator Digital",
                "Kreator Konten / Sutradara / Animator",
                "Penulis Kreatif / Jurnalis Budaya",
                "Arsitek Interior"
            ),
            developmentTips = listOf(
                "Bangun portofolio karya sejak SMP/SMA melalui sketsa atau folder digital.",
                "Pelajari dasar perangkat lunak desain atau multimedia bertahap.",
                "Latih manajemen waktu agar proyek kreatif selesai tepat waktu."
            )
        ),
        RiasecCode.S to RiasecCategoryProfile(
            code = RiasecCode.S,
            name = "Social",
            indonesianLabel = "Sosial & Membantu",
            shortDesc = "Senang berinteraksi, mendengarkan orang lain, mengajar, bekerja sama, dan memberi dampak sosial.",
            characteristics = listOf(
                "Hangat, empatik, dan mudah memahami perasaan orang sekitar.",
                "Merasa puas ketika dapat menjelaskan pelajaran atau membantu teman.",
                "Menyukai kerja kelompok dan kegiatan bakti sosial."
            ),
            activities = listOf(
                "Palang Merah Remaja (PMR), Duta Kesehatan, atau Relawan Sekolah",
                "Mentor sebaya (tutor belajar teman sekelas) atau OSIS bidang sosial",
                "Kegiatan pengabdian masyarakat atau klub diskusi empatik"
            ),
            educationRecommendations = listOf(
                "SMA Peminatan IPS (Sosiologi, Antropologi) atau MIPA Kesehatan",
                "SMK Keperawatan, Pekerjaan Sosial, atau Layanan Perhotelan",
                "Kuliah: Psikologi, Bimbingan dan Konseling, Pendidikan Guru, Keperawatan"
            ),
            careerRecommendations = listOf(
                "Psikolog / Konselor Pendidikan",
                "Guru / Dosen / Pelatih Pengembangan Diri",
                "Tenaga Kesehatan (Perawat, Dokter, Ahli Gizi)",
                "Spesialis Sumber Daya Manusia / Pekerja Sosial"
            ),
            developmentTips = listOf(
                "Latih keterampilan mendengar aktif dan komunikasi asertif.",
                "Ikuti kegiatan sukarelawan atau mentoring teman sebaya.",
                "Pelajari cara menjaga batasan energi diri saat membantu orang lain."
            )
        ),
        RiasecCode.E to RiasecCategoryProfile(
            code = RiasecCode.E,
            name = "Enterprising",
            indonesianLabel = "Kepemimpinan & Bisnis",
            shortDesc = "Tertarik memimpin organisasi, meyakinkan orang lain, berwirausaha, dan mengambil inisiatif.",
            characteristics = listOf(
                "Percaya diri berbicara di depan umum dan mampu memotivasi tim.",
                "Suka merancang rencana kegiatan dan melihat peluang usaha.",
                "Berorientasi pada target dan pencapaian bersama."
            ),
            activities = listOf(
                "Pengurus OSIS, MPK, atau ketua panitia pentas seni",
                "Klub kewirausahaan siswa (bazar) dan debat/public speaking",
                "Menjadi MC acara sekolah atau koordinator proyek kelas"
            ),
            educationRecommendations = listOf(
                "SMA Peminatan IPS (Ekonomi, Sosiologi) atau Bahasa",
                "SMK Pemasaran, Bisnis Daring, atau Manajemen Perkantoran",
                "Kuliah: Manajemen Bisnis, Ilmu Hukum, Hubungan Internasional, Ilmu Komunikasi"
            ),
            careerRecommendations = listOf(
                "Pengusaha / Pendiri Rintisan",
                "Manajer Produk / Spesialis Pemasaran Digital",
                "Pengacara / Diplomat / Juru Bicara Publik",
                "Koordinator Acara (Event Director)"
            ),
            developmentTips = listOf(
                "Ambil peran koordinator kelompok dalam proyek sekolah.",
                "Asah kemampuan bernegosiasi dan mendengar masukan anggota tim.",
                "Pelajari literasi keuangan sederhana melalui koperasi atau bazar."
            )
        ),
        RiasecCode.C to RiasecCategoryProfile(
            code = RiasecCode.C,
            name = "Conventional",
            indonesianLabel = "Administrasi & Keteraturan",
            shortDesc = "Menyukai kerapian, pengelolaan jadwal, pencatatan akurat, aturan yang jelas, dan sistem terstruktur.",
            characteristics = listOf(
                "Teliti, rapi, dan dapat diandalkan mengelola dokumen atau keuangan.",
                "Nyaman bekerja dengan panduan jelas dan langkah terurut.",
                "Cepat mendeteksi ketidaksesuaian angka atau jadwal yang bentrok."
            ),
            activities = listOf(
                "Sekretaris atau bendahara kelas / OSIS",
                "Pengelola perpustakaan sekolah, koperasi siswa, atau arsip",
                "Mengatur jadwal belajar atau anggaran kegiatan dengan tabel"
            ),
            educationRecommendations = listOf(
                "SMA Peminatan Ekonomi / Matematika / Informatika",
                "SMK Akuntansi dan Keuangan Lembaga atau Perkantoran",
                "Kuliah: Akuntansi, Administrasi Bisnis, Sistem Informasi, Perpajakan"
            ),
            careerRecommendations = listOf(
                "Akuntan / Auditor Keuangan",
                "Analis Operasional & Sistem Informasi",
                "Administrator Proyek / Sekretaris Eksekutif",
                "Pengelola Arsip Digital & Kepatuhan Data"
            ),
            developmentTips = listOf(
                "Latih penggunaan aplikasi pengolah angka (spreadsheet) dan perencana jadwal.",
                "Berperan sebagai pencatat rapat atau pengelola anggaran kelas.",
                "Kombinasikan ketelitian dengan keterbukaan pada ide baru dari tim."
            )
        )
    )

    val questions: List<RiasecQuestion> = listOf(
        RiasecQuestion(1, "Minat Ekstrakurikuler & Klub", "Jika sekolah membuka pendaftaran ekstrakurikuler baru, klub mana yang paling ingin kamu ikuti?", listOf(
            RiasecOption("1a", "Klub Robotika, Bengkel Kreatif, atau Pencinta Alam & Olahraga", RiasecCode.R),
            RiasecOption("1b", "Kelompok Ilmiah Remaja (KIR), Klub Sains, atau Klub Coding", RiasecCode.I),
            RiasecOption("1c", "Klub Desain Grafis, Teater, Musik, atau Fotografi", RiasecCode.A),
            RiasecOption("1d", "Palang Merah Remaja (PMR), Duta Kesehatan, atau Relawan Sebaya", RiasecCode.S)
        )),
        RiasecQuestion(2, "Minat Aktivitas Mata Pelajaran", "Aktivitas belajar di pelajaran sekolah mana yang paling kamu tunggu-tunggu?", listOf(
            RiasecOption("2a", "Presentasi ide bisnis di kelas IPS/Prakarya atau latihan debat", RiasecCode.E),
            RiasecOption("2b", "Mengolah tabel data, pembukuan kas, atau latihan soal terstruktur", RiasecCode.C),
            RiasecOption("2c", "Praktik langsung merakit alat di pelajaran Prakarya, Fisika, atau PJOK", RiasecCode.R),
            RiasecOption("2d", "Membuat puisi, komik, poster digital, atau karya di kelas Seni & Bahasa", RiasecCode.A)
        )),
        RiasecQuestion(3, "Minat Proyek Digital & Aplikasi", "Jika tim kelasmu membuat proyek aplikasi atau website sekolah, peran mana yang paling cocok dengan minatmu?", listOf(
            RiasecOption("3a", "Mencari tahu logika pemrograman, rumus fitur, dan memperbaiki bug kode", RiasecCode.I),
            RiasecOption("3b", "Mewawancarai teman-teman agar aplikasi benar-benar membantu kebutuhan siswa", RiasecCode.S),
            RiasecOption("3c", "Mempromosikan aplikasi ke kelas lain dan mengajak sponsor mendukung proyek", RiasecCode.E),
            RiasecOption("3d", "Menyusun jadwal pengerjaan, daftar tugas tim, dan merapikan file dokumentasi", RiasecCode.C)
        )),
        RiasecQuestion(4, "Hobi di Rumah Saat Libur", "Saat libur sekolah dan bebas dari tugas, hobi apa yang paling sering membuatmu lupa waktu?", listOf(
            RiasecOption("4a", "Merakit model fisik, menyetel sepeda, berkebun, atau berolahraga di luar", RiasecCode.R),
            RiasecOption("4b", "Menonton video eksperimen sains, dokumenter teknologi, atau bermain catur", RiasecCode.I),
            RiasecOption("4c", "Menggambar karakter, mengedit video estetik, atau mengaransemen musik", RiasecCode.A),
            RiasecOption("4d", "Mengajari adik/teman belajar atau ikut kegiatan bakti sosial lingkungan", RiasecCode.S)
        )),
        RiasecQuestion(5, "Minat Kepanitiaan Pentas Seni", "Jika kamu menjadi panitia Pentas Seni atau acara sekolah, posisi mana yang paling kamu minati?", listOf(
            RiasecOption("5a", "Ketua panitia yang mengoordinasi tim, bernegosiasi, dan memotivasi anggota", RiasecCode.E),
            RiasecOption("5b", "Bendahara atau sekretaris yang mencatat rincian anggaran dan jadwal acara", RiasecCode.C),
            RiasecOption("5c", "Tim perlengkapan yang memasang sound system, panggung, dan instalasi teknis", RiasecCode.R),
            RiasecOption("5d", "Tim kreatif yang merancang konsep dekorasi, desain tiket, dan visual panggung", RiasecCode.A)
        )),
        RiasecQuestion(6, "Minat Topik Bacaan & Tontonan", "Topik video, podcast, atau buku apa yang paling sering menarik minatmu?", listOf(
            RiasecOption("6a", "Penemuan ilmiah terbaru, eksperimen lab, atau cara kerja mesin dan komputer", RiasecCode.I),
            RiasecOption("6b", "Psikologi remaja, cara membangun pertemanan sehat, dan kisah inspiratif sosial", RiasecCode.S),
            RiasecOption("6c", "Kisah pelajar merintis usaha, strategi bisnis, dan teknik public speaking", RiasecCode.E),
            RiasecOption("6d", "Tips membuat catatan belajar efektif, mengatur jadwal harian, dan menabung", RiasecCode.C)
        )),
        RiasecQuestion(7, "Minat Lomba Pelajar", "Jika guru memintamu memilih satu cabang lomba antarsekolah, mana yang paling sesuai minatmu?", listOf(
            RiasecOption("7a", "Lomba ketangkasan Pramuka, perakitan robot, atau turnamen olahraga", RiasecCode.R),
            RiasecOption("7b", "Olimpiade Sains (OSN), karya tulis ilmiah, atau kompetisi pemrograman", RiasecCode.I),
            RiasecOption("7c", "Lomba desain poster digital, cipta lagu, fotografi, atau seni peran", RiasecCode.A),
            RiasecOption("7d", "Lomba duta anti-perundungan, pidato kemanusiaan, atau pertolongan pertama PMR", RiasecCode.S)
        )),
        RiasecQuestion(8, "Minat Peran di Tugas Kelompok", "Saat mengerjakan proyek kelompok di kelas, bagian mana yang paling kamu nikmati?", listOf(
            RiasecOption("8a", "Membagi tugas teman sekelompok dan meyakinkan guru saat sesi tanya jawab", RiasecCode.E),
            RiasecOption("8b", "Mengecek kerapian format laporan, daftar pustaka, dan kesesuaian aturan tugas", RiasecCode.C),
            RiasecOption("8c", "Membuat alat peraga fisik atau prototipe benda nyata untuk dipraktikkan", RiasecCode.R),
            RiasecOption("8d", "Mendesain infografis dan tampilan slide agar menarik perhatian teman sekelas", RiasecCode.A)
        )),
        RiasecQuestion(9, "Minat Membuat Konten Edukasi", "Jika kamu membuat akun media sosial khusus karya pelajar, konten apa yang ingin kamu bagikan?", listOf(
            RiasecOption("9a", "Fakta unik sains, ulasan gadget/teknologi, atau tutorial pemecahan soal logika", RiasecCode.I),
            RiasecOption("9b", "Tips belajar bareng, dukungan kesehatan mental remaja, dan aksi sosial", RiasecCode.S),
            RiasecOption("9c", "Jualan merchandise/makanan buatan sendiri dan membuat konten promosinya", RiasecCode.E),
            RiasecOption("9d", "Konten study planner harian, catatan pelajaran rapi, dan tips atur uang jajan", RiasecCode.C)
        )),
        RiasecQuestion(10, "Minat Interaksi dengan Teman", "Dalam pergaulan sehari-hari di sekolah, kegiatan bersama teman seperti apa yang paling kamu sukai?", listOf(
            RiasecOption("10a", "Menjadi pendengar yang baik dan membantu teman mencari jalan keluar masalahnya", RiasecCode.S),
            RiasecOption("10b", "Mengajak teman membuat film pendek, menghias mading, atau latihan musik", RiasecCode.A),
            RiasecOption("10c", "Membantu teman menyusun jadwal belajar bersama dan mengingatkan tenggat tugas", RiasecCode.C),
            RiasecOption("10d", "Mengajak teman bermain olahraga, bersepeda, atau membuat kerajinan tangan", RiasecCode.R)
        )),
        RiasecQuestion(11, "Minat Jurusan & Peminatan", "Jika memilih kelas peminatan atau jurusan ke jenjang berikutnya, bidang mana yang paling menarik hatimu?", listOf(
            RiasecOption("11a", "Peminatan IPA/Informatika untuk meneliti fenomena alam atau membuat software", RiasecCode.I),
            RiasecOption("11b", "Peminatan IPS/Bisnis untuk mempelajari ekonomi, hukum, dan kepemimpinan", RiasecCode.E),
            RiasecOption("11c", "Peminatan Seni, Bahasa, atau DKV untuk berkarya di bidang desain dan media", RiasecCode.A),
            RiasecOption("11d", "Peminatan Teknik, Otomotif, atau Keolahragaan untuk menguasai praktik lapangan", RiasecCode.R)
        )),
        RiasecQuestion(12, "Minat Bazar Kewirausahaan Siswa", "Saat kelasmu membuka stan makanan atau kerajinan di bazar sekolah, tugas mana yang paling kamu sukai?", listOf(
            RiasecOption("12a", "Menghitung modal awal, mencatat harga bahan, dan menyusun laporan laba rugi", RiasecCode.C),
            RiasecOption("12b", "Menawarkan produk dengan menarik dan mengatur strategi agar stan ramai pembeli", RiasecCode.E),
            RiasecOption("12c", "Menyiapkan peralatan stan, menata meja display, dan membuat kemasan yang kokoh", RiasecCode.R),
            RiasecOption("12d", "Menyambut pembeli dengan ramah dan melayani permintaan mereka dengan sabar", RiasecCode.S)
        )),
        RiasecQuestion(13, "Gaya Belajar Favorit", "Saat harus memahami materi ujian yang cukup sulit, cara belajar mana yang paling kamu nikmati?", listOf(
            RiasecOption("13a", "Mencoba membuktikan rumus atau teori lewat eksperimen dan analisis sebab-akibat", RiasecCode.I),
            RiasecOption("13b", "Mengubah materi menjadi sketsa visual, mind map berwarna, atau cerita kreatif", RiasecCode.A),
            RiasecOption("13c", "Merangkum pelajaran ke dalam tabel poin-poin yang terurut dan sistematis", RiasecCode.C),
            RiasecOption("13d", "Belajar kelompok sambil saling menjelaskan materi dan berdiskusi bersama teman", RiasecCode.S)
        )),
        RiasecQuestion(14, "Ketertarikan Aktivitas Harian", "Aktivitas rutin di sekolah mana yang paling terasa alami dan cocok dengan kepribadianmu?", listOf(
            RiasecOption("14a", "Memperbaiki benda kelas yang rusak, merakit alat peraga, atau praktik lapangan", RiasecCode.R),
            RiasecOption("14b", "Memecahkan soal logika tersulit yang belum bisa diselesaikan teman lain", RiasecCode.I),
            RiasecOption("14c", "Menggerakkan teman sekelas agar kompak mengikuti kegiatan OSIS atau lomba", RiasecCode.E),
            RiasecOption("14d", "Menjaga catatan absensi, jadwal piket, dan arsip kelas selalu rapi dan lengkap", RiasecCode.C)
        )),
        RiasecQuestion(15, "Minat Proyek Karya Mandiri", "Jika diberi waktu 1 minggu penuh untuk mengerjakan proyek impianmu sendiri, apa yang akan kamu buat?", listOf(
            RiasecOption("15a", "Komik digital, animasi pendek, lukisan, atau lagu karya sendiri", RiasecCode.A),
            RiasecOption("15b", "Alat penyiram tanaman otomatis atau miniatur rakitan dari barang elektronik", RiasecCode.R),
            RiasecOption("15c", "Penelitian mini tentang kebiasaan belajar siswa atau uji kualitas air sekolah", RiasecCode.I),
            RiasecOption("15d", "Program belajar sebaya gratis atau kampanye kepedulian sosial di sekolah", RiasecCode.S)
        )),
        RiasecQuestion(16, "Pencapaian yang Membanggakan", "Prestasi sekolah seperti apa yang paling membuatmu merasa bangga pada dirimu sendiri?", listOf(
            RiasecOption("16a", "Berhasil memimpin tim atau kepanitiaan hingga acara sukses dan meriah", RiasecCode.E),
            RiasecOption("16b", "Berhasil mengelola kas kelas atau arsip kegiatan tanpa satu pun kesalahan hitung", RiasecCode.C),
            RiasecOption("16c", "Berhasil menuntaskan riset ilmiah atau membuat program komputer berjalan mulus", RiasecCode.I),
            RiasecOption("16d", "Berhasil mendampingi teman yang kesulitan belajar hingga nilainya meningkat", RiasecCode.S)
        )),
        RiasecQuestion(17, "Minat Kunjungan Studi", "Jika sekolah mengadakan kunjungan belajar (field trip), destinasi mana yang paling kamu pilih?", listOf(
            RiasecOption("17a", "Bengkel rekayasa teknologi, pabrik otomotif, atau pusat konservasi alam", RiasecCode.R),
            RiasecOption("17b", "Studio animasi, galeri seni modern, atau tempat produksi film dan musik", RiasecCode.A),
            RiasecOption("17c", "Inkubator startup anak muda, gedung hukum, atau stasiun penyiaran media", RiasecCode.E),
            RiasecOption("17d", "Pusat konseling remaja, rumah sakit pendidikan, atau sekolah inklusif", RiasecCode.S)
        )),
        RiasecQuestion(18, "Cita-cita Setelah Lulus", "Bayangkan dirimu 8 tahun lagi setelah lulus sekolah, aktivitas utama mana yang paling ingin kamu jalani?", listOf(
            RiasecOption("18a", "Meneliti sains, menganalisis data, atau menciptakan teknologi baru yang bermanfaat", RiasecCode.I),
            RiasecOption("18b", "Berkarya sebagai desainer, ilustrator, penulis, atau kreator konten profesional", RiasecCode.A),
            RiasecOption("18c", "Membangun usaha sendiri atau memimpin tim untuk mewujudkan target besar", RiasecCode.E),
            RiasecOption("18d", "Mengelola sistem keuangan, akuntansi, atau administrasi data yang akurat", RiasecCode.C)
        ))
    )

    fun calculate(answers: Map<Int, String>): RiasecCalculationResult {
        require(answers.size >= questions.size) {
            "Semua 18 pertanyaan eksplorasi minat harus dijawab."
        }

        val raw = mutableMapOf(
            RiasecCode.R to 0,
            RiasecCode.I to 0,
            RiasecCode.A to 0,
            RiasecCode.S to 0,
            RiasecCode.E to 0,
            RiasecCode.C to 0
        )

        questions.forEach { q ->
            val selectedId = answers[q.id]
            val option = q.options.firstOrNull { it.id == selectedId }
                ?: throw IllegalArgumentException("Jawaban nomor ${q.id} tidak valid.")
            raw[option.primaryCode] = (raw[option.primaryCode] ?: 0) + option.weight
        }

        val pct = raw.mapValues { (_, v) ->
            ((v.toDouble() / MAX_RAW_SCORE_PER_CATEGORY) * 100.0).toInt().coerceIn(0, 100)
        }

        val ranked = RiasecCode.entries
            .sortedWith(compareByDescending<RiasecCode> { raw[it] ?: 0 }.thenBy { it.ordinal })
            .map { code ->
                RiasecRankedItem(
                    code = code,
                    scorePercent = pct[code] ?: 0,
                    rawScore = raw[code] ?: 0,
                    profile = profiles.getValue(code)
                )
            }

        val dominantCode = ranked.take(3).joinToString("") { it.code.name }
        return RiasecCalculationResult(
            rawScores = raw,
            scoresPercent = pct,
            ranked = ranked,
            dominantCategory = ranked[0].profile,
            secondaryCategory = ranked[1].profile,
            dominantCode = dominantCode
        )
    }
}
