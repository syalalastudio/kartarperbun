# Product Requirements Document (PRD) — Portal Karang Taruna Kavling Permata Bunda (RT 15 RW 25)

> Dokumen ini dihasilkan melalui proses **Reverse-PRD otomatis** oleh **ZettBOT v4.1** dari repositori eksisting (`code.gs`, `setup.gs`, `index.html`, `css.html`, `js.html`) tanpa mengubah kode lama.

================================================================================
ZONA ATAS: SPESIFIKASI KEBUTUHAN PRODUK (BLUEPRINT AWAL)
================================================================================

## 1. Nama Projek & Problem Statement
- **Nama Aplikasi:** Portal Karang Taruna Kavling Permata Bunda (RT 15 RW 25) — Versi Portal 1.9
- **Kredit / Pengembang:** Syalala Studio - Byga15 Creative
- **Problem Statement:**
  Organisasi Karang Taruna membutuhkan satu portal terpadu yang ramah ponsel (*mobile-friendly*) untuk:
  1. Mengelola kegiatan/event kepemudaan beserta pendaftaran dan absensi berpoin.
  2. Mendigitalisasi unit usaha kreatif anggota (Toko Online Katar, Marketplace Shopee/Tokopedia, UMKM Anggota, YouTube AdSense, Content Creator, & Affiliator Multi-Medsos) lengkap dengan perhitungan bagi hasil otomatis (Anggota vs Kas Organisasi) dan verifikasi pengurus.
  3. Menyediakan transparansi keuangan secara real-time (Buku Kas Masuk/Keluar, Dana Donatur & Event, Dana Wirausaha Anggota, serta Arisan Karang Taruna + pengocokan pemenang).
  4. Mendorong keaktifan pemuda melalui sistem gamifikasi (Poin Keaktifan, Lencana, Setor Konten Video, Tugas Karang Taruna, Kotak Ide & Voting, serta 3 kategori Podium Leaderboard).
  5. Mempermudah pelaporan organisasi lewat fitur Ekspor Laporan PDF Resmi & Share Ringkasan via WhatsApp.

## 2. Peran Pengguna (User Roles & Hak Akses)
Validasi peran & PIN dilakukan 100% di sisi backend (`verifyUser_`):
1. **Calon Anggota / Pendaftar Baru:**
   - Dapat mengisi form registrasi mandiri (Nama, No HP, PIN, Blok/Minat, Tgl Lahir, Alamat, Email, Medsos, Crop Foto Profil).
   - Status awal: `Menunggu ACC`, belum bisa masuk dashboard sebelum disetujui Admin.
2. **Anggota Aktif (`Anggota` / `Pengurus` non-Admin):**
   - Akses seluruh dashboard & menu operasional (Beranda, Event, Usaha & Affiliate, Peringkat, Setor Konten & Tugas, Panduan & Riwayat Poin, Ide & Voting, Transparansi Kas & Arisan, Laporan PDF/WA, About Us).
   - Dapat daftar & absen event (menggunakan kode absensi), setor laporan penjualan/komisi, setor konten video, mengerjakan & menyerahkan bukti tugas, mengusulkan & voting ide, serta mengedit profil/biodata/foto diri sendiri.
3. **Admin (`Admin`, atau fallback `Pengurus` jika belum ada Admin eksplisit):**
   - Memiliki seluruh hak akses Anggota + kontrol penuh atas:
     - ACC / Tolak pendaftaran anggota baru, CRUD anggota, hapus anggota, penyesuaian poin manual, & reset semua poin.
     - Pin item unggulan (Event / Produk) ke Beranda & mengelola Pengaturan Organisasi.
     - CRUD & hapus Event, CRUD Produk Usaha, ACC / Tolak laporan penjualan (otomatis potong stok, catat kas, tambah poin).
     - CRUD & hapus Ide, mempromosikan Ide menjadi Event resmi.
     - Catat / Edit Kas Organisasi (termasuk Dana Donatur/Event & Dana Wirausaha), kelola peserta & bayar Arisan, kocok pemenang Arisan.
     - ACC / Tolak Setor Konten Video, buat/edit Tugas Karang Taruna, & ACC / Tolak penyerahan tugas.

## 3. Arsitektur & Lingkungan Kerja
- **Platform:** Google Apps Script (Web App) + Google Sheets sebagai Database Cloud.
- **Pola Arsitektur:** **Modular (5 Berkas Utama):**
  - `setup.gs`: Inisialisasi & *Safe Migration* 14 tab sheet Google Sheets + menu custom spreadsheet (`Portal Karang Taruna`).
  - `code.gs`: Backend controller (`doGet`, `include`), utilitas database, keamanan PIN/role, generator ID, API seluruh modul, serta generator Laporan PDF (`Utilities`/HTML-to-PDF).
  - `index.html`: Struktur SPA (Single Page Application) dengan Auth Gate, Top Navbar + Mobile Nav Strip + Overflow Dropdown ("Lainnya"), 12 view/halaman, Modal Form dinamis, Modal Crop Foto Profil (`<canvas>`), dan Toast Notification.
  - `css.html`: Desain modern *Anti-AI* (palet Deep Navy `#0B192C`, Gold `#EAB308`, Emerald `#059669`, Slate `#F8FAFC`), responsif Mobile & Desktop, fluid table typography, dan micro-interactions.
  - `js.html`: State management, *Client-Side In-Memory Caching* per modul, *debounce search*, audio efek login, Canvas Image Cropper, dan seluruh interaksi UI/API.

## 4. Alur Kerja Aplikasi (User Flow)
1. **Gerbang Autentikasi (`authGateScreen`):** Pengguna wajib masuk dengan No. HP / ID Anggota + PIN (4–6 digit), atau mendaftar akun baru (menunggu ACC Admin).
2. **Inisialisasi Dashboard (`appShell`):** Setelah login berhasil, aplikasi memuat data awal (`getInitialAppData`), mengatur tampilan menu sesuai peran (Admin vs Anggota), menyinkronkan branding/logo, dan menampilkan Beranda (Notifikasi agenda/iuran/antrean ACC, 4 Kartu Metrik, Quick Actions, Podium Leaderboard, Share Medsos, Event Terdekat/Di-Pin, Produk Unggulan, dan Grafik Performa Platform).
3. **Navigasi Instan Berbasis Cache:** Perpindahan antar menu memanfaatkan cache memori klien (`APP.cache`) agar instan tanpa loading berulang, disertai tombol "Refresh Data Server" dan invalidasi cache otomatis setiap ada mutasi data.
4. **Alur Verifikasi Berjenjang:** Setoran penjualan, konten video, bukti tugas, dan pendaftaran anggota masuk dengan status `Menunggu ACC` -> muncul di notifikasi Admin -> saat di-ACC, sistem otomatis memperbarui stok, buku kas, poin anggota, dan leaderboard.

## 5. Desain Basis Data (Google Sheets — 14 Tab Tanpa Underscore)
Seluruh nama tab mematuhi aturan tanpa underscore (`_`):
1. `Pengaturan` — Konfigurasi key-value organisasi, bobot poin, link medsos/toko, pin dashboard, & agenda penting.
2. `Anggota` — Data biodata, akun medsos, foto profil, peran, total poin, dan kredensial PIN (teks murni `@`).
3. `Event` — Jadwal kegiatan, kuota, poin reward, dan kode absensi.
4. `AbsensiEvent` — Relasi pendaftaran & status kehadiran peserta per event.
5. `ProdukUsaha` — Katalog produk Toko Online, Marketplace, UMKM Anggota, & Affiliate beserta persentase bagi hasil.
6. `TransaksiUsaha` — Laporan setoran penjualan/komisi multi-platform, perhitungan omzet/modal/profit/bagi hasil, & status verifikasi.
7. `IdeKegiatan` — Usulan ide kegiatan anggota beserta jumlah vote & status.
8. `VoteIde` — Log suara voting anggota (mencegah duplikasi vote).
9. `KasOrganisasi` — Buku kas masuk/keluar termasuk Iuran, Donatur, Pemasukan Event, Wirausaha Anggota, & Profit Usaha/Affiliate.
10. `LogPoin` — Riwayat mutasi poin per anggota.
11. `Arisan` — Daftar peserta arisan per periode, status bayar, dan status menang.
12. `SetorKonten` — Laporan link video konten anggota untuk verifikasi & reward poin.
13. `TugasKatar` — Daftar misi/tugas dari pengurus beserta deadline & poin reward.
14. `PenyerahanTugas` — Bukti penyelesaian tugas anggota & status verifikasi.

## 6. Aturan Validasi & Logika Khusus
- **Penomoran Kode Unik Sekuensial (`PREFIX-YYYYMM-XXX`):**
  Dihitung dari angka urut tertinggi (`MAX + 1`) di periode berjalan dalam perlindungan `LockService`:
  - `AGT` (Anggota), `EVT` (Event), `ABS` (Absensi), `PRD` (Produk), `TRX` (Transaksi), `IDE` (Ide), `VOT` (Vote), `KAS` (Kas), `POI` (Log Poin), `ARS` (Arisan), `KNT` (Setor Konten), `TGS` (Tugas), `SRH` (Penyerahan Tugas).
- **Normalisasi Nomor HP:** Otomatis menyamakan awalan `62...` / `8...` menjadi `08...`.
- **Validasi Keamanan:** PIN tidak pernah dikembalikan ke browser dalam payload daftar anggota (`mapUserFromRow_`).
- **Safe Migration (`setup.gs`):** Tidak menghapus tab/data eksisting; kolom baru hanya ditambahkan di sisi paling kanan; data seed hanya diisi jika sheet benar-benar kosong.

## 7. Rencana Antarmuka (Views & Komponen Utama)
- **Navigasi Utama (Topbar & Mobile Strip):** Beranda, Event, Usaha & Affiliate, Peringkat.
- **Overflow Menu ("Lainnya"):** Setor Konten & Tugas, Panduan & Riwayat Poin, Ide & Voting Kegiatan, Kas Anggota & Arisan, Dana Masuk Donatur & Event, Dana Wirausaha Anggota, Laporan PDF & Share WA, Profil/Biodata & Foto Saya, Kelola Anggota (Admin), Pengaturan Organisasi (Admin), About Us, Refresh Data Server.
- **Komponen Modal:** Modal Form Dinamis (`modalForm`), Modal Crop Foto Profil berbasis Canvas (`modalCropFoto`), dan Toast Notifikasi (`toast`).

## 8. Kriteria Pengujian (Checklist Verifikasi)
- [ ] Login dengan akun Admin & Anggota berjalan normal; PIN salah ditolak dengan pesan jelas.
- [ ] Registrasi anggota baru tersimpan berstatus `Menunggu ACC` dan dapat di-ACC/ditolak oleh Admin.
- [ ] Daftar & absensi event dengan kode absensi valid otomatis menambah poin & tercatat di `LogPoin`.
- [ ] Setor penjualan -> ACC Admin otomatis mengurangi stok (non-affiliate), mencatat `BagianKas` ke `KasOrganisasi`, dan menambah poin anggota.
- [ ] Podium Leaderboard (Keaktifan, Pendapatan, Terbaik Gabungan) menampilkan urutan akurat sesuai transaksi & poin.
- [ ] Buku Kas, Donatur/Event, Wirausaha, & Arisan (termasuk Kocok Pemenang) sinkron dengan saldo akhir.
- [ ] Pratinjau Laporan, Download PDF Resmi, dan Share Ringkasan WhatsApp berfungsi tanpa error.

================================================================================
ZONA BAWAH: MASTER CONTEXT & LOGIKA SISTEM TERKINI (LIVING CONTEXT)
================================================================================

## 1. Status Arsitektur & Lingkungan Aktif Saat Ini
- **Status:** Portal Karang Taruna Kavling Permata Bunda **Versi Portal 2.1 (Hybrid Vercel + Google Apps Script)** dengan **18 tab sheet Google Sheets** (bebas underscore).
- **Repositori GitHub:** `https://github.com/syalalastudio/kartarperbun` (branch `main`).
- **Hosting Frontend & Proxy API (Vercel):** `https://kartarperbun.vercel.app` (Project ID `prj_revVgknmnbAz5YKMyRNUw2ZIjy43`, Node.js 26.x, build `node build.js` -> `public/index.html`, proxy serverless `/api/rpc.js` membaca Environment Variable `GAS_WEBAPP_URL`).
- **Berkas Aktif:**
  - `setup.gs` (298 baris) — Schema & Safe Migration 18 sheet + sinkronisasi kunci pengaturan baru (Backup & Retensi Log) tanpa menimpa nilai lama + `SpreadsheetApp.flush()`.
  - `code.gs` (5.202 baris) — Backend API 11 modul + jembatan Hybrid `doPost(e)` ber-allowlist (`getAllowedApiMap_`), Index-Based Column Mapping (`COL`), `getDisplayValues()` + `toNum_()` tangguh, `LockService` + `SpreadsheetApp.flush()`, Modul Keamanan v2.0, Master Customer/Supplier/Barang, Hapus + Auto-Rollback, Backup/Restore Harian (`DriveApp` + `ScriptApp`), serta Log Aktivitas, Diff Perubahan Anggota, Login/Logout (+ Info Perangkat) & Retensi Auto/Manual Delete (Khusus Admin).
  - `index.html` (1.377 baris), `css.html` (1.253 baris), `js.html` (5.281 baris) — Single Source of Truth UI untuk GAS maupun Vercel (dual-mode `callServer()`: otomatis pilih `google.script.run` di GAS atau `POST /api/rpc` di Vercel).
  - `build.js`, `api/rpc.js`, `package.json`, `vercel.json` — Pipeline build statis + Serverless Proxy + HTTP Security Headers untuk Vercel.

## 2. Skema Kolom Database Terkini (Index-Based 0-Based `COL` — 18 Sheet)
| Nama Sheet | Indeks Kolom (`0` s.d. akhir) |
| :--- | :--- |
| `Pengaturan` | `0:Kunci`, `1:Nilai`, `2:Keterangan` *(termasuk kunci `BACKUP_*`, `LOG_AKTIVITAS_RETENTION_DAYS`, & `LOG_AKTIVITAS_MAX_ROWS`)* |
| `Anggota` | `0:IdAnggota`, `1:NamaLengkap`, `2:NoHp`, `3:Pin (SHA256$...)`, `4:Peran`, `5:Jabatan`, `6:TotalPoin`, `7:Status`, `8:TanggalGabung`, `9:FotoProfil`, `10:TanggalLahir`, `11:Alamat`, `12:Email`, `13:AkunIg`, `14:AkunTiktok`, `15:AkunYt`, `16:AkunFb` |
| `Event` | `0:IdEvent`, `1:JudulEvent`, `2:Kategori`, `3:Tanggal`, `4:Waktu`, `5:Lokasi`, `6:Deskripsi`, `7:Kuota`, `8:PoinReward`, `9:KodeAbsensi`, `10:Status` |
| `AbsensiEvent` | `0:IdAbsensi`, `1:IdEvent`, `2:IdAnggota`, `3:NamaAnggota`, `4:StatusKehadiran`, `5:WaktuDaftar`, `6:WaktuHadir` |
| `ProdukUsaha` | `0:IdProduk`, `1:NamaProduk`, `2:TipeProgram`, `3:Kategori`, `4:HargaJual`, `5:ModalHpp`, `6:Stok`, `7:PersenKomisiAnggota`, `8:PersenKomisiKas`, `9:LinkReferensi`, `10:NoWaAdmin`, `11:Deskripsi`, `12:Status`, `13:IdSupplier`, `14:NamaSupplier`, `15:SkuKode`, `16:Satuan` |
| `TransaksiUsaha` | `0:IdTransaksi`, `1:Tanggal`, `2:IdAnggota`, `3:NamaAnggota`, `4:SumberPlatform`, `5:JenisTransaksi`, `6:IdProduk`, `7:NamaProduk`, `8:Qty`, `9:TotalOmzet`, `10:ModalDanBiaya`, `11:ProfitBersih`, `12:BagianAnggota`, `13:BagianKas`, `14:LinkBukti`, `15:Catatan`, `16:StatusVerifikasi`, `17:Verifikator`, `18:WaktuVerifikasi`, `19:IdCustomer`, `20:NamaCustomer`, `21:IdSupplier`, `22:NamaSupplier` |
| `IdeKegiatan` | `0:IdIde`, `1:JudulIde`, `2:Kategori`, `3:Deskripsi`, `4:IdPengusul`, `5:NamaPengusul`, `6:JumlahVote`, `7:Status`, `8:TanggalBuat` |
| `VoteIde` | `0:IdVote`, `1:IdIde`, `2:IdAnggota`, `3:WaktuVote` |
| `KasOrganisasi` | `0:IdKas`, `1:Tanggal`, `2:Tipe`, `3:Kategori`, `4:Keterangan`, `5:Nominal`, `6:Pencatat`, `7:IdAnggota` |
| `LogPoin` | `0:IdLog`, `1:IdAnggota`, `2:Aktivitas`, `3:PerubahanPoin`, `4:Waktu` |
| `Arisan` | `0:IdArisan`, `1:Periode`, `2:IdAnggota`, `3:NamaAnggota`, `4:Nominal`, `5:StatusBayar`, `6:StatusMenang`, `7:TanggalCatat`, `8:Catatan` |
| `SetorKonten` | `0:IdKonten`, `1:Tanggal`, `2:IdAnggota`, `3:NamaAnggota`, `4:Platform`, `5:Kategori`, `6:JudulKonten`, `7:LinkVideo`, `8:StatusVerifikasi`, `9:PoinDiberikan`, `10:Verifikator`, `11:WaktuVerifikasi` |
| `TugasKatar` | `0:IdTugas`, `1:JudulTugas`, `2:Kategori`, `3:Deskripsi`, `4:Deadline`, `5:PoinReward`, `6:Status` |
| `PenyerahanTugas` | `0:IdSerah`, `1:IdTugas`, `2:IdAnggota`, `3:NamaAnggota`, `4:LinkBukti`, `5:Catatan`, `6:StatusVerifikasi`, `7:PoinDiberikan`, `8:WaktuKirim`, `9:Verifikator` |
| `MasterCustomer` | `0:IdCustomer`, `1:NamaCustomer`, `2:NoHp`, `3:Alamat`, `4:PlatformAsal`, `5:Catatan`, `6:Status`, `7:TanggalBuat` |
| `MasterSupplier` | `0:IdSupplier`, `1:NamaSupplier`, `2:KontakPic`, `3:NoHp`, `4:Alamat`, `5:KategoriPasokan`, `6:LinkToko`, `7:Catatan`, `8:Status`, `9:TanggalBuat` |
| `LogKeamanan` | `0:IdLog`, `1:Waktu`, `2:IdAnggota`, `3:NamaAnggota`, `4:Aksi`, `5:Level`, `6:Detail` |
| `LogAktivitas` | `0:IdAktivitas`, `1:Waktu`, `2:IdPelaku`, `3:NamaPelaku`, `4:Modul`, `5:Aksi`, `6:IdTarget`, `7:NamaTarget`, `8:RingkasanPerubahan` |

## 3. Logika Bisnis, Keamanan & Formula Hitung yang Berlaku Saat Ini
- **Keamanan Autentikasi & Input (Portal v2.0 Security Shield):**
  - PIN di-hash dengan **SHA-256 + Server Salt** (disimpan di `ScriptProperties` kunci `KATAR_SEC_SALT`). PIN polos lama otomatis di-upgrade ke `SHA256$...` saat pengguna login berhasil.
  - Login menghasilkan **Session Token acak** (`CacheService`, masa aktif 6 jam sliding) sehingga browser tidak pernah menyimpan PIN mentah; klik Keluar langsung mencabut token (`logoutMember`).
  - **Brute-Force Guard:** 5x salah PIN berturut-turut memblokir percobaan login selama 15 menit dan dicatat di `LogKeamanan`.
  - **Sanitasi & Filter Link:** `sanitizeCell_()` mencegah Google Sheets Formula Injection; `validateSafeUrl_()` menolak protokol `javascript:`/`data:`/`vbscript:` dan ekstensi executable berbahaya (`.exe`, `.apk`, `.bat`, `.msi`, dll).
  - **Idle Auto-Logout:** Otomatis keluar setelah 30 menit tanpa aktivitas di layar.
- **Profit, Bagi Hasil & Auto-Rollback Transaksi (`submitTransaksiUsaha` / `deleteTransaksiUsaha`):**
  - Default rasio eksternal: `70%` Anggota / `30%` Kas (dapat dioverride `persenKasCustom`). Produk katalog mengikuti rasio produk & otomatis membawa referensi `IdSupplier`/`NamaSupplier` serta opsional `IdCustomer`/`NamaCustomer`.
  - `ProfitBersih = max(0, TotalOmzet - ModalDanBiaya)`, `BagianAnggota = round(ProfitBersih * pAnggota / 100)`, `BagianKas = round(ProfitBersih * pKas / 100)`.
  - Saat `Disetujui`: stok produk non-Affiliate berkurang `Qty` (0 -> `Habis`); `BagianKas > 0` dicatat ke `KasOrganisasi`; anggota mendapat `POIN_TRANSAKSI` (default `15`).
  - **Saat Dihapus (`deleteTransaksiUsaha`):** Admin dapat menghapus semua status (anggota hanya miliknya yang `Menunggu ACC`). Jika status `Disetujui`, sistem menjalankan **Auto-Rollback** (kembalikan stok non-Affiliate `+Qty`, hapus/buat jurnal balik `KasOrganisasi`, tarik kembali `POIN_TRANSAKSI` + catat `LogPoin`).
- **Log Aktivitas, Perubahan Anggota & Riwayat Login/Logout (`MODUL 11` — Khusus Admin):**
  - 100% dikunci khusus Admin di backend (`verifyUser_(auth, true)`) maupun frontend (menu `menuAktivitasBtn` & guard `navigateTo`).
  - Mencatat otomatis: `Login & Logout` (+ **Info Perangkat** HP/PC & nama lengkap asli, bedakan `LOGOUT_MANUAL` vs `LOGOUT_OTOMATIS`), `Perubahan Anggota` (**Diff Sebelum -> Sesudah** tanpa membocorkan PIN), serta aktivitas operasional lintas modul.
  - **Hemat Memori (Auto-Delete & Manual Delete):** Auto-delete berjalan harian setelah `runScheduledDailyBackup()` berdasarkan `LOG_AKTIVITAS_RETENTION_DAYS` (default 90 hari) & `LOG_AKTIVITAS_MAX_ROWS` (default 2.000 baris), plus hapus manual ber-**PIN Admin** yang dicatat ke `LogKeamanan` (`CLEANUP_ACTIVITY_LOG`).
- **Backup & Restore Otomatis Harian (`MODUL 10`):**
  - Trigger harian `runScheduledDailyBackup` mengekspor seluruh 18 sheet ke file `.json` ber-checksum SHA-256 di folder Drive `Backup Portal Karang Taruna` dengan retensi otomatis (default 30 arsip terbaru), dilanjutkan auto-cleanup log aktivitas lama.
  - Restore (dari Drive atau upload `.json` lokal) wajib konfirmasi ulang **PIN Admin**, memverifikasi checksum, dan otomatis membuat **Pre-Restore Emergency Snapshot** sebelum menimpa data (sheet `LogKeamanan` dipertahankan).
- **Lencana (Badge) & 3 Peringkat Leaderboard (`getLeaderboardData`):**
  - Badge: `>= 300` Bintang Karang Taruna, `>= 150` Motor Organisasi, `>= 50` Penggerak Aktif, `< 50` Anggota Baru.
  - `teraktif`: `TotalPoin` tertinggi | `profitTertinggi`: `ProfitBersih` disetujui tertinggi | `terbaik`: `totalPoin + Math.floor(totalProfit / 10000)`.
- **Pengelompokan Kas Khusus (`getKasOrganisasi`):**
  - Donatur & Event (`Masuk` kategori `Donatur`/`Donasi`/`Pemasukan Event`), Wirausaha Anggota (`Masuk` kategori `Wirausaha Anggota`/`Profit Usaha & Affiliate`), Iuran bulan berjalan (`Masuk` kategori diawali `iuran`).

## 4. Log Pembaruan Resmi
- **2026-12-08 — Alat Migrasi Aman Spreadsheet Lama (`setup.gs`):**
  - Menambahkan menu Google Sheets **`Portal Karang Taruna -> Impor Data dari Spreadsheet Lama (v1.9 -> v2.1)`** (`importDariSpreadsheetLamaPrompt` & `importDariSpreadsheetLamaById`) yang membaca Spreadsheet 1 secara *read-only* via `getDisplayValues()`, mengunci format teks `@` pada `NoHp`/`Pin`/`TanggalLahir`, melakukan *smart-merge* `Pengaturan`, menyesuaikan jumlah kolom baru v2.1 otomatis, dan membuat backup darurat sebelum menimpa Spreadsheet 2.
- **2026-12-08 — Hybrid Deployment GitHub + Vercel (`https://kartarperbun.vercel.app`):**
  - Menambahkan `doPost(e)` ber-allowlist di `code.gs` & dual-mode `callServer()` di `js.html` agar 100% kompatibel berjalan native di Google Apps Script maupun di domain Vercel tanpa banner Google.
  - Menambahkan `build.js`, `api/rpc.js` (Serverless Proxy via `GAS_WEBAPP_URL`), `package.json` (Node 26.x), `vercel.json` (security headers), & `.gitignore`.
  - Push penuh ke GitHub `https://github.com/syalalastudio/kartarperbun` dan deploy produksi ke `https://kartarperbun.vercel.app`.
- **2026-12-08 — Portal v2.1 (Menu Log Aktivitas, Perubahan Anggota, Login/Logout + Perangkat & Auto/Manual Delete):**
  - Menambahkan sheet `LogAktivitas` (9 kolom, ID `ACT-YYYYMM-XXX`, masuk cakupan Backup/Restore).
  - Menambahkan pencatatan otomatis lintas-modul termasuk **Diff Perubahan Data Anggota (Sebelum -> Sesudah)** serta **Riwayat Login & Logout** dengan nama lengkap asli anggota dan **Info Perangkat** (HP Android / iPhone / PC + Browser).
  - Menambahkan menu Admin-Only **`Lainnya -> Log Aktivitas & Perubahan`** (`view-aktivitas`) dengan 3 kartu ringkasan, 3 tab cepat (*Semua Aktivitas*, *Perubahan Data Anggota*, *Riwayat Login & Logout*), filter Modul/Anggota/Bulan, dan pagination backend.
  - Menambahkan manajemen retensi hemat memori: **Auto-Delete** harian (berjalan setelah Backup Harian + batas maksimal baris) dan **Hapus Manual** khusus Admin wajib konfirmasi PIN (dicatat ke `LogKeamanan`).
- **2026-12-07 — Portal v2.0 (Revisi Keamanan, Master Data, Hapus & Backup Harian):**
  - Menambahkan fitur hapus pada Etalase/Master Produk (`deleteProdukUsaha`) & Laporan Transaksi (`deleteTransaksiUsaha` dengan Auto-Rollback stok, kas, dan poin).
  - Menambahkan Data Master Customer (`MasterCustomer`), Master Supplier (`MasterSupplier`), dan perluasan Master Barang/Produk (`ProdukUsaha` + `TransaksiUsaha`) yang terhubung langsung dalam 5 tab di menu **Usaha & Affiliate**.
  - Menerapkan Penguatan Keamanan Web v2.0: SHA-256 PIN + Salt (auto-migrasi), Session Token 6 jam, Brute-Force Lock 5x, Anti-Formula Injection, Filter Link Berbahaya, Auto-Logout Idle 30 menit, dan `LogKeamanan`.
  - Menambahkan menu **Backup, Restore & Keamanan** (`view-backup`) dengan jadwal backup otomatis harian via Trigger ke Google Drive, unduh `.json`, dan restore aman ber-PIN Admin + Pre-Restore Snapshot.
  - Penyelarasan lintas-modul: seluruh `getValues()` beralih ke `getDisplayValues()` + `toNum_()` tangguh, seluruh mutasi ditutup `SpreadsheetApp.flush()`, Safe Preview Mode aktif di `callServer()`, dan seluruh 5 dialog `confirm()`/`prompt()` bawaan browser diganti ke Modal Konfirmasi Kustom (`modalConfirm`).
- **2026-12-07 — Inisialisasi ZettBOT v4.1 (Reverse-PRD):** Aktivasi `ZettBOT.md` & pemetaan awal Portal Karang Taruna v1.9.
