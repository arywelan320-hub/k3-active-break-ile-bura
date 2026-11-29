/* Materi awal untuk rancangan portal. Data operasional dapat diubah setelah disetujui pimpinan. */
window.ILE_BURA = Object.freeze({
  identity: {
    name:'UPTD Puskesmas Ile Bura', district:'Kecamatan Ile Bura', regency:'Kabupaten Flores Timur', province:'Nusa Tenggara Timur',
    management:'Dinas Kesehatan Kabupaten Flores Timur',
    employees:73, employeeSource:'Laporan kepegawaian 2026 (perlu pembaruan sebelum publikasi)',
    villages:7, population:7830, populationYear:2025,
    founded:null,
    note:'Pratinjau, bukan saluran resmi. Jadwal, pejabat, cakupan dan kontak harus disahkan pihak Puskesmas sebelum peluncuran.'
  },
  villages:['Riangbaring','Lewoawang','Lewotobi','Riangrita','Nurabelen','Nobo','Dulipali'],
  leaders:[
    {name:'Yohanes Noda Kwuta, A.Md.Kep.',title:'Plt. Kepala UPTD Puskesmas Ile Bura',source:'Dokumen kepegawaian 2026; konfirmasi jabatan terbaru'},
    {name:'dr. Lodvianes Subanraya Lewar',title:'Dokter umum · PJ Lintas Klaster pada SK ILP',source:'SK Tim ILP (perlu verifikasi penugasan terkini)'},
    {name:'drg. Agustina Oartansia Tita Riberu',title:'Dokter gigi',source:'Materi pengenalan layanan dokter gigi 2026; jadwal praktik perlu dikonfirmasi'}
  ],
  clusters:[
    {id:'manajemen',number:'01',name:'Klaster Manajemen',short:'Pengelolaan Puskesmas, mutu pelayanan, data dan ketatausahaan.',lead:'Sesilia Serly Kebo, S.Keb., Bd.',services:['Manajemen pelayanan dan tata usaha','Manajemen mutu dan keselamatan pasien','Informasi kesehatan dan jejaring','Perencanaan dan evaluasi program']},
    {id:'kia',number:'02',name:'Klaster Kesehatan Ibu dan Anak',short:'Pelayanan kesehatan ibu, bayi, balita, anak, dan remaja.',lead:'Maria Bali Blolon, A.Md.Keb.',services:['Kesehatan ibu hamil dan nifas','Pelayanan bayi, balita dan tumbuh kembang','Imunisasi dan gizi','Kesehatan anak usia sekolah dan remaja']},
    {id:'dewasa',number:'03',name:'Klaster Kesehatan Dewasa dan Lansia',short:'Skrining, pencegahan, dan pelayanan kesehatan dewasa serta lanjut usia.',lead:'Ns. Antonia Lete Hokeng, S.Kep.',services:['Skrining kesehatan dewasa','Pelayanan kesehatan lansia','Kesehatan reproduksi dan keluarga berencana','Kesehatan kerja serta olahraga']},
    {id:'penyakit',number:'04',name:'Klaster Penanggulangan Penyakit Menular',short:'Surveilans penyakit menular, pencegahan dan kesehatan lingkungan.',lead:'Wilhelmus Feko Mare, A.Md.Kep.',services:['Surveilans penyakit menular','Pencegahan dan pengendalian infeksi','Kesehatan lingkungan dan sanitasi','Pemantauan kualitas air minum']},
    {id:'lintas',number:'05',name:'Pelayanan Lintas Klaster',short:'Pelayanan dokter, gigi, farmasi, laboratorium dan kegawatdaruratan.',lead:'dr. Lodvianes Subanraya Lewar',services:['Pelayanan medis umum dan kesehatan gigi','Kefarmasian dan laboratorium','Kegawatdaruratan sesuai kemampuan fasilitas','Rawat inap dan rujukan sesuai ketentuan']}
  ],
  sections:[
    {tag:'Layanan',title:'Cek Kesehatan Gratis (CKG)',summary:'Kenali cara mengikuti program Cek Kesehatan Gratis dan siapkan informasi yang perlu dibawa sebelum pemeriksaan.',type:'Panduan layanan',slug:'panduan-ckg',icon:'calendar',accent:'green',body:[
      'CKG adalah program pemeriksaan kesehatan yang bertujuan membantu masyarakat mengetahui kondisi kesehatannya secara lebih dini. Informasi waktu, sasaran, dan lokasi pelaksanaan di Kecamatan Ile Bura akan diperbarui setelah jadwal disahkan oleh pengelola program.',
      'Sebelum datang, masyarakat sebaiknya membaca pengumuman resmi kegiatan, menanyakan persyaratan yang berlaku, serta membawa identitas atau dokumen yang diminta dalam pengumuman.',
      'Hasil pemeriksaan tidak dipublikasikan berdasarkan nama pasien. Situs hanya akan menampilkan jumlah capaian agregat yang telah diverifikasi penanggung jawab program.'
    ]},
    {tag:'Mengenal Puskesmas',title:'Mengenal lima klaster pelayanan Puskesmas',summary:'Layanan terintegrasi sesuai kebutuhan masyarakat, dari ibu dan anak hingga pelayanan lintas klaster.',type:'Informasi layanan',slug:'lima-klaster',icon:'book',accent:'alt',body:[
      'Pelayanan UPTD Puskesmas Ile Bura diselenggarakan melalui Klaster Manajemen, Klaster Kesehatan Ibu dan Anak, Klaster Usia Dewasa dan Lanjut Usia, Klaster Penanggulangan Penyakit Menular, dan Lintas Klaster.',
      'Pembagian klaster membantu mengatur kegiatan pelayanan agar lebih terintegrasi. Masyarakat tetap perlu mengikuti alur pendaftaran dan petunjuk petugas sesuai kondisi layanan setempat.'
    ]},
    {tag:'Edukasi',title:'Mengapa penting memeriksa tekanan darah?',summary:'Tekanan darah tinggi sering tidak menimbulkan keluhan. Pengukuran yang benar membantu mengenali risiko lebih dini.',type:'Edukasi kesehatan',slug:'tekanan-darah',icon:'heart',accent:'blue',body:[
      'Tekanan darah terdiri dari dua angka, yaitu sistolik dan diastolik, yang ditulis dalam satuan mmHg. Hasil pengukuran dapat dipengaruhi aktivitas, waktu pengukuran, posisi tubuh, dan kondisi kesehatan.',
      'Satu kali pengukuran belum cukup untuk menegakkan diagnosis tekanan darah tinggi. Bila hasil berulang menunjukkan nilai tinggi, diskusikan dengan tenaga kesehatan.',
      'Apabila tekanan darah sangat tinggi atau disertai nyeri dada berat, sesak napas, gangguan kesadaran, atau tanda stroke, segera cari pertolongan medis darurat.'
    ]}
  ],
  topics:[
    {label:'Demam',keys:['demam','panas badan','meriang'],answer:'Demam dapat berkaitan dengan berbagai kondisi dan tidak bisa dipastikan penyebabnya hanya dari chat. Ukur suhu bila ada termometer, cukup minum, dan catat berapa lama demam berlangsung. Jika demam menetap, keadaan memburuk, atau disertai tanda bahaya, periksakan diri ke tenaga kesehatan.'},
    {label:'Sakit kepala',keys:['sakit kepala','kepala sakit','pusing','migren'],answer:'Sakit kepala mempunyai banyak kemungkinan penyebab. Perhatikan kapan mulai terjadi, beratnya, serta keluhan penyerta. Jika sakit kepala mendadak sangat hebat, disertai kelemahan tubuh, gangguan bicara atau kesadaran, segera cari pertolongan darurat. Bila berulang atau mengganggu aktivitas, periksakan ke Puskesmas.'},
    {label:'Sakit gigi',keys:['sakit gigi','gigi nyeri','gusi','gigi berlubang'],answer:'Nyeri gigi atau gusi dapat memerlukan pemeriksaan langsung untuk menemukan penyebabnya. Hindari menempelkan obat atau bahan keras langsung ke gusi. Jika ada pembengkakan wajah, demam, atau sulit menelan, cari pertolongan segera. Kunjungi layanan kesehatan gigi Puskesmas untuk pemeriksaan.'},
    {label:'Batuk / pilek',keys:['batuk','pilek','flu','tenggorokan'],answer:'Batuk dan pilek dapat disebabkan berbagai kondisi. Istirahat yang cukup, cukupi cairan, dan gunakan masker bila sedang bergejala untuk mengurangi penularan. Batuk lama, sesak, demam menetap, atau batuk darah memerlukan pemeriksaan tenaga kesehatan.'},
    {label:'Tekanan darah',keys:['tekanan darah','tensi','hipertensi','darah tinggi'],answer:'Hasil tekanan darah harus diukur memakai alat yang sesuai dan dinilai dari beberapa pengukuran. Bila hasil berulang tinggi, periksakan ke Puskesmas. Jangan menghentikan obat tekanan darah yang diresepkan tanpa berdiskusi dengan tenaga kesehatan.'},
    {label:'Diare',keys:['diare','mencret','buang air besar cair'],answer:'Diare dapat menyebabkan kehilangan cairan, terutama pada anak dan lansia. Gunakan cairan rehidrasi oral bila sesuai petunjuk, dan perhatikan tanda dehidrasi seperti sangat lemas, jarang buang air kecil, atau tidak mampu minum. Diare berdarah atau dehidrasi berat perlu pertolongan medis segera.'},
    {label:'Kehamilan',keys:['hamil','kehamilan','janin','nifas'],answer:'Keluhan selama kehamilan perlu ditangani sesuai usia kehamilan dan gejala yang dialami. Segera cari pertolongan bila terjadi perdarahan, kejang, sakit kepala berat, nyeri perut berat, atau penurunan gerak janin yang dirasakan. Untuk pertanyaan lainnya, konsultasikan ke tenaga kesehatan ibu dan anak.'}
  ],
  emergencies:['nyeri dada berat','sakit dada hebat','sesak napas berat','susah bernapas','tidak bisa bernapas','kejang','pingsan','tidak sadar','stroke','bicara pelo','lemah sebelah','lumpuh sebelah','perdarahan hebat'],
  metadata:{approved:false,lastVerified:'Konsep berdasarkan dokumen Puskesmas 2025–2026; belum disahkan sebagai data publik resmi',version:'0.1.0'}
});
