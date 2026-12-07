/**
 * setup.gs — Inisialisasi Database Google Sheets (Safe Migration & Idempoten)
 * Karang Taruna Kavling Permata Bunda (RT 15 RW 25)
 *
 * ATURAN SAFE MIGRATION:
 * 1. Nama tab sheet TIDAK BOLEH mengandung karakter underscore (_).
 * 2. Jika sheet sudah ada, DILARANG menghapus/membersihkan data lama.
 * 3. Kolom baru hanya ditambahkan di posisi paling kanan (lastCol + 1).
 * 4. Data contoh awal HANYA diisikan jika sheet baru saja dibuat / kosong.
 */

function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu('Portal Karang Taruna')
      .addItem('Setup / Migrasi Database Aman', 'setupDatabase')
      .addToUi();
  } catch (e) {
    // Abaikan jika dipanggil di luar konteks UI Spreadsheet
  }
}

function setupDatabase() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var nowStr = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss');
  var ym = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyyMM');

  var schemas = [
    {
      name: 'Pengaturan',
      headers: ['Kunci', 'Nilai', 'Keterangan'],
      seed: [
        ['NAMA_ORGANISASI', 'Karang Taruna Kavling Permata Bunda', 'Nama utama organisasi di header dan login'],
        ['WILAYAH', 'RT 15 RW 25', 'Subjudul wilayah organisasi'],
        ['NO_WA_ADMIN', '6281234567890', 'Nomor WhatsApp admin untuk konfirmasi pesanan'],
        ['LOGO_URL', '', 'Kosongkan untuk memakai logo resmi bawaan, atau isi URL gambar HTTPS'],
        ['POIN_TRANSAKSI', 15, 'Poin otomatis ketika laporan penjualan di-ACC pengurus'],
        ['POIN_KONTEN', 10, 'Poin otomatis ketika setor konten video di-ACC pengurus'],
        ['POIN_IDE', 5, 'Poin saat anggota mengusulkan ide kegiatan'],
        ['POIN_VOTE', 2, 'Poin saat anggota ikut memilih ide kegiatan'],
        ['LINK_TIKTOK', 'https://www.tiktok.com/', 'Link akun TikTok resmi Karang Taruna'],
        ['LINK_IG', 'https://www.instagram.com/', 'Link akun Instagram resmi Karang Taruna'],
        ['LINK_YT', 'https://www.youtube.com/', 'Link channel YouTube resmi Karang Taruna'],
        ['LINK_FB', 'https://www.facebook.com/', 'Link halaman Facebook resmi Karang Taruna'],
        ['LINK_SHOPEE', 'https://shopee.co.id/', 'Link toko Shopee resmi Karang Taruna'],
        ['LINK_TOKOPEDIA', 'https://www.tokopedia.com/', 'Link toko Tokopedia resmi Karang Taruna'],
        ['PINNED_EVENT_ID', '', 'ID Event yang di-pin manual di Dashboard (kosong = otomatis terdekat)'],
        ['PINNED_PRODUK_ID', '', 'ID Produk Usaha/Affiliate yang di-pin manual di Dashboard'],
        ['AGENDA_PENTING', '', 'Pengumuman atau agenda penting yang tampil di panel notifikasi Beranda'],
        ['BACKUP_AUTO_ENABLED', 'TIDAK', 'Status jadwal backup otomatis harian ke Google Drive (YA / TIDAK)'],
        ['BACKUP_HOUR', '2', 'Jam eksekusi backup otomatis harian (0-23 WIB)'],
        ['BACKUP_RETENTION_DAYS', '30', 'Jumlah maksimal file backup harian yang disimpan di Google Drive'],
        ['BACKUP_FOLDER_ID', '', 'ID Folder Google Drive untuk penyimpanan arsip backup otomatis'],
        ['BACKUP_LAST_RUN', '', 'Waktu terakhir backup otomatis/manual berhasil dijalankan'],
        ['LOG_AKTIVITAS_RETENTION_DAYS', '90', 'Auto-delete log aktivitas lebih lama dari jumlah hari ini (7-365 hari)'],
        ['LOG_AKTIVITAS_MAX_ROWS', '2000', 'Batas maksimal baris LogAktivitas agar Google Sheets tetap ringan (200-10000)']
      ]
    },
    {
      name: 'Anggota',
      headers: ['IdAnggota', 'NamaLengkap', 'NoHp', 'Pin', 'Peran', 'Jabatan', 'TotalPoin', 'Status', 'TanggalGabung', 'FotoProfil', 'TanggalLahir', 'Alamat', 'Email', 'AkunIg', 'AkunTiktok', 'AkunYt', 'AkunFb'],
      seed: [
        ['AGT-' + ym + '-001', 'Budi Santoso', '081234567890', '123456', 'Admin', 'Ketua / Admin Sistem', 185, 'Aktif', '2026-01-10', '', '1998-05-14', 'Kavling Permata Bunda Blok A1 RT 15 RW 25', 'budi.katar@example.com', '@budisantoso_kt', '@budikatar15', 'Karang Taruna RT15', 'Budi Santoso'],
        ['AGT-' + ym + '-002', 'Rina Kartika', '081298765432', '123456', 'Anggota', 'Koordinator Affiliator', 165, 'Aktif', '2026-02-14', '', '2001-08-22', 'Kavling Permata Bunda Blok B3 RT 15 RW 25', 'rina.aff@example.com', '@rinakartika.id', '@rinareview15', 'Rina Review', 'Rina Kartika'],
        ['AGT-' + ym + '-003', 'Dimas Pratama', '081355551234', '123456', 'Anggota', 'Divisi Event & Konten', 120, 'Aktif', '2026-03-05', '', '2000-11-03', 'Kavling Permata Bunda Blok C2 RT 15 RW 25', 'dimas.creator@example.com', '@dimas.creator', '@dimaskonten', 'Dimas Vlog', 'Dimas Pratama'],
        ['AGT-' + ym + '-004', 'Siti Nurhaliza', '081577778888', '123456', 'Anggota', 'Tim Toko Online & Marketplace', 95, 'Aktif', '2026-04-12', '', '2002-02-19', 'Kavling Permata Bunda Blok D5 RT 15 RW 25', 'siti.shop@example.com', '@sitinur.shop', '@sitistore15', '', 'Siti Store']
      ]
    },
    {
      name: 'Event',
      headers: ['IdEvent', 'JudulEvent', 'Kategori', 'Tanggal', 'Waktu', 'Lokasi', 'Deskripsi', 'Kuota', 'PoinReward', 'KodeAbsensi', 'Status'],
      seed: [
        ['EVT-' + ym + '-001', 'Workshop Live TikTok & Affiliate Pemula', 'Pelatihan Digital', '2026-12-14', '19:30 WIB', 'Balai Warga RT 15 RW 25', 'Belajar strategi bikin hook konten 3 detik pertama, live jualan, dan cara daftar affiliate tanpa minimal followers.', 40, 25, 'LIVE25', 'Akan Datang'],
        ['EVT-' + ym + '-002', 'Turnamen Mobile Legends Pemuda Cup', 'Olahraga & E-Sport', '2026-12-20', '15:00 WIB', 'Pendopo Kavling Permata Bunda', 'Kompetisi persahabatan antar blok untuk mempererat kekompakan pemuda sekaligus live streaming di TikTok Katar.', 50, 20, 'MLRT15', 'Akan Datang'],
        ['EVT-' + ym + '-003', 'Bazar UMKM & Cek Kesehatan Gratis', 'Sosial', '2026-12-27', '07:30 WIB', 'Lapangan Utama RW 25', 'Pameran produk kuliner & kerajinan anggota Karang Taruna bersama warga sekitar.', 80, 20, 'BAZAR15', 'Akan Datang']
      ]
    },
    {
      name: 'AbsensiEvent',
      headers: ['IdAbsensi', 'IdEvent', 'IdAnggota', 'NamaAnggota', 'StatusKehadiran', 'WaktuDaftar', 'WaktuHadir'],
      seed: [
        ['ABS-' + ym + '-001', 'EVT-' + ym + '-001', 'AGT-' + ym + '-002', 'Rina Kartika', 'Terdaftar', nowStr, ''],
        ['ABS-' + ym + '-002', 'EVT-' + ym + '-001', 'AGT-' + ym + '-003', 'Dimas Pratama', 'Terdaftar', nowStr, '']
      ]
    },
    {
      name: 'ProdukUsaha',
      headers: ['IdProduk', 'NamaProduk', 'TipeProgram', 'Kategori', 'HargaJual', 'ModalHpp', 'Stok', 'PersenKomisiAnggota', 'PersenKomisiKas', 'LinkReferensi', 'NoWaAdmin', 'Deskripsi', 'Status', 'IdSupplier', 'NamaSupplier', 'SkuKode', 'Satuan'],
      seed: [
        ['PRD-' + ym + '-001', 'Kopi Susu Aren Katar 250ml', 'Toko Online Katar', 'Kuliner', 18000, 10000, 45, 15, 85, 'https://contoh-katalog.id/kopi-aren', '6281234567890', 'Racikan kopi robusta pilihan dengan gula aren murni, produksi unit usaha pemuda RT 15.', 'Tersedia', 'SUP-' + ym + '-001', 'Roastery Kopi Nusantara', 'KTR-KOP-01', 'Botol'],
        ['PRD-' + ym + '-002', 'Keripik Pisang Lumer Cokelat', 'UMKM Anggota', 'Kuliner', 22000, 15000, 30, 80, 20, 'https://contoh-katalog.id/keripik-pisang', '6281298765432', 'Camilan renyah buatan anggota UMKM Kavling Permata Bunda, cocok untuk konten review TikTok.', 'Tersedia', 'SUP-' + ym + '-002', 'Dapur UMKM Blok B', 'KTR-SNK-02', 'Pouch'],
        ['PRD-' + ym + '-003', 'Paket Tripod & Ringlight Konten Affiliate', 'Affiliate Produk', 'Elektronik', 145000, 0, 999, 70, 30, 'https://vt.tiktok.com/contoh-affiliate', '6281234567890', 'Produk affiliate populer untuk pembuat konten. Salin link referensi untuk promosi di keranjang kuning atau bio IG/FB.', 'Tersedia', 'SUP-' + ym + '-003', 'Mitra Aksesoris Konten Official', 'AFF-ELK-03', 'Set']
      ]
    },
    {
      name: 'TransaksiUsaha',
      headers: ['IdTransaksi', 'Tanggal', 'IdAnggota', 'NamaAnggota', 'SumberPlatform', 'JenisTransaksi', 'IdProduk', 'NamaProduk', 'Qty', 'TotalOmzet', 'ModalDanBiaya', 'ProfitBersih', 'BagianAnggota', 'BagianKas', 'LinkBukti', 'Catatan', 'StatusVerifikasi', 'Verifikator', 'WaktuVerifikasi', 'IdCustomer', 'NamaCustomer', 'IdSupplier', 'NamaSupplier'],
      seed: [
        ['TRX-' + ym + '-001', nowStr, 'AGT-' + ym + '-002', 'Rina Kartika', 'TikTok', 'Affiliate', 'PRD-' + ym + '-003', 'Paket Tripod & Ringlight Konten Affiliate', 12, 350000, 0, 350000, 245000, 105000, 'https://tiktok.com/@katar/bukti1', 'Komisi cair batch minggu pertama dari keranjang kuning', 'Disetujui', 'Budi Santoso', nowStr, 'CST-' + ym + '-001', 'Ibu Dewi Blok A4', 'SUP-' + ym + '-003', 'Mitra Aksesoris Konten Official'],
        ['TRX-' + ym + '-002', nowStr, 'AGT-' + ym + '-004', 'Siti Nurhaliza', 'Instagram', 'Toko Online', 'PRD-' + ym + '-001', 'Kopi Susu Aren Katar 250ml', 10, 180000, 100000, 80000, 12000, 68000, 'https://instagram.com/p/bukti2', 'Order via DM Instagram Reels', 'Disetujui', 'Budi Santoso', nowStr, 'CST-' + ym + '-002', 'Pak Hendra Blok C1', 'SUP-' + ym + '-001', 'Roastery Kopi Nusantara'],
        ['TRX-' + ym + '-003', nowStr, 'AGT-' + ym + '-003', 'Dimas Pratama', 'Facebook', 'Toko Online', 'PRD-' + ym + '-002', 'Keripik Pisang Lumer Cokelat', 8, 176000, 120000, 56000, 44800, 11200, 'https://facebook.com/marketplace/bukti3', 'Closing dari grup warga Facebook', 'Disetujui', 'Budi Santoso', nowStr, 'CST-' + ym + '-001', 'Ibu Dewi Blok A4', 'SUP-' + ym + '-002', 'Dapur UMKM Blok B']
      ]
    },
    {
      name: 'IdeKegiatan',
      headers: ['IdIde', 'JudulIde', 'Kategori', 'Deskripsi', 'IdPengusul', 'NamaPengusul', 'JumlahVote', 'Status', 'TanggalBuat'],
      seed: [
        ['IDE-' + ym + '-001', 'Kelas Editing Video CapCut & Bikin Konten FYP', 'Pelatihan Digital', 'Mengundang mentor kreator lokal agar anggota makin mahir membuat video promosi produk affiliate.', 'AGT-' + ym + '-002', 'Rina Kartika', 14, 'Terbuka', nowStr],
        ['IDE-' + ym + '-002', 'Nobar Timnas + Lapak Angkringan Pemuda', 'Hiburan & Usaha', 'Nonton bareng di balai warga sambil membuka lapak minuman dan camilan milik unit usaha Karang Taruna.', 'AGT-' + ym + '-003', 'Dimas Pratama', 11, 'Terbuka', nowStr]
      ]
    },
    {
      name: 'VoteIde',
      headers: ['IdVote', 'IdIde', 'IdAnggota', 'WaktuVote'],
      seed: [
        ['VOT-' + ym + '-001', 'IDE-' + ym + '-001', 'AGT-' + ym + '-003', nowStr]
      ]
    },
    {
      name: 'KasOrganisasi',
      headers: ['IdKas', 'Tanggal', 'Tipe', 'Kategori', 'Keterangan', 'Nominal', 'Pencatat', 'IdAnggota'],
      seed: [
        ['KAS-' + ym + '-001', '2026-12-01', 'Masuk', 'Iuran', 'Saldo kas awal kas Karang Taruna RT 15 RW 25', 1500000, 'Budi Santoso', ''],
        ['KAS-' + ym + '-002', '2026-12-03', 'Masuk', 'Profit Usaha & Affiliate', 'Kontribusi kas dari transaksi TRX-' + ym + '-001 (TikTok Affiliate) - Rina Kartika', 105000, 'Budi Santoso', 'AGT-' + ym + '-002'],
        ['KAS-' + ym + '-003', '2026-12-04', 'Masuk', 'Profit Usaha & Affiliate', 'Kontribusi kas dari transaksi TRX-' + ym + '-002 & TRX-' + ym + '-003 - Siti Nurhaliza', 79200, 'Budi Santoso', 'AGT-' + ym + '-004']
      ]
    },
    {
      name: 'LogPoin',
      headers: ['IdLog', 'IdAnggota', 'Aktivitas', 'PerubahanPoin', 'Waktu'],
      seed: [
        ['POI-' + ym + '-001', 'AGT-' + ym + '-002', 'Penjualan TikTok Affiliate disetujui (TRX-' + ym + '-001)', 15, nowStr],
        ['POI-' + ym + '-002', 'AGT-' + ym + '-004', 'Penjualan Toko Online IG disetujui (TRX-' + ym + '-002)', 15, nowStr]
      ]
    },
    {
      name: 'Arisan',
      headers: ['IdArisan', 'Periode', 'IdAnggota', 'NamaAnggota', 'Nominal', 'StatusBayar', 'StatusMenang', 'TanggalCatat', 'Catatan'],
      seed: [
        ['ARS-' + ym + '-001', '2026-12', 'AGT-' + ym + '-001', 'Budi Santoso', 50000, 'Lunas', 'Belum', nowStr, 'Arisan rutin pemuda bulan Desember'],
        ['ARS-' + ym + '-002', '2026-12', 'AGT-' + ym + '-002', 'Rina Kartika', 50000, 'Lunas', 'Belum', nowStr, 'Arisan rutin pemuda bulan Desember'],
        ['ARS-' + ym + '-003', '2026-12', 'AGT-' + ym + '-003', 'Dimas Pratama', 50000, 'Belum', 'Belum', nowStr, 'Arisan rutin pemuda bulan Desember']
      ]
    },
    {
      name: 'SetorKonten',
      headers: ['IdKonten', 'Tanggal', 'IdAnggota', 'NamaAnggota', 'Platform', 'Kategori', 'JudulKonten', 'LinkVideo', 'StatusVerifikasi', 'PoinDiberikan', 'Verifikator', 'WaktuVerifikasi'],
      seed: [
        ['KNT-' + ym + '-001', nowStr, 'AGT-' + ym + '-002', 'Rina Kartika', 'TikTok', 'Affiliate', 'Review Tripod Ringlight Katar (Keranjang Kuning)', 'https://www.tiktok.com/@rinareview15/video/1', 'Disetujui', 10, 'Budi Santoso', nowStr],
        ['KNT-' + ym + '-002', nowStr, 'AGT-' + ym + '-003', 'Dimas Pratama', 'YouTube', 'Content Creator', 'Dokumentasi Persiapan Turnamen ML RT 15', 'https://www.youtube.com/watch?v=contoh2', 'Disetujui', 10, 'Budi Santoso', nowStr]
      ]
    },
    {
      name: 'TugasKatar',
      headers: ['IdTugas', 'JudulTugas', 'Kategori', 'Deskripsi', 'Deadline', 'PoinReward', 'Status'],
      seed: [
        ['TGS-' + ym + '-001', 'Upload 2 Video Promosi Produk Toko / Affiliate Minggu Ini', 'Konten & Affiliate', 'Buat video pendek berdurasi 15-45 detik mempromosikan produk katalog atau affiliate resmi Katar di TikTok/Reels/Shorts.', '2026-12-20', 25, 'Aktif'],
        ['TGS-' + ym + '-002', 'Share & Ajak Warga Follow Akun Medsos Resmi Karang Taruna', 'Promosi Organisasi', 'Bagikan link TikTok, IG, dan YouTube resmi Karang Taruna RT 15 RW 25 ke status WhatsApp atau grup blok.', '2026-12-18', 15, 'Aktif']
      ]
    },
    {
      name: 'PenyerahanTugas',
      headers: ['IdSerah', 'IdTugas', 'IdAnggota', 'NamaAnggota', 'LinkBukti', 'Catatan', 'StatusVerifikasi', 'PoinDiberikan', 'WaktuKirim', 'Verifikator'],
      seed: [
        ['SRH-' + ym + '-001', 'TGS-' + ym + '-001', 'AGT-' + ym + '-002', 'Rina Kartika', 'https://www.tiktok.com/@rinareview15/video/1', 'Sudah upload 2 video review produk di TikTok & IG Reels', 'Disetujui', 25, nowStr, 'Budi Santoso']
      ]
    },
    {
      name: 'MasterCustomer',
      headers: ['IdCustomer', 'NamaCustomer', 'NoHp', 'Alamat', 'PlatformAsal', 'Catatan', 'Status', 'TanggalBuat'],
      seed: [
        ['CST-' + ym + '-001', 'Ibu Dewi Blok A4', '081211112222', 'Kavling Permata Bunda Blok A4 RT 15 RW 25', 'WhatsApp', 'Pelanggan rutin kuliner & camilan UMKM', 'Aktif', nowStr],
        ['CST-' + ym + '-002', 'Pak Hendra Blok C1', '081322223333', 'Kavling Permata Bunda Blok C1 RT 15 RW 25', 'Instagram', 'Sering order kopi susu aren untuk rapat warga', 'Aktif', nowStr]
      ]
    },
    {
      name: 'MasterSupplier',
      headers: ['IdSupplier', 'NamaSupplier', 'KontakPic', 'NoHp', 'Alamat', 'KategoriPasokan', 'LinkToko', 'Catatan', 'Status', 'TanggalBuat'],
      seed: [
        ['SUP-' + ym + '-001', 'Roastery Kopi Nusantara', 'Mas Arif', '081244445555', 'Bekasi Utara', 'Kuliner', 'https://shopee.co.id/', 'Supplier biji kopi robusta & gula aren cair', 'Aktif', nowStr],
        ['SUP-' + ym + '-002', 'Dapur UMKM Blok B', 'Ibu Rina', '081298765432', 'Kavling Permata Bunda Blok B3', 'Kuliner', 'https://www.instagram.com/', 'Produsen camilan keripik pisang anggota Katar', 'Aktif', nowStr],
        ['SUP-' + ym + '-003', 'Mitra Aksesoris Konten Official', 'CS Mitra Official', '081566667777', 'Jakarta Pusat', 'Elektronik', 'https://www.tiktok.com/', 'Merchant resmi program Affiliate Tripod & Ringlight', 'Aktif', nowStr]
      ]
    },
    {
      name: 'LogKeamanan',
      headers: ['IdLog', 'Waktu', 'IdAnggota', 'NamaAnggota', 'Aksi', 'Level', 'Detail'],
      seed: [
        ['SEC-' + ym + '-001', nowStr, 'SYSTEM', 'Sistem Keamanan', 'INIT_SECURITY', 'INFO', 'Inisialisasi modul Log Keamanan & Audit Portal Karang Taruna v2.0']
      ]
    },
    {
      name: 'LogAktivitas',
      headers: ['IdAktivitas', 'Waktu', 'IdPelaku', 'NamaPelaku', 'Modul', 'Aksi', 'IdTarget', 'NamaTarget', 'RingkasanPerubahan'],
      seed: [
        ['ACT-' + ym + '-001', nowStr, 'SYSTEM', 'Sistem Portal', 'Pengaturan & Sistem', 'INIT_AKTIVITAS', 'SYSTEM', 'Portal Karang Taruna v2.1', 'Inisialisasi Log Aktivitas, Perubahan Anggota, & Riwayat Login/Logout (Khusus Admin).']
      ]
    }
  ];

  var report = [];

  for (var i = 0; i < schemas.length; i++) {
    var def = schemas[i];
    var sheet = ss.getSheetByName(def.name);

    if (!sheet) {
      sheet = ss.insertSheet(def.name);
      if (def.name === 'Anggota') {
        sheet.getRange('C:D').setNumberFormat('@');
        sheet.getRange('K:K').setNumberFormat('@');
      } else if (def.name === 'MasterCustomer') {
        sheet.getRange('C:C').setNumberFormat('@');
      } else if (def.name === 'MasterSupplier') {
        sheet.getRange('D:D').setNumberFormat('@');
      }
      sheet.getRange(1, 1, 1, def.headers.length).setValues([def.headers]);
      formatHeaderRow_(sheet, def.headers.length);
      if (def.seed && def.seed.length > 0) {
        sheet.getRange(2, 1, def.seed.length, def.headers.length).setValues(def.seed);
      }
      report.push(def.name + ': dibuat baru (' + def.seed.length + ' data contoh)');
    } else {
      if (def.name === 'Anggota') {
        sheet.getRange('C:D').setNumberFormat('@');
        sheet.getRange('K:K').setNumberFormat('@');
      } else if (def.name === 'MasterCustomer') {
        sheet.getRange('C:C').setNumberFormat('@');
      } else if (def.name === 'MasterSupplier') {
        sheet.getRange('D:D').setNumberFormat('@');
      }
      var lastCol = sheet.getLastColumn();
      var lastRow = sheet.getLastRow();

      if (lastRow === 0 || lastCol === 0) {
        sheet.getRange(1, 1, 1, def.headers.length).setValues([def.headers]);
        formatHeaderRow_(sheet, def.headers.length);
        if (def.seed && def.seed.length > 0) {
          sheet.getRange(2, 1, def.seed.length, def.headers.length).setValues(def.seed);
        }
        report.push(def.name + ': sheet kosong diisi ulang header & data contoh');
      } else {
        if (lastCol < def.headers.length) {
          var newHeaders = def.headers.slice(lastCol);
          sheet.getRange(1, lastCol + 1, 1, newHeaders.length).setValues([newHeaders]);
          formatHeaderRow_(sheet, def.headers.length);
          report.push(def.name + ': migrasi aman (+' + newHeaders.length + ' kolom baru di kanan)');
        } else {
          report.push(def.name + ': sudah sesuai (aman, tidak diubah)');
        }
        // Sinkronkan kunci pengaturan baru tanpa menimpa nilai eksisting pengguna
        if (def.name === 'Pengaturan' && def.seed && def.seed.length > 0 && lastRow > 1) {
          var existingKeys = {};
          var keyVals = sheet.getRange(2, 1, lastRow - 1, 1).getDisplayValues();
          for (var ek = 0; ek < keyVals.length; ek++) {
            var kName = String(keyVals[ek][0] || '').trim();
            if (kName) existingKeys[kName] = true;
          }
          var addedKeys = 0;
          for (var sk = 0; sk < def.seed.length; sk++) {
            var seedKey = String(def.seed[sk][0] || '').trim();
            if (seedKey && !existingKeys[seedKey]) {
              sheet.appendRow(def.seed[sk]);
              addedKeys++;
            }
          }
          if (addedKeys > 0) {
            report.push('Pengaturan: +' + addedKeys + ' kunci pengaturan baru ditambahkan aman');
          }
        }
      }
    }
  }

  // Hapus sheet bawaan "Sheet1" hanya jika kosong dan sudah ada sheet utama
  var defaultSheet = ss.getSheetByName('Sheet1');
  if (defaultSheet && ss.getSheets().length > 1 && defaultSheet.getLastRow() === 0) {
    ss.deleteSheet(defaultSheet);
  }

  SpreadsheetApp.flush();

  return {
    success: true,
    message: 'Setup & Safe Migration v2.0 selesai.',
    details: report
  };
}

function formatHeaderRow_(sheet, colCount) {
  var range = sheet.getRange(1, 1, 1, colCount);
  range.setBackground('#0B192C');
  range.setFontColor('#FFFFFF');
  range.setFontWeight('bold');
  sheet.setFrozenRows(1);
}

