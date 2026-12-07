/**
 * code.gs — Backend Controller & API
 * Portal Karang Taruna Kavling Permata Bunda (RT 15 RW 25)
 *
 * STANDAR REKAYASA:
 * 1. Index-Based Column Mapping (konstanta COL) — kebal perubahan nama header.
 * 2. LockService pada seluruh operasi tulis/mutasi & generator ID sekuensial (MAX + 1).
 * 3. Search, Filter & Pagination dieksekusi murni di backend.
 * 4. Validasi PIN & Peran 100% di server (PIN tidak pernah dikirim ke browser).
 */

var SHEETS = {
  PENGATURAN: 'Pengaturan',
  ANGGOTA: 'Anggota',
  EVENT: 'Event',
  ABSENSI: 'AbsensiEvent',
  PRODUK: 'ProdukUsaha',
  TRANSAKSI: 'TransaksiUsaha',
  IDE: 'IdeKegiatan',
  VOTE: 'VoteIde',
  KAS: 'KasOrganisasi',
  LOG_POIN: 'LogPoin',
  ARISAN: 'Arisan',
  SETOR_KONTEN: 'SetorKonten',
  TUGAS: 'TugasKatar',
  SERAH_TUGAS: 'PenyerahanTugas',
  CUSTOMER: 'MasterCustomer',
  SUPPLIER: 'MasterSupplier',
  LOG_KEAMANAN: 'LogKeamanan',
  LOG_AKTIVITAS: 'LogAktivitas'
};

var COL = {
  PENGATURAN: { KUNCI: 0, NILAI: 1, KETERANGAN: 2 },
  ANGGOTA: {
    ID: 0, NAMA: 1, NO_HP: 2, PIN: 3, PERAN: 4,
    JABATAN: 5, TOTAL_POIN: 6, STATUS: 7, TANGGAL_GABUNG: 8, FOTO_PROFIL: 9,
    TGL_LAHIR: 10, ALAMAT: 11, EMAIL: 12, IG: 13, TIKTOK: 14, YT: 15, FB: 16
  },
  EVENT: {
    ID: 0, JUDUL: 1, KATEGORI: 2, TANGGAL: 3, WAKTU: 4,
    LOKASI: 5, DESKRIPSI: 6, KUOTA: 7, POIN_REWARD: 8, KODE_ABSENSI: 9, STATUS: 10
  },
  ABSENSI: {
    ID: 0, ID_EVENT: 1, ID_ANGGOTA: 2, NAMA_ANGGOTA: 3,
    STATUS: 4, WAKTU_DAFTAR: 5, WAKTU_HADIR: 6
  },
  PRODUK: {
    ID: 0, NAMA: 1, TIPE_PROGRAM: 2, KATEGORI: 3, HARGA_JUAL: 4,
    MODAL_HPP: 5, STOK: 6, PERSEN_ANGGOTA: 7, PERSEN_KAS: 8,
    LINK_REF: 9, NO_WA: 10, DESKRIPSI: 11, STATUS: 12,
    ID_SUPPLIER: 13, NAMA_SUPPLIER: 14, SKU: 15, SATUAN: 16
  },
  TRANSAKSI: {
    ID: 0, TANGGAL: 1, ID_ANGGOTA: 2, NAMA_ANGGOTA: 3, PLATFORM: 4,
    JENIS: 5, ID_PRODUK: 6, NAMA_PRODUK: 7, QTY: 8, TOTAL_OMZET: 9,
    MODAL_BIAYA: 10, PROFIT_BERSIH: 11, BAGIAN_ANGGOTA: 12, BAGIAN_KAS: 13,
    LINK_BUKTI: 14, CATATAN: 15, STATUS: 16, VERIFIKATOR: 17, WAKTU_VERIFIKASI: 18,
    ID_CUSTOMER: 19, NAMA_CUSTOMER: 20, ID_SUPPLIER: 21, NAMA_SUPPLIER: 22
  },
  IDE: {
    ID: 0, JUDUL: 1, KATEGORI: 2, DESKRIPSI: 3, ID_PENGUSUL: 4,
    NAMA_PENGUSUL: 5, JUMLAH_VOTE: 6, STATUS: 7, TANGGAL_BUAT: 8
  },
  VOTE: { ID: 0, ID_IDE: 1, ID_ANGGOTA: 2, WAKTU: 3 },
  KAS: {
    ID: 0, TANGGAL: 1, TIPE: 2, KATEGORI: 3,
    KETERANGAN: 4, NOMINAL: 5, PENCATAT: 6, ID_ANGGOTA: 7
  },
  LOG_POIN: {
    ID: 0, ID_ANGGOTA: 1, AKTIVITAS: 2, PERUBAHAN_POIN: 3, WAKTU: 4
  },
  ARISAN: {
    ID: 0, PERIODE: 1, ID_ANGGOTA: 2, NAMA_ANGGOTA: 3, NOMINAL: 4,
    STATUS_BAYAR: 5, STATUS_MENANG: 6, TANGGAL_CATAT: 7, CATATAN: 8
  },
  SETOR_KONTEN: {
    ID: 0, TANGGAL: 1, ID_ANGGOTA: 2, NAMA_ANGGOTA: 3, PLATFORM: 4,
    KATEGORI: 5, JUDUL: 6, LINK_VIDEO: 7, STATUS: 8, POIN: 9,
    VERIFIKATOR: 10, WAKTU_VERIFIKASI: 11
  },
  TUGAS: {
    ID: 0, JUDUL: 1, KATEGORI: 2, DESKRIPSI: 3, DEADLINE: 4, POIN: 5, STATUS: 6
  },
  SERAH_TUGAS: {
    ID: 0, ID_TUGAS: 1, ID_ANGGOTA: 2, NAMA_ANGGOTA: 3, LINK_BUKTI: 4,
    CATATAN: 5, STATUS: 6, POIN: 7, WAKTU_KIRIM: 8, VERIFIKATOR: 9
  },
  CUSTOMER: {
    ID: 0, NAMA: 1, NO_HP: 2, ALAMAT: 3, PLATFORM_ASAL: 4,
    CATATAN: 5, STATUS: 6, TANGGAL_BUAT: 7
  },
  SUPPLIER: {
    ID: 0, NAMA: 1, KONTAK_PIC: 2, NO_HP: 3, ALAMAT: 4,
    KATEGORI: 5, LINK_TOKO: 6, CATATAN: 7, STATUS: 8, TANGGAL_BUAT: 9
  },
  LOG_KEAMANAN: {
    ID: 0, WAKTU: 1, ID_ANGGOTA: 2, NAMA_ANGGOTA: 3, AKSI: 4, LEVEL: 5, DETAIL: 6
  },
  LOG_AKTIVITAS: {
    ID: 0, WAKTU: 1, ID_PELAKU: 2, NAMA_PELAKU: 3, MODUL: 4,
    AKSI: 5, ID_TARGET: 6, NAMA_TARGET: 7, RINGKASAN: 8
  }
};

function doGet() {
  var template = HtmlService.createTemplateFromFile('index');
  return template.evaluate()
    .setTitle('Karang Taruna Kavling Permata Bunda - RT 15 RW 25')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// ============================================================================
// HYBRID WEB API BRIDGE (UNTUK FRONTEND VERCEL: kartarperbun.vercel.app)
// ============================================================================

function getAllowedApiMap_() {
  return {
    getPublicBranding: getPublicBranding,
    loginMember: loginMember,
    logoutMember: logoutMember,
    registerNewMember: registerNewMember,
    getInitialAppData: getInitialAppData,
    getDashboardSummary: getDashboardSummary,
    pinDashboardItem: pinDashboardItem,
    getEvents: getEvents,
    saveEvent: saveEvent,
    deleteEvent: deleteEvent,
    registerEvent: registerEvent,
    attendEvent: attendEvent,
    getProdukUsaha: getProdukUsaha,
    getUsahaMasterChoices: getUsahaMasterChoices,
    saveProdukUsaha: saveProdukUsaha,
    deleteProdukUsaha: deleteProdukUsaha,
    getTransaksiUsaha: getTransaksiUsaha,
    submitTransaksiUsaha: submitTransaksiUsaha,
    deleteTransaksiUsaha: deleteTransaksiUsaha,
    verifyTransaksiUsaha: verifyTransaksiUsaha,
    getLeaderboardData: getLeaderboardData,
    getIdeKegiatan: getIdeKegiatan,
    submitIde: submitIde,
    voteIde: voteIde,
    saveIde: saveIde,
    deleteIde: deleteIde,
    promoteIdeToEvent: promoteIdeToEvent,
    updateIdeStatus: updateIdeStatus,
    getKasOrganisasi: getKasOrganisasi,
    saveKas: saveKas,
    getAnggotaList: getAnggotaList,
    verifyMemberRegistration: verifyMemberRegistration,
    updateMyProfilePhoto: updateMyProfilePhoto,
    updateMyProfile: updateMyProfile,
    saveAnggota: saveAnggota,
    deleteAnggota: deleteAnggota,
    adjustMemberPoints: adjustMemberPoints,
    resetAllMemberPoints: resetAllMemberPoints,
    savePengaturan: savePengaturan,
    getArisanList: getArisanList,
    saveArisanEntry: saveArisanEntry,
    toggleArisanBayar: toggleArisanBayar,
    drawArisanWinner: drawArisanWinner,
    getSetorKonten: getSetorKonten,
    submitSetorKonten: submitSetorKonten,
    verifySetorKonten: verifySetorKonten,
    getTugasList: getTugasList,
    saveTugas: saveTugas,
    submitTugas: submitTugas,
    verifySerahTugas: verifySerahTugas,
    getMyPointLogs: getMyPointLogs,
    getReportData: getReportData,
    generateReportPdf: generateReportPdf,
    getMasterCustomer: getMasterCustomer,
    saveMasterCustomer: saveMasterCustomer,
    deleteMasterCustomer: deleteMasterCustomer,
    getMasterSupplier: getMasterSupplier,
    saveMasterSupplier: saveMasterSupplier,
    deleteMasterSupplier: deleteMasterSupplier,
    getBackupStatusAndList: getBackupStatusAndList,
    configureAutoBackup: configureAutoBackup,
    runManualBackupNow: runManualBackupNow,
    downloadBackupJson: downloadBackupJson,
    deleteBackupFile: deleteBackupFile,
    restoreFromDriveBackup: restoreFromDriveBackup,
    restoreFromUploadedJson: restoreFromUploadedJson,
    getActivityLogs: getActivityLogs,
    saveActivityRetentionConfig: saveActivityRetentionConfig,
    cleanupActivityLogs: cleanupActivityLogs
  };
}

function doPost(e) {
  try {
    var raw = (e && e.postData && e.postData.contents) ? String(e.postData.contents) : '';
    if (!raw) {
      return ContentService.createTextOutput(JSON.stringify({
        ok: false,
        error: 'Payload kosong.'
      })).setMimeType(ContentService.MimeType.JSON);
    }
    var req = JSON.parse(raw);
    var fnName = cleanStr_(req.fn);
    var args = Array.isArray(req.args) ? req.args : [];
    var allowMap = getAllowedApiMap_();
    if (!fnName || !allowMap.hasOwnProperty(fnName) || typeof allowMap[fnName] !== 'function') {
      return ContentService.createTextOutput(JSON.stringify({
        ok: false,
        error: 'Fungsi API tidak diizinkan: ' + fnName
      })).setMimeType(ContentService.MimeType.JSON);
    }
    var result = allowMap[fnName].apply(null, args);
    return ContentService.createTextOutput(JSON.stringify({
      ok: true,
      result: result
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      ok: false,
      error: (err && err.message) ? String(err.message) : String(err)
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function include(filename) {
  try {
    return HtmlService.createHtmlOutputFromFile(filename).getContent();
  } catch (e) {
    return HtmlService.createHtmlOutputFromFile(filename + '.html').getContent();
  }
}

// ============================================================================
// HELPER UTILITAS DATABASE & KEAMANAN
// ============================================================================

var AUTO_SETUP_TRIED_ = false;

function getSheet_(name) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error('Script belum terhubung ke Google Sheets. Buka Google Sheets -> Ekstensi -> Apps Script.');
  }
  var sheet = ss.getSheetByName(name);
  if (!sheet && !AUTO_SETUP_TRIED_ && typeof setupDatabase === 'function') {
    AUTO_SETUP_TRIED_ = true;
    setupDatabase();
    sheet = ss.getSheetByName(name);
  }
  if (!sheet) {
    throw new Error('Sheet "' + name + '" belum ada. Jalankan setupDatabase() di setup.gs terlebih dahulu.');
  }
  return sheet;
}

function ensureDatabaseReady_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error('Script belum terhubung ke Google Sheets. Buka Google Sheets -> Ekstensi -> Apps Script.');
  }
  var shProd = ss.getSheetByName(SHEETS.PRODUK);
  var shTrx = ss.getSheetByName(SHEETS.TRANSAKSI);
  var needsMigrate = !ss.getSheetByName(SHEETS.ANGGOTA) ||
    !ss.getSheetByName(SHEETS.PENGATURAN) ||
    !ss.getSheetByName(SHEETS.CUSTOMER) ||
    !ss.getSheetByName(SHEETS.SUPPLIER) ||
    !ss.getSheetByName(SHEETS.LOG_KEAMANAN) ||
    !ss.getSheetByName(SHEETS.LOG_AKTIVITAS) ||
    !shProd || shProd.getLastColumn() < 17 ||
    !shTrx || shTrx.getLastColumn() < 23;

  if (needsMigrate) {
    var lock = LockService.getScriptLock();
    lock.waitLock(15000);
    try {
      if (typeof setupDatabase === 'function') {
        AUTO_SETUP_TRIED_ = true;
        setupDatabase();
      }
    } finally {
      try { SpreadsheetApp.flush(); } catch (eF) {}
      lock.releaseLock();
    }
  }
}

function readRows_(sheetName) {
  var sheet = getSheet_(sheetName);
  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();
  if (lastRow <= 1 || lastCol === 0) return [];
  return sheet.getRange(2, 1, lastRow - 1, lastCol).getDisplayValues();
}

function nowJakarta_() {
  return Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss');
}

function todayJakarta_() {
  return Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd');
}

function cleanStr_(val) {
  if (val === null || val === undefined) return '';
  return String(val).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
}

function sanitizeCell_(val) {
  var s = cleanStr_(val);
  if (!s) return '';
  var first = s.charAt(0);
  if (first === '=' || first === '@' || first === '\t' || first === '\r') {
    return "'" + s;
  }
  if ((first === '+' || first === '-') && !/^[+-]?\d+(\.\d+)?$/.test(s)) {
    return "'" + s;
  }
  return s;
}

function validateSafeUrl_(rawUrl, allowEmpty) {
  var s = cleanStr_(rawUrl);
  if (!s) {
    if (allowEmpty !== false) return '';
    throw new Error('Link URL wajib diisi.');
  }
  var lower = s.toLowerCase();
  if (lower.indexOf('javascript:') === 0 || lower.indexOf('data:') === 0 ||
      lower.indexOf('vbscript:') === 0 || lower.indexOf('file:') === 0) {
    throw new Error('Link URL tidak aman (protokol terlarang ditolak oleh sistem keamanan).');
  }
  if (lower.indexOf('https://') !== 0 && lower.indexOf('http://') !== 0) {
    throw new Error('Link URL wajib diawali https:// atau http://.');
  }
  var cleanPath = lower.split('?')[0].split('#')[0];
  var blockedExt = ['.exe', '.apk', '.bat', '.cmd', '.msi', '.scr', '.vbs', '.ps1', '.sh', '.dll', '.jar', '.com', '.pif'];
  for (var i = 0; i < blockedExt.length; i++) {
    if (cleanPath.length >= blockedExt[i].length &&
        cleanPath.substring(cleanPath.length - blockedExt[i].length) === blockedExt[i]) {
      throw new Error('Link mengarah ke file berbahaya (' + blockedExt[i] + ') dan diblokir demi keamanan.');
    }
  }
  return s;
}

function toNum_(val) {
  if (typeof val === 'number') return isNaN(val) ? 0 : val;
  if (val === null || val === undefined) return 0;
  var s = String(val).trim();
  if (!s) return 0;
  if (/^-?\d+$/.test(s)) return parseInt(s, 10);
  s = s.replace(/Rp\.?/gi, '').replace(/\s+/g, '');
  var lastComma = s.lastIndexOf(',');
  var lastDot = s.lastIndexOf('.');
  if (lastComma > -1 && lastDot > -1) {
    if (lastComma > lastDot) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else {
      s = s.replace(/,/g, '');
    }
  } else if (lastComma > -1) {
    var partsC = s.split(',');
    if (partsC.length === 2 && partsC[1].length <= 2) {
      s = s.replace(',', '.');
    } else {
      s = s.replace(/,/g, '');
    }
  } else if (lastDot > -1) {
    var partsD = s.split('.');
    if (partsD.length > 2 || (partsD.length === 2 && partsD[1].length === 3)) {
      s = s.replace(/\./g, '');
    }
  }
  s = s.replace(/[^0-9.\-]/g, '');
  var n = Number(s);
  return isNaN(n) ? 0 : n;
}

// ============================================================================
// MODUL KEAMANAN: SHA-256 PIN HASHING, SESSION TOKEN, BRUTE-FORCE & AUDIT LOG
// ============================================================================

function getSecuritySalt_() {
  var props = PropertiesService.getScriptProperties();
  var salt = props.getProperty('KATAR_SEC_SALT');
  if (!salt) {
    salt = Utilities.getUuid() + '-' + Utilities.getUuid() + '-' + new Date().getTime();
    props.setProperty('KATAR_SEC_SALT', salt);
  }
  return salt;
}

function sha256Hex_(input) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(input || ''), Utilities.Charset.UTF_8);
  var out = [];
  for (var i = 0; i < bytes.length; i++) {
    var b = (bytes[i] < 0 ? bytes[i] + 256 : bytes[i]).toString(16);
    out.push(b.length === 1 ? '0' + b : b);
  }
  return out.join('');
}

function hashPin_(pin) {
  var p = cleanStr_(pin);
  if (!p) return '';
  if (p.indexOf('SHA256$') === 0) return p;
  return 'SHA256$' + sha256Hex_(getSecuritySalt_() + '|PIN|' + p);
}

function constantTimeEq_(a, b) {
  var sa = String(a || '');
  var sb = String(b || '');
  if (sa.length !== sb.length) return false;
  var diff = 0;
  for (var i = 0; i < sa.length; i++) {
    diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  }
  return diff === 0;
}

function verifyPinMatch_(storedPin, inputPin) {
  var stored = cleanStr_(storedPin);
  var inp = cleanStr_(inputPin);
  if (!stored || !inp) return { matched: false, needsUpgrade: false };
  if (stored.indexOf('SHA256$') === 0) {
    return { matched: constantTimeEq_(stored, hashPin_(inp)), needsUpgrade: false };
  }
  return { matched: constantTimeEq_(stored, inp), needsUpgrade: true };
}

function createSessionToken_(idAnggota) {
  var raw = Utilities.getUuid() + ':' + idAnggota + ':' + new Date().getTime() + ':' + Math.random();
  var token = sha256Hex_(raw);
  var cache = CacheService.getScriptCache();
  cache.put('SESS_' + token, cleanStr_(idAnggota), 21600); // 6 jam
  return token;
}

function validateSessionToken_(idAnggota, token) {
  var t = cleanStr_(token);
  var id = cleanStr_(idAnggota);
  if (!t || !id || t.length < 32) return false;
  var cache = CacheService.getScriptCache();
  var owner = cache.get('SESS_' + t);
  if (owner && constantTimeEq_(owner, id)) {
    cache.put('SESS_' + t, id, 21600); // sliding refresh 6 jam
    return true;
  }
  return false;
}

function revokeSessionToken_(token) {
  var t = cleanStr_(token);
  if (!t) return;
  try {
    CacheService.getScriptCache().remove('SESS_' + t);
  } catch (e) {}
}

function checkLoginRateLimit_(identKey) {
  var key = 'RL_' + sha256Hex_(cleanStr_(identKey).toLowerCase()).substring(0, 24);
  var cache = CacheService.getScriptCache();
  var raw = cache.get(key);
  if (!raw) return { blocked: false, attempts: 0 };
  try {
    var obj = JSON.parse(raw);
    if (obj && obj.count >= 5) {
      return { blocked: true, attempts: obj.count };
    }
    return { blocked: false, attempts: obj ? obj.count : 0 };
  } catch (e) {
    return { blocked: false, attempts: 0 };
  }
}

function recordFailedLogin_(identKey) {
  var key = 'RL_' + sha256Hex_(cleanStr_(identKey).toLowerCase()).substring(0, 24);
  var cache = CacheService.getScriptCache();
  var count = 1;
  try {
    var raw = cache.get(key);
    if (raw) {
      var obj = JSON.parse(raw);
      count = (obj && obj.count ? obj.count : 0) + 1;
    }
  } catch (e) {}
  cache.put(key, JSON.stringify({ count: count, lastAt: nowJakarta_() }), 900); // 15 menit
  return count;
}

function clearFailedLogin_(identKey) {
  var key = 'RL_' + sha256Hex_(cleanStr_(identKey).toLowerCase()).substring(0, 24);
  try {
    CacheService.getScriptCache().remove(key);
  } catch (e) {}
}

function writeSecurityLog_(idAnggota, namaAnggota, aksi, level, detail) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (!ss) return;
    var sheet = ss.getSheetByName(SHEETS.LOG_KEAMANAN);
    if (!sheet) return;
    var idLog = generateNextId_(sheet, COL.LOG_KEAMANAN.ID, 'SEC');
    sheet.appendRow([
      idLog,
      nowJakarta_(),
      sanitizeCell_(idAnggota || 'SYSTEM'),
      sanitizeCell_(namaAnggota || 'Sistem'),
      sanitizeCell_(aksi || 'INFO'),
      sanitizeCell_(level || 'INFO'),
      sanitizeCell_(detail || '')
    ]);
  } catch (e) {
    // Jangan blokir proses utama jika log gagal ditulis
  }
}

function writeActivityLog_(idPelaku, namaPelaku, modul, aksi, idTarget, namaTarget, ringkasan) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    if (!ss) return;
    var sheet = ss.getSheetByName(SHEETS.LOG_AKTIVITAS);
    if (!sheet) return;
    var idAct = generateNextId_(sheet, COL.LOG_AKTIVITAS.ID, 'ACT');
    sheet.appendRow([
      idAct,
      nowJakarta_(),
      sanitizeCell_(idPelaku || 'SYSTEM'),
      sanitizeCell_(namaPelaku || 'Sistem'),
      sanitizeCell_(modul || 'Pengaturan & Sistem'),
      sanitizeCell_(aksi || 'AKTIVITAS'),
      sanitizeCell_(idTarget || '-'),
      sanitizeCell_(namaTarget || '-'),
      sanitizeCell_(ringkasan || '')
    ]);
    // Pemangkasan ringan otomatis jika baris melebihi batas maksimal (hemat memori)
    var settings = getSettingsMap_();
    var maxRows = Math.max(200, Math.min(10000, toNum_(settings.LOG_AKTIVITAS_MAX_ROWS) || 2000));
    var curDataRows = sheet.getLastRow() - 1;
    if (curDataRows > maxRows + 50) {
      var excess = curDataRows - maxRows;
      sheet.deleteRows(2, excess);
    }
  } catch (e) {
    // Jangan blokir proses utama jika log aktivitas gagal ditulis
  }
}

function buildMemberDiff_(oldRow, newVals17, pinChanged) {
  var labels = [
    { idx: COL.ANGGOTA.NAMA, label: 'Nama' },
    { idx: COL.ANGGOTA.NO_HP, label: 'No. HP' },
    { idx: COL.ANGGOTA.PERAN, label: 'Peran' },
    { idx: COL.ANGGOTA.JABATAN, label: 'Jabatan' },
    { idx: COL.ANGGOTA.TOTAL_POIN, label: 'Poin' },
    { idx: COL.ANGGOTA.STATUS, label: 'Status' },
    { idx: COL.ANGGOTA.TGL_LAHIR, label: 'Tgl Lahir' },
    { idx: COL.ANGGOTA.ALAMAT, label: 'Alamat' },
    { idx: COL.ANGGOTA.EMAIL, label: 'Email' },
    { idx: COL.ANGGOTA.IG, label: 'IG' },
    { idx: COL.ANGGOTA.TIKTOK, label: 'TikTok' },
    { idx: COL.ANGGOTA.YT, label: 'YouTube' },
    { idx: COL.ANGGOTA.FB, label: 'Facebook' }
  ];
  var diffs = [];
  for (var i = 0; i < labels.length; i++) {
    var it = labels[i];
    var ov = cleanStr_(oldRow[it.idx]);
    var nv = cleanStr_(newVals17[it.idx]);
    if (ov !== nv) {
      diffs.push(it.label + ': "' + (ov || '-') + '" -> "' + (nv || '-') + '"');
    }
  }
  var oldFoto = cleanStr_(oldRow[COL.ANGGOTA.FOTO_PROFIL]);
  var newFoto = cleanStr_(newVals17[COL.ANGGOTA.FOTO_PROFIL]);
  if (oldFoto !== newFoto) {
    diffs.push(newFoto ? (oldFoto ? 'Foto profil diganti' : 'Foto profil ditambahkan') : 'Foto profil dihapus');
  }
  if (pinChanged) {
    diffs.push('PIN keamanan diperbarui (terenkripsi)');
  }
  return diffs.length > 0 ? diffs.join(' | ') : 'Data disimpan tanpa perubahan nilai';
}

function autoCleanupActivityLogs_() {
  try {
    var settings = getSettingsMap_();
    var retDays = Math.max(7, Math.min(365, toNum_(settings.LOG_AKTIVITAS_RETENTION_DAYS) || 90));
    var maxRows = Math.max(200, Math.min(10000, toNum_(settings.LOG_AKTIVITAS_MAX_ROWS) || 2000));
    var sheet = getSheet_(SHEETS.LOG_AKTIVITAS);
    var lastRow = sheet.getLastRow();
    if (lastRow <= 1) return 0;

    var cutoffDate = new Date(new Date().getTime() - (retDays * 24 * 60 * 60 * 1000));
    var cutoffStr = Utilities.formatDate(cutoffDate, 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss');
    var rows = sheet.getRange(2, 1, lastRow - 1, 9).getDisplayValues();
    var kept = [];
    for (var i = 0; i < rows.length; i++) {
      var w = cleanStr_(rows[i][COL.LOG_AKTIVITAS.WAKTU]);
      if (!w || w >= cutoffStr) {
        kept.push(rows[i]);
      }
    }
    if (kept.length > maxRows) {
      kept = kept.slice(kept.length - maxRows);
    }
    var removed = rows.length - kept.length;
    if (removed > 0) {
      sheet.getRange(2, 1, lastRow - 1, 9).clearContent();
      if (kept.length > 0) {
        sheet.getRange(2, 1, kept.length, 9).setValues(kept);
      }
      SpreadsheetApp.flush();
    }
    return removed;
  } catch (e) {
    return 0;
  }
}

function normalizePhone_(phone) {
  var digits = cleanStr_(phone).replace(/[^0-9]/g, '');
  if (digits.indexOf('62') === 0) {
    digits = '0' + digits.substring(2);
  } else if (digits.indexOf('8') === 0) {
    digits = '0' + digits;
  }
  return digits;
}

function generateNextId_(sheet, idColIndex, prefix) {
  var ym = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyyMM');
  var base = prefix + '-' + ym + '-';
  var lastRow = sheet.getLastRow();
  var maxSeq = 0;

  if (lastRow > 1) {
    var vals = sheet.getRange(2, idColIndex + 1, lastRow - 1, 1).getDisplayValues();
    for (var i = 0; i < vals.length; i++) {
      var id = cleanStr_(vals[i][0]);
      if (id.indexOf(base) === 0) {
        var numPart = parseInt(id.substring(base.length), 10);
        if (!isNaN(numPart) && numPart > maxSeq) {
          maxSeq = numPart;
        }
      }
    }
  }

  var nextNum = maxSeq + 1;
  var padded = ('000' + nextNum).slice(-3);
  if (nextNum >= 1000) padded = String(nextNum);
  return base + padded;
}

function getBadgeForPoints_(points) {
  var p = toNum_(points);
  if (p >= 300) return 'Bintang Karang Taruna';
  if (p >= 150) return 'Motor Organisasi';
  if (p >= 50) return 'Penggerak Aktif';
  return 'Anggota Baru';
}

function getSettingsMap_() {
  var rows = readRows_(SHEETS.PENGATURAN);
  var map = {
    NAMA_ORGANISASI: 'Karang Taruna Kavling Permata Bunda',
    WILAYAH: 'RT 15 RW 25',
    NO_WA_ADMIN: '6281234567890',
    LOGO_URL: '',
    POIN_TRANSAKSI: 15,
    POIN_KONTEN: 10,
    POIN_IDE: 5,
    POIN_VOTE: 2,
    LINK_TIKTOK: 'https://www.tiktok.com/',
    LINK_IG: 'https://www.instagram.com/',
    LINK_YT: 'https://www.youtube.com/',
    LINK_FB: 'https://www.facebook.com/',
    LINK_SHOPEE: 'https://shopee.co.id/',
    LINK_TOKOPEDIA: 'https://www.tokopedia.com/',
    PINNED_EVENT_ID: '',
    PINNED_PRODUK_ID: '',
    AGENDA_PENTING: '',
    BACKUP_AUTO_ENABLED: 'TIDAK',
    BACKUP_HOUR: '2',
    BACKUP_RETENTION_DAYS: '30',
    BACKUP_FOLDER_ID: '',
    BACKUP_LAST_RUN: '',
    LOG_AKTIVITAS_RETENTION_DAYS: '90',
    LOG_AKTIVITAS_MAX_ROWS: '2000'
  };
  for (var i = 0; i < rows.length; i++) {
    var key = cleanStr_(rows[i][COL.PENGATURAN.KUNCI]);
    if (key) {
      map[key] = rows[i][COL.PENGATURAN.NILAI];
    }
  }
  return map;
}

function hasExplicitAdmin_(rows) {
  for (var i = 0; i < rows.length; i++) {
    if (cleanStr_(rows[i][COL.ANGGOTA.STATUS]) === 'Aktif' &&
        cleanStr_(rows[i][COL.ANGGOTA.PERAN]) === 'Admin') {
      return true;
    }
  }
  return false;
}

function isRowAdmin_(row, hasExplicitAdmin) {
  var peran = cleanStr_(row[COL.ANGGOTA.PERAN]);
  if (peran === 'Admin') return true;
  if (!hasExplicitAdmin && peran === 'Pengurus') return true;
  return false;
}

function mapUserFromRow_(row, hasExplicitAdmin) {
  var poin = toNum_(row[COL.ANGGOTA.TOTAL_POIN]);
  var isAdm = isRowAdmin_(row, hasExplicitAdmin !== undefined ? hasExplicitAdmin : true);
  return {
    id: cleanStr_(row[COL.ANGGOTA.ID]),
    nama: cleanStr_(row[COL.ANGGOTA.NAMA]),
    noHp: normalizePhone_(row[COL.ANGGOTA.NO_HP]) || cleanStr_(row[COL.ANGGOTA.NO_HP]),
    peran: cleanStr_(row[COL.ANGGOTA.PERAN]),
    isAdmin: isAdm,
    jabatan: cleanStr_(row[COL.ANGGOTA.JABATAN]),
    totalPoin: poin,
    badge: getBadgeForPoints_(poin),
    status: cleanStr_(row[COL.ANGGOTA.STATUS]),
    tanggalGabung: cleanStr_(row[COL.ANGGOTA.TANGGAL_GABUNG]),
    fotoProfil: cleanStr_(row[COL.ANGGOTA.FOTO_PROFIL]),
    tglLahir: cleanStr_(row[COL.ANGGOTA.TGL_LAHIR]),
    alamat: cleanStr_(row[COL.ANGGOTA.ALAMAT]),
    email: cleanStr_(row[COL.ANGGOTA.EMAIL]),
    ig: cleanStr_(row[COL.ANGGOTA.IG]),
    tiktok: cleanStr_(row[COL.ANGGOTA.TIKTOK]),
    yt: cleanStr_(row[COL.ANGGOTA.YT]),
    fb: cleanStr_(row[COL.ANGGOTA.FB])
  };
}

function writeAnggotaRow_(sheet, rowNum, values17) {
  sheet.getRange(rowNum, COL.ANGGOTA.NO_HP + 1).setNumberFormat('@');
  sheet.getRange(rowNum, COL.ANGGOTA.PIN + 1).setNumberFormat('@');
  sheet.getRange(rowNum, COL.ANGGOTA.TGL_LAHIR + 1).setNumberFormat('@');
  sheet.getRange(rowNum, 1, 1, 17).setValues([values17]);
}

function verifyUser_(auth, requireAdmin) {
  if (!auth || !auth.idAnggota || (!auth.token && !auth.pin)) {
    throw new Error('Sesi login tidak valid atau telah berakhir. Silakan masuk kembali.');
  }
  var idTarget = cleanStr_(auth.idAnggota);
  var tokenTarget = cleanStr_(auth.token);
  var pinTarget = cleanStr_(auth.pin);
  var rows = readRows_(SHEETS.ANGGOTA);
  var hasAdmin = hasExplicitAdmin_(rows);

  for (var i = 0; i < rows.length; i++) {
    var row = rows[i];
    if (cleanStr_(row[COL.ANGGOTA.ID]) === idTarget) {
      var stAkun = cleanStr_(row[COL.ANGGOTA.STATUS]);
      if (stAkun === 'Menunggu ACC') {
        throw new Error('Pendaftaran Anda sedang menunggu persetujuan (ACC) Admin.');
      }
      if (stAkun === 'Ditolak') {
        throw new Error('Pendaftaran akun Anda ditolak oleh Admin.');
      }
      if (stAkun !== 'Aktif') {
        throw new Error('Akun Anda sedang nonaktif. Hubungi Admin.');
      }

      var authOk = false;
      if (tokenTarget && validateSessionToken_(idTarget, tokenTarget)) {
        authOk = true;
      } else if (pinTarget) {
        var check = verifyPinMatch_(row[COL.ANGGOTA.PIN], pinTarget);
        authOk = check.matched;
      }
      if (!authOk) {
        throw new Error('Sesi keamanan kedaluwarsa atau PIN tidak cocok. Silakan masuk kembali.');
      }

      var mapped = mapUserFromRow_(row, hasAdmin);
      if (requireAdmin && !mapped.isAdmin) {
        writeSecurityLog_(mapped.id, mapped.nama, 'UNAUTHORIZED_ADMIN_ACCESS', 'WARNING', 'Percobaan akses fungsi Admin tanpa izin.');
        throw new Error('Akses ditolak. Fitur penting dan edit data hanya dapat dilakukan oleh Admin.');
      }
      mapped.rowIndex = i + 2;
      return mapped;
    }
  }
  throw new Error('Akun anggota tidak ditemukan.');
}

function addMemberPoints_(idAnggota, deltaPoin, aktivitas) {
  var sheetAnggota = getSheet_(SHEETS.ANGGOTA);
  var lastRow = sheetAnggota.getLastRow();
  if (lastRow <= 1) return;

  var rows = sheetAnggota.getRange(2, 1, lastRow - 1, 9).getDisplayValues();
  for (var i = 0; i < rows.length; i++) {
    if (cleanStr_(rows[i][COL.ANGGOTA.ID]) === idAnggota) {
      var currentPoin = toNum_(rows[i][COL.ANGGOTA.TOTAL_POIN]);
      var newPoin = Math.max(0, currentPoin + toNum_(deltaPoin));
      sheetAnggota.getRange(i + 2, COL.ANGGOTA.TOTAL_POIN + 1).setValue(newPoin);
      break;
    }
  }

  var sheetLog = getSheet_(SHEETS.LOG_POIN);
  var idLog = generateNextId_(sheetLog, COL.LOG_POIN.ID, 'POI');
  sheetLog.appendRow([idLog, idAnggota, sanitizeCell_(aktivitas), toNum_(deltaPoin), nowJakarta_()]);
}

function paginate_(items, page, limit) {
  var p = Math.max(1, parseInt(page, 10) || 1);
  var lim = Math.max(1, Math.min(50, parseInt(limit, 10) || 10));
  var total = items.length;
  var totalPages = Math.max(1, Math.ceil(total / lim));
  if (p > totalPages) p = totalPages;
  var start = (p - 1) * lim;
  var sliced = items.slice(start, start + lim);
  return {
    items: sliced,
    total: total,
    page: p,
    limit: lim,
    totalPages: totalPages
  };
}

// ============================================================================
// AUTENTIKASI & DATA AWAL
// ============================================================================

function getPublicBranding() {
  ensureDatabaseReady_();
  var settings = getSettingsMap_();
  return {
    success: true,
    settings: {
      NAMA_ORGANISASI: settings.NAMA_ORGANISASI,
      WILAYAH: settings.WILAYAH,
      LOGO_URL: settings.LOGO_URL
    }
  };
}

function loginMember(identifier, pin, deviceInfo) {
  ensureDatabaseReady_();
  var ident = cleanStr_(identifier);
  var identPhone = normalizePhone_(ident);
  var pinStr = cleanStr_(pin);
  var devLabel = sanitizeCell_(deviceInfo) || 'Perangkat tidak diketahui';

  if (!ident || !pinStr) {
    return { success: false, message: 'Masukkan Nomor HP / ID Anggota dan PIN Anda.' };
  }

  var rateKey = identPhone || ident.toUpperCase();
  var rl = checkLoginRateLimit_(rateKey);
  if (rl.blocked) {
    writeSecurityLog_(ident, 'Login Terblokir', 'LOGIN_BLOCKED', 'WARNING', 'Blokir sementara (15 menit) karena 5x percobaan PIN salah pada ' + ident + ' [' + devLabel + ']');
    writeActivityLog_(ident, 'Login Terblokir', 'Login & Logout', 'LOGIN_TERBLOKIR', ident, 'Akses Login', 'Blokir sementara 15 menit (5x salah PIN) • Perangkat: ' + devLabel);
    return { success: false, message: 'Terlalu banyak percobaan PIN salah. Akun dikunci sementara 15 menit demi keamanan.' };
  }

  var rows = readRows_(SHEETS.ANGGOTA);
  var hasAdmin = hasExplicitAdmin_(rows);
  for (var i = 0; i < rows.length; i++) {
    var row = rows[i];
    var rowId = cleanStr_(row[COL.ANGGOTA.ID]).toUpperCase();
    var rowPhone = normalizePhone_(row[COL.ANGGOTA.NO_HP]);
    var rowPin = cleanStr_(row[COL.ANGGOTA.PIN]);

    if (rowId === ident.toUpperCase() || (identPhone && rowPhone === identPhone)) {
      var pinCheck = verifyPinMatch_(rowPin, pinStr);
      if (!pinCheck.matched) {
        var failCount = recordFailedLogin_(rateKey);
        var sisa = Math.max(0, 5 - failCount);
        var rId = cleanStr_(row[COL.ANGGOTA.ID]);
        var rNama = cleanStr_(row[COL.ANGGOTA.NAMA]);
        writeSecurityLog_(rId, rNama, 'LOGIN_FAILED', failCount >= 4 ? 'WARNING' : 'INFO', 'PIN salah ke-' + failCount + ' untuk ' + ident + ' [' + devLabel + ']');
        writeActivityLog_(rId, rNama, 'Login & Logout', 'LOGIN_GAGAL', rId, rNama, 'PIN salah ke-' + failCount + ' • Perangkat: ' + devLabel);
        return {
          success: false,
          message: sisa > 0
            ? 'PIN yang Anda masukkan salah. Sisa percobaan: ' + sisa + 'x.'
            : 'PIN salah 5x berturut-turut. Akun dikunci sementara 15 menit demi keamanan.'
        };
      }
      var stAkun = cleanStr_(row[COL.ANGGOTA.STATUS]);
      if (stAkun === 'Menunggu ACC') {
        return { success: false, message: 'Akun Anda sedang menunggu persetujuan (ACC) Admin.' };
      }
      if (stAkun === 'Ditolak') {
        return { success: false, message: 'Maaf, pendaftaran akun Anda belum disetujui Admin.' };
      }
      if (stAkun !== 'Aktif') {
        return { success: false, message: 'Akun anggota ini berstatus Nonaktif.' };
      }

      // Migrasi otomatis PIN polos lama menjadi SHA-256 + Salt
      if (pinCheck.needsUpgrade) {
        try {
          var sheetAgt = getSheet_(SHEETS.ANGGOTA);
          sheetAgt.getRange(i + 2, COL.ANGGOTA.PIN + 1).setNumberFormat('@').setValue(hashPin_(pinStr));
          SpreadsheetApp.flush();
        } catch (eUpg) {}
      }

      clearFailedLogin_(rateKey);
      var mappedUser = mapUserFromRow_(row, hasAdmin);
      var sessionToken = createSessionToken_(mappedUser.id);
      writeSecurityLog_(mappedUser.id, mappedUser.nama, 'LOGIN_SUCCESS', 'INFO', 'Login berhasil (' + mappedUser.peran + ') [' + devLabel + ']');
      writeActivityLog_(mappedUser.id, mappedUser.nama, 'Login & Logout', 'LOGIN_BERHASIL', mappedUser.id, mappedUser.nama, 'Masuk ke portal sebagai ' + mappedUser.peran + ' • Perangkat: ' + devLabel);
      SpreadsheetApp.flush();
      return {
        success: true,
        user: mappedUser,
        sessionToken: sessionToken
      };
    }
  }
  recordFailedLogin_(rateKey);
  writeSecurityLog_(ident, 'Tidak Dikenal', 'LOGIN_UNKNOWN', 'INFO', 'Percobaan login dengan identitas tidak terdaftar: ' + ident + ' [' + devLabel + ']');
  writeActivityLog_(ident, 'Tidak Dikenal', 'Login & Logout', 'LOGIN_TIDAK_DIKENAL', ident, 'Tidak Terdaftar', 'Percobaan masuk dengan ID/HP tidak terdaftar • Perangkat: ' + devLabel);
  return { success: false, message: 'Nomor HP atau ID Anggota tidak terdaftar.' };
}

function logoutMember(auth, reason, deviceInfo) {
  try {
    if (auth && auth.token) {
      revokeSessionToken_(auth.token);
      var idA = cleanStr_(auth.idAnggota) || 'USER';
      var namaAsli = 'Anggota';
      try {
        var rows = readRows_(SHEETS.ANGGOTA);
        for (var i = 0; i < rows.length; i++) {
          if (cleanStr_(rows[i][COL.ANGGOTA.ID]) === idA) {
            namaAsli = cleanStr_(rows[i][COL.ANGGOTA.NAMA]) || namaAsli;
            break;
          }
        }
      } catch (eLookup) {}
      var isAuto = cleanStr_(reason) === 'AUTO_IDLE';
      var devLabel = sanitizeCell_(deviceInfo) || 'Perangkat tidak diketahui';
      var aksiOut = isAuto ? 'LOGOUT_OTOMATIS' : 'LOGOUT_MANUAL';
      var detailOut = isAuto
        ? 'Keluar otomatis (Idle 30 menit / sesi berakhir) • Perangkat: ' + devLabel
        : 'Keluar manual oleh pengguna (Session Token dicabut) • Perangkat: ' + devLabel;
      writeSecurityLog_(idA, namaAsli, aksiOut, 'INFO', detailOut);
      writeActivityLog_(idA, namaAsli, 'Login & Logout', aksiOut, idA, namaAsli, detailOut);
      SpreadsheetApp.flush();
    }
  } catch (e) {}
  return { success: true, message: 'Sesi aman telah diakhiri.' };
}

function registerNewMember(payload) {
  ensureDatabaseReady_();
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    payload = payload || {};
    var nama = sanitizeCell_(payload.nama);
    var hp = normalizePhone_(payload.noHp);
    var pin = cleanStr_(payload.pin);
    var jabatan = sanitizeCell_(payload.jabatan) || 'Anggota & Affiliator';

    if (!nama || nama.length < 2) {
      throw new Error('Nama lengkap minimal 2 huruf.');
    }
    if (!hp || hp.length < 9) {
      throw new Error('Masukkan Nomor HP yang valid.');
    }
    if (!pin || pin.length < 4 || pin.length > 12) {
      throw new Error('PIN wajib diisi minimal 4 karakter.');
    }

    var sheet = getSheet_(SHEETS.ANGGOTA);
    var rows = readRows_(SHEETS.ANGGOTA);
    for (var i = 0; i < rows.length; i++) {
      if (normalizePhone_(rows[i][COL.ANGGOTA.NO_HP]) === hp) {
        var existingStatus = cleanStr_(rows[i][COL.ANGGOTA.STATUS]);
        if (existingStatus === 'Menunggu ACC') {
          throw new Error('Nomor HP ini sudah mendaftar dan sedang menunggu ACC Pengurus.');
        }
        throw new Error('Nomor HP ini sudah terdaftar. Silakan langsung masuk di tab Masuk.');
      }
    }

    var newId = generateNextId_(sheet, COL.ANGGOTA.ID, 'AGT');
    var fotoVal = payload.fotoProfil ? validateFotoInput_(payload.fotoProfil) : '';
    var targetRow = sheet.getLastRow() + 1;
    writeAnggotaRow_(sheet, targetRow, [
      newId,
      nama,
      hp,
      hashPin_(pin),
      'Anggota',
      jabatan,
      0,
      'Menunggu ACC',
      todayJakarta_(),
      fotoVal,
      sanitizeCell_(payload.tglLahir),
      sanitizeCell_(payload.alamat),
      sanitizeCell_(payload.email),
      sanitizeCell_(payload.ig),
      sanitizeCell_(payload.tiktok),
      sanitizeCell_(payload.yt),
      sanitizeCell_(payload.fb)
    ]);
    writeSecurityLog_(newId, nama, 'REGISTER_MEMBER', 'INFO', 'Pendaftaran anggota baru menunggu ACC (PIN terenkripsi SHA-256).');
    writeActivityLog_(newId, nama, 'Perubahan Anggota', 'DAFTAR_ANGGOTA_BARU', newId, nama, 'Mendaftar akun baru (No. HP: ' + hp + ', Minat/Blok: ' + jabatan + ') — Status: Menunggu ACC');

    return {
      success: true,
      id: newId,
      message: 'Pendaftaran berhasil dikirim (' + newId + ')! Tunggu persetujuan (ACC) Pengurus sebelum masuk.'
    };
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function getInitialAppData(auth) {
  var u = verifyUser_(auth, false);
  var settings = getSettingsMap_();
  var summary = getDashboardSummaryInternal_(auth);
  return {
    success: true,
    settings: settings,
    summary: summary,
    user: u
  };
}

function getDashboardSummary(auth) {
  verifyUser_(auth, false);
  return {
    success: true,
    summary: getDashboardSummaryInternal_(auth)
  };
}

function upsertSettingKey_(key, val) {
  var sheet = getSheet_(SHEETS.PENGATURAN);
  var rows = readRows_(SHEETS.PENGATURAN);
  for (var i = 0; i < rows.length; i++) {
    if (cleanStr_(rows[i][COL.PENGATURAN.KUNCI]) === key) {
      sheet.getRange(i + 2, COL.PENGATURAN.NILAI + 1).setValue(val);
      return;
    }
  }
  sheet.appendRow([key, val, 'Diperbarui dari aplikasi']);
}

function getDashboardSummaryInternal_(auth) {
  var settings = getSettingsMap_();
  var todayStr = todayJakarta_();
  var curMonthStr = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM');

  var anggotaRows = readRows_(SHEETS.ANGGOTA);
  var activeMembers = 0;
  var pendingMembers = 0;
  var activeList = [];
  var activeMap = {};
  for (var i = 0; i < anggotaRows.length; i++) {
    var stA = cleanStr_(anggotaRows[i][COL.ANGGOTA.STATUS]);
    if (stA === 'Aktif') {
      activeMembers++;
      var aId = cleanStr_(anggotaRows[i][COL.ANGGOTA.ID]);
      var aNama = cleanStr_(anggotaRows[i][COL.ANGGOTA.NAMA]);
      activeList.push({ id: aId, nama: aNama });
      activeMap[aId] = true;
    } else if (stA === 'Menunggu ACC') {
      pendingMembers++;
    }
  }

  var pinnedEventId = cleanStr_(settings.PINNED_EVENT_ID);
  var eventRows = readRows_(SHEETS.EVENT);
  var upcomingCount = 0;
  var pinnedEventObj = null;
  var futureUpcoming = [];
  var pastUpcoming = [];

  for (var j = 0; j < eventRows.length; j++) {
    var rEv = eventRows[j];
    var evId = cleanStr_(rEv[COL.EVENT.ID]);
    var st = cleanStr_(rEv[COL.EVENT.STATUS]);
    var tglEv = cleanStr_(rEv[COL.EVENT.TANGGAL]);
    var evObj = {
      id: evId,
      judul: cleanStr_(rEv[COL.EVENT.JUDUL]),
      kategori: cleanStr_(rEv[COL.EVENT.KATEGORI]),
      tanggal: tglEv,
      waktu: cleanStr_(rEv[COL.EVENT.WAKTU]),
      lokasi: cleanStr_(rEv[COL.EVENT.LOKASI]),
      status: st,
      isPinned: false
    };
    if (pinnedEventId && evId === pinnedEventId) {
      evObj.isPinned = true;
      pinnedEventObj = evObj;
    }
    if (st === 'Akan Datang' || st === 'Berlangsung') {
      upcomingCount++;
      if (!tglEv || tglEv >= todayStr) {
        futureUpcoming.push(evObj);
      } else {
        pastUpcoming.push(evObj);
      }
    }
  }

  futureUpcoming.sort(function (a, b) {
    if (!a.tanggal) return 1;
    if (!b.tanggal) return -1;
    return a.tanggal < b.tanggal ? -1 : (a.tanggal > b.tanggal ? 1 : 0);
  });
  pastUpcoming.sort(function (a, b) {
    return a.tanggal > b.tanggal ? -1 : (a.tanggal < b.tanggal ? 1 : 0);
  });

  var nextEvent = pinnedEventObj || (futureUpcoming.length > 0 ? futureUpcoming[0] : (pastUpcoming.length > 0 ? pastUpcoming[0] : null));

  // Produk Usaha & Affiliate Unggulan (Pin Manual atau Otomatis Terbaru Tersedia)
  var pinnedProdId = cleanStr_(settings.PINNED_PRODUK_ID);
  var prodRows = readRows_(SHEETS.PRODUK);
  var featuredProduk = null;
  var fallbackProduk = null;
  for (var pr = prodRows.length - 1; pr >= 0; pr--) {
    var rPr = prodRows[pr];
    var pId = cleanStr_(rPr[COL.PRODUK.ID]);
    var pSt = cleanStr_(rPr[COL.PRODUK.STATUS]);
    var pObj = {
      id: pId,
      nama: cleanStr_(rPr[COL.PRODUK.NAMA]),
      tipeProgram: cleanStr_(rPr[COL.PRODUK.TIPE_PROGRAM]),
      kategori: cleanStr_(rPr[COL.PRODUK.KATEGORI]),
      hargaJual: toNum_(rPr[COL.PRODUK.HARGA_JUAL]),
      stok: toNum_(rPr[COL.PRODUK.STOK]),
      persenAnggota: toNum_(rPr[COL.PRODUK.PERSEN_ANGGOTA]),
      persenKas: toNum_(rPr[COL.PRODUK.PERSEN_KAS]),
      linkReferensi: cleanStr_(rPr[COL.PRODUK.LINK_REF]),
      noWa: cleanStr_(rPr[COL.PRODUK.NO_WA]),
      deskripsi: cleanStr_(rPr[COL.PRODUK.DESKRIPSI]),
      status: pSt,
      isPinned: false
    };
    if (pinnedProdId && pId === pinnedProdId) {
      pObj.isPinned = true;
      featuredProduk = pObj;
      break;
    }
    if (!fallbackProduk && pSt === 'Tersedia') {
      fallbackProduk = pObj;
    }
  }
  if (!featuredProduk) featuredProduk = fallbackProduk;

  var trxRows = readRows_(SHEETS.TRANSAKSI);
  var totalOmzet = 0;
  var totalProfit = 0;
  var pendingVerifyCount = 0;
  var platformMap = {};

  for (var k = 0; k < trxRows.length; k++) {
    var trxStatus = cleanStr_(trxRows[k][COL.TRANSAKSI.STATUS]);
    if (trxStatus === 'Menunggu ACC') {
      pendingVerifyCount++;
    } else if (trxStatus === 'Disetujui') {
      var omz = toNum_(trxRows[k][COL.TRANSAKSI.TOTAL_OMZET]);
      var prf = toNum_(trxRows[k][COL.TRANSAKSI.PROFIT_BERSIH]);
      var plat = cleanStr_(trxRows[k][COL.TRANSAKSI.PLATFORM]) || 'Lainnya';
      totalOmzet += omz;
      totalProfit += prf;
      if (!platformMap[plat]) {
        platformMap[plat] = { platform: plat, profit: 0, omzet: 0, closing: 0 };
      }
      platformMap[plat].profit += prf;
      platformMap[plat].omzet += omz;
      platformMap[plat].closing += 1;
    }
  }

  var platformList = [];
  for (var key in platformMap) {
    if (platformMap.hasOwnProperty(key)) {
      platformList.push(platformMap[key]);
    }
  }
  platformList.sort(function (a, b) { return b.profit - a.profit; });

  var kasRows = readRows_(SHEETS.KAS);
  var kasMasuk = 0;
  var kasKeluar = 0;
  var paidIuranMap = {};
  for (var m = 0; m < kasRows.length; m++) {
    var rK = kasRows[m];
    var nom = toNum_(rK[COL.KAS.NOMINAL]);
    var tpK = cleanStr_(rK[COL.KAS.TIPE]);
    var katK = cleanStr_(rK[COL.KAS.KATEGORI]).toLowerCase();
    var tglK = cleanStr_(rK[COL.KAS.TANGGAL]);
    if (tpK === 'Masuk') {
      kasMasuk += nom;
      if (tglK.indexOf(curMonthStr) === 0 && (katK === 'iuran' || katK.indexOf('iuran') === 0)) {
        var resolvedId = resolveKasMemberId_(rK, activeList, activeMap);
        if (resolvedId) paidIuranMap[resolvedId] = true;
      }
    } else {
      kasKeluar += nom;
    }
  }

  var unpaidNames = [];
  for (var iu = 0; iu < activeList.length; iu++) {
    if (!paidIuranMap[activeList[iu].id]) {
      unpaidNames.push(activeList[iu].nama);
    }
  }

  var ideRows = readRows_(SHEETS.IDE);
  var openIdeas = 0;
  for (var n = 0; n < ideRows.length; n++) {
    if (cleanStr_(ideRows[n][COL.IDE.STATUS]) === 'Terbuka') {
      openIdeas++;
    }
  }

  var kontenRows = readRows_(SHEETS.SETOR_KONTEN);
  var pendingKonten = 0;
  for (var ck = 0; ck < kontenRows.length; ck++) {
    if (cleanStr_(kontenRows[ck][COL.SETOR_KONTEN.STATUS]) === 'Menunggu ACC') pendingKonten++;
  }

  var serahRows = readRows_(SHEETS.SERAH_TUGAS);
  var pendingTugas = 0;
  for (var ct = 0; ct < serahRows.length; ct++) {
    if (cleanStr_(serahRows[ct][COL.SERAH_TUGAS.STATUS]) === 'Menunggu ACC') pendingTugas++;
  }

  var isAdmin = false;
  var myUserId = '';
  if (auth && auth.idAnggota && (auth.token || auth.pin)) {
    try {
      var u = verifyUser_(auth, false);
      isAdmin = Boolean(u.isAdmin);
      myUserId = u.id;
    } catch (e) {
      isAdmin = false;
    }
  }

  return {
    activeMembers: activeMembers,
    upcomingEvents: upcomingCount,
    nextEvent: nextEvent,
    featuredProduk: featuredProduk,
    pinnedEventId: pinnedEventId,
    pinnedProdukId: pinnedProdId,
    agendaPenting: cleanStr_(settings.AGENDA_PENTING),
    iuranAlert: {
      bulan: curMonthStr,
      totalAktif: activeMembers,
      unpaidCount: unpaidNames.length,
      unpaidNames: isAdmin ? unpaidNames : [],
      myPaid: myUserId ? Boolean(paidIuranMap[myUserId]) : true
    },
    totalOmzet: totalOmzet,
    totalProfit: totalProfit,
    saldoKas: kasMasuk - kasKeluar,
    openIdeas: openIdeas,
    pendingVerifyCount: isAdmin ? pendingVerifyCount : 0,
    pendingMemberCount: isAdmin ? pendingMembers : 0,
    pendingKontenCount: isAdmin ? pendingKonten : 0,
    pendingTugasCount: isAdmin ? pendingTugas : 0,
    platformBreakdown: platformList
  };
}

function pinDashboardItem(auth, itemType, itemId) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    verifyUser_(auth, true);
    var idVal = cleanStr_(itemId);
    if (itemType === 'event') {
      upsertSettingKey_('PINNED_EVENT_ID', idVal);
      return {
        success: true,
        pinnedEventId: idVal,
        message: idVal ? ('Event ' + idVal + ' berhasil di-pin ke Beranda!') : 'Pin event dilepas (kembali otomatis terdekat).'
      };
    } else if (itemType === 'produk') {
      upsertSettingKey_('PINNED_PRODUK_ID', idVal);
      return {
        success: true,
        pinnedProdukId: idVal,
        message: idVal ? ('Produk ' + idVal + ' berhasil di-pin ke Beranda!') : 'Pin produk usaha dilepas (kembali otomatis terbaru).'
      };
    }
    throw new Error('Tipe pin tidak dikenali.');
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

// ============================================================================
// MODUL 1: EVENT & ABSENSI CEPAT
// ============================================================================

function getEvents(auth, params) {
  params = params || {};
  var search = cleanStr_(params.search).toLowerCase();
  var kategori = cleanStr_(params.kategori);
  var statusFilter = cleanStr_(params.status);

  var currentUser = verifyUser_(auth, false);
  var isPengurus = Boolean(currentUser.isAdmin);

  var absensiRows = readRows_(SHEETS.ABSENSI);
  var countMap = {};
  var myMap = {};
  for (var i = 0; i < absensiRows.length; i++) {
    var evId = cleanStr_(absensiRows[i][COL.ABSENSI.ID_EVENT]);
    countMap[evId] = (countMap[evId] || 0) + 1;
    if (currentUser && cleanStr_(absensiRows[i][COL.ABSENSI.ID_ANGGOTA]) === currentUser.id) {
      myMap[evId] = cleanStr_(absensiRows[i][COL.ABSENSI.STATUS]);
    }
  }

  var rows = readRows_(SHEETS.EVENT);
  var filtered = [];
  for (var j = rows.length - 1; j >= 0; j--) {
    var r = rows[j];
    var id = cleanStr_(r[COL.EVENT.ID]);
    var judul = cleanStr_(r[COL.EVENT.JUDUL]);
    var kat = cleanStr_(r[COL.EVENT.KATEGORI]);
    var lok = cleanStr_(r[COL.EVENT.LOKASI]);
    var st = cleanStr_(r[COL.EVENT.STATUS]);

    if (kategori && kategori !== 'Semua' && kat !== kategori) continue;
    if (statusFilter && statusFilter !== 'Semua' && st !== statusFilter) continue;
    if (search) {
      var hay = (id + ' ' + judul + ' ' + kat + ' ' + lok).toLowerCase();
      if (hay.indexOf(search) === -1) continue;
    }

    filtered.push({
      id: id,
      judul: judul,
      kategori: kat,
      tanggal: cleanStr_(r[COL.EVENT.TANGGAL]),
      waktu: cleanStr_(r[COL.EVENT.WAKTU]),
      lokasi: lok,
      deskripsi: cleanStr_(r[COL.EVENT.DESKRIPSI]),
      kuota: toNum_(r[COL.EVENT.KUOTA]),
      poinReward: toNum_(r[COL.EVENT.POIN_REWARD]),
      kodeAbsensi: isPengurus ? cleanStr_(r[COL.EVENT.KODE_ABSENSI]) : '',
      status: st,
      jumlahPeserta: countMap[id] || 0,
      statusSaya: myMap[id] || ''
    });
  }

  return {
    success: true,
    data: paginate_(filtered, params.page, params.limit)
  };
}

function saveEvent(auth, payload) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    verifyUser_(auth, true);
    var judul = cleanStr_(payload.judul);
    if (!judul) throw new Error('Judul event wajib diisi.');

    var sheet = getSheet_(SHEETS.EVENT);
    var editId = cleanStr_(payload.id);

    var rowData = [
      editId,
      judul,
      cleanStr_(payload.kategori) || 'Sosial',
      cleanStr_(payload.tanggal) || todayJakarta_(),
      cleanStr_(payload.waktu) || '19:00 WIB',
      cleanStr_(payload.lokasi) || 'Balai Warga RT 15 RW 25',
      cleanStr_(payload.deskripsi),
      Math.max(1, toNum_(payload.kuota) || 50),
      Math.max(5, toNum_(payload.poinReward) || 20),
      cleanStr_(payload.kodeAbsensi).toUpperCase() || 'KATAR15',
      cleanStr_(payload.status) || 'Akan Datang'
    ];

    if (editId) {
      var rows = readRows_(SHEETS.EVENT);
      for (var i = 0; i < rows.length; i++) {
        if (cleanStr_(rows[i][COL.EVENT.ID]) === editId) {
          sheet.getRange(i + 2, 1, 1, rowData.length).setValues([rowData]);
          writeActivityLog_(admin.id, admin.nama, 'Event & Absensi', 'EDIT_EVENT', editId, rowData[1], 'Memperbarui event "' + rowData[1] + '" (' + rowData[3] + ')');
          return { success: true, message: 'Event berhasil diperbarui.', id: editId };
        }
      }
      throw new Error('Event tidak ditemukan.');
    } else {
      var newId = generateNextId_(sheet, COL.EVENT.ID, 'EVT');
      rowData[0] = newId;
      sheet.appendRow(rowData);
      writeActivityLog_(admin.id, admin.nama, 'Event & Absensi', 'TAMBAH_EVENT', newId, rowData[1], 'Menambahkan event baru "' + rowData[1] + '" (' + rowData[3] + ')');
      return { success: true, message: 'Event baru berhasil ditambahkan.', id: newId };
    }
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function deleteEvent(auth, idEvent) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var admin = verifyUser_(auth, true);
    var targetId = cleanStr_(idEvent);
    if (!targetId) throw new Error('ID Event tidak valid.');
    var sheet = getSheet_(SHEETS.EVENT);
    var rows = readRows_(SHEETS.EVENT);
    for (var i = 0; i < rows.length; i++) {
      if (cleanStr_(rows[i][COL.EVENT.ID]) === targetId) {
        var judul = cleanStr_(rows[i][COL.EVENT.JUDUL]);
        sheet.deleteRow(i + 2);
        var settings = getSettingsMap_();
        if (cleanStr_(settings.PINNED_EVENT_ID) === targetId) {
          upsertSettingKey_('PINNED_EVENT_ID', '');
        }
        writeActivityLog_(admin.id, admin.nama, 'Event & Absensi', 'HAPUS_EVENT', targetId, judul, 'Menghapus event "' + judul + '"');
        return { success: true, message: 'Event "' + judul + '" berhasil dihapus oleh Admin.' };
      }
    }
    throw new Error('Event tidak ditemukan.');
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function registerEvent(auth, idEvent) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var user = verifyUser_(auth, false);
    var evId = cleanStr_(idEvent);
    var evRows = readRows_(SHEETS.EVENT);
    var targetEvent = null;
    for (var i = 0; i < evRows.length; i++) {
      if (cleanStr_(evRows[i][COL.EVENT.ID]) === evId) {
        targetEvent = evRows[i];
        break;
      }
    }
    if (!targetEvent) throw new Error('Event tidak ditemukan.');
    if (cleanStr_(targetEvent[COL.EVENT.STATUS]) === 'Selesai') {
      throw new Error('Pendaftaran ditutup karena event sudah selesai.');
    }

    var absRows = readRows_(SHEETS.ABSENSI);
    var currentCount = 0;
    for (var j = 0; j < absRows.length; j++) {
      if (cleanStr_(absRows[j][COL.ABSENSI.ID_EVENT]) === evId) {
        currentCount++;
        if (cleanStr_(absRows[j][COL.ABSENSI.ID_ANGGOTA]) === user.id) {
          throw new Error('Anda sudah terdaftar pada event ini.');
        }
      }
    }

    var kuota = toNum_(targetEvent[COL.EVENT.KUOTA]);
    if (kuota > 0 && currentCount >= kuota) {
      throw new Error('Maaf, kuota peserta event sudah penuh.');
    }

    var sheetAbs = getSheet_(SHEETS.ABSENSI);
    var newId = generateNextId_(sheetAbs, COL.ABSENSI.ID, 'ABS');
    sheetAbs.appendRow([newId, evId, user.id, user.nama, 'Terdaftar', nowJakarta_(), '']);
    writeActivityLog_(user.id, user.nama, 'Event & Absensi', 'DAFTAR_EVENT', evId, cleanStr_(targetEvent[COL.EVENT.JUDUL]), 'Mendaftar kegiatan "' + cleanStr_(targetEvent[COL.EVENT.JUDUL]) + '"');
    return { success: true, message: 'Berhasil mendaftar event!' };
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function attendEvent(auth, idEvent, kodeInput) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var user = verifyUser_(auth, false);
    var evId = cleanStr_(idEvent);
    var kode = cleanStr_(kodeInput).toUpperCase();
    if (!kode) throw new Error('Masukkan Kode Presensi dari panitia.');

    var evRows = readRows_(SHEETS.EVENT);
    var targetEvent = null;
    for (var i = 0; i < evRows.length; i++) {
      if (cleanStr_(evRows[i][COL.EVENT.ID]) === evId) {
        targetEvent = evRows[i];
        break;
      }
    }
    if (!targetEvent) throw new Error('Event tidak ditemukan.');

    var trueCode = cleanStr_(targetEvent[COL.EVENT.KODE_ABSENSI]).toUpperCase();
    if (kode !== trueCode) {
      throw new Error('Kode Presensi salah. Minta kode yang benar kepada panitia acara.');
    }

    var sheetAbs = getSheet_(SHEETS.ABSENSI);
    var absRows = readRows_(SHEETS.ABSENSI);
    var foundRow = -1;
    for (var j = 0; j < absRows.length; j++) {
      if (cleanStr_(absRows[j][COL.ABSENSI.ID_EVENT]) === evId &&
          cleanStr_(absRows[j][COL.ABSENSI.ID_ANGGOTA]) === user.id) {
        if (cleanStr_(absRows[j][COL.ABSENSI.STATUS]) === 'Hadir') {
          throw new Error('Anda sudah melakukan absensi hadir pada event ini.');
        }
        foundRow = j + 2;
        break;
      }
    }

    var now = nowJakarta_();
    if (foundRow > 0) {
      sheetAbs.getRange(foundRow, COL.ABSENSI.STATUS + 1).setValue('Hadir');
      sheetAbs.getRange(foundRow, COL.ABSENSI.WAKTU_HADIR + 1).setValue(now);
    } else {
      var newId = generateNextId_(sheetAbs, COL.ABSENSI.ID, 'ABS');
      sheetAbs.appendRow([newId, evId, user.id, user.nama, 'Hadir', now, now]);
    }

    var reward = toNum_(targetEvent[COL.EVENT.POIN_REWARD]) || 20;
    addMemberPoints_(user.id, reward, 'Hadir Event: ' + cleanStr_(targetEvent[COL.EVENT.JUDUL]));
    writeActivityLog_(user.id, user.nama, 'Event & Absensi', 'ABSEN_EVENT', evId, cleanStr_(targetEvent[COL.EVENT.JUDUL]), 'Hadir & absen event "' + cleanStr_(targetEvent[COL.EVENT.JUDUL]) + '" (+' + reward + ' poin)');

    return {
      success: true,
      message: 'Presensi berhasil! Anda mendapat +' + reward + ' poin keaktifan.',
      addedPoints: reward
    };
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

// ============================================================================
// MODUL 2: USAHA ONLINE (TOKO ONLINE & AFFILIATOR MULTI-MEDSOS)
// ============================================================================

function getProdukUsaha(auth, params) {
  ensureDatabaseReady_();
  params = params || {};
  var search = cleanStr_(params.search).toLowerCase();
  var tipe = cleanStr_(params.tipeProgram);
  var kategori = cleanStr_(params.kategori);
  var statusFilter = cleanStr_(params.status);
  var supplierFilter = cleanStr_(params.idSupplier);

  var currentUser = verifyUser_(auth, false);
  var isPengurus = Boolean(currentUser.isAdmin);

  var rows = readRows_(SHEETS.PRODUK);
  var filtered = [];
  for (var i = rows.length - 1; i >= 0; i--) {
    var r = rows[i];
    var id = cleanStr_(r[COL.PRODUK.ID]);
    var nama = cleanStr_(r[COL.PRODUK.NAMA]);
    var tp = cleanStr_(r[COL.PRODUK.TIPE_PROGRAM]);
    var kat = cleanStr_(r[COL.PRODUK.KATEGORI]);
    var st = cleanStr_(r[COL.PRODUK.STATUS]);
    var idSup = cleanStr_(r[COL.PRODUK.ID_SUPPLIER]);
    var namaSup = cleanStr_(r[COL.PRODUK.NAMA_SUPPLIER]);
    var sku = cleanStr_(r[COL.PRODUK.SKU]);
    var satuan = cleanStr_(r[COL.PRODUK.SATUAN]) || 'Pcs';

    if (!isPengurus && st === 'Arsip') continue;
    if (tipe && tipe !== 'Semua' && tp !== tipe) continue;
    if (kategori && kategori !== 'Semua' && kat !== kategori) continue;
    if (statusFilter && statusFilter !== 'Semua' && st !== statusFilter) continue;
    if (supplierFilter && supplierFilter !== 'Semua' && idSup !== supplierFilter) continue;
    if (search) {
      var hay = (id + ' ' + nama + ' ' + tp + ' ' + kat + ' ' + namaSup + ' ' + sku).toLowerCase();
      if (hay.indexOf(search) === -1) continue;
    }

    filtered.push({
      id: id,
      nama: nama,
      tipeProgram: tp,
      kategori: kat,
      hargaJual: toNum_(r[COL.PRODUK.HARGA_JUAL]),
      modalHpp: isPengurus ? toNum_(r[COL.PRODUK.MODAL_HPP]) : 0,
      stok: toNum_(r[COL.PRODUK.STOK]),
      persenAnggota: toNum_(r[COL.PRODUK.PERSEN_ANGGOTA]),
      persenKas: toNum_(r[COL.PRODUK.PERSEN_KAS]),
      linkReferensi: cleanStr_(r[COL.PRODUK.LINK_REF]),
      noWa: cleanStr_(r[COL.PRODUK.NO_WA]),
      deskripsi: cleanStr_(r[COL.PRODUK.DESKRIPSI]),
      status: st,
      idSupplier: idSup,
      namaSupplier: namaSup,
      sku: sku,
      satuan: satuan
    });
  }

  return {
    success: true,
    data: paginate_(filtered, params.page, params.limit)
  };
}

function getUsahaMasterChoices(auth) {
  ensureDatabaseReady_();
  var user = verifyUser_(auth, false);
  var isPengurus = Boolean(user.isAdmin);

  var prodRows = readRows_(SHEETS.PRODUK);
  var produkList = [];
  for (var i = prodRows.length - 1; i >= 0; i--) {
    var pr = prodRows[i];
    var st = cleanStr_(pr[COL.PRODUK.STATUS]);
    if (!isPengurus && st === 'Arsip') continue;
    produkList.push({
      id: cleanStr_(pr[COL.PRODUK.ID]),
      nama: cleanStr_(pr[COL.PRODUK.NAMA]),
      tipeProgram: cleanStr_(pr[COL.PRODUK.TIPE_PROGRAM]),
      kategori: cleanStr_(pr[COL.PRODUK.KATEGORI]),
      hargaJual: toNum_(pr[COL.PRODUK.HARGA_JUAL]),
      modalHpp: toNum_(pr[COL.PRODUK.MODAL_HPP]),
      stok: toNum_(pr[COL.PRODUK.STOK]),
      persenAnggota: toNum_(pr[COL.PRODUK.PERSEN_ANGGOTA]),
      persenKas: toNum_(pr[COL.PRODUK.PERSEN_KAS]),
      idSupplier: cleanStr_(pr[COL.PRODUK.ID_SUPPLIER]),
      namaSupplier: cleanStr_(pr[COL.PRODUK.NAMA_SUPPLIER]),
      sku: cleanStr_(pr[COL.PRODUK.SKU]),
      satuan: cleanStr_(pr[COL.PRODUK.SATUAN]) || 'Pcs',
      status: st
    });
  }

  var custRows = readRows_(SHEETS.CUSTOMER);
  var customerList = [];
  for (var c = custRows.length - 1; c >= 0; c--) {
    var cr = custRows[c];
    if (cleanStr_(cr[COL.CUSTOMER.STATUS]) !== 'Aktif') continue;
    customerList.push({
      id: cleanStr_(cr[COL.CUSTOMER.ID]),
      nama: cleanStr_(cr[COL.CUSTOMER.NAMA]),
      noHp: cleanStr_(cr[COL.CUSTOMER.NO_HP]),
      platformAsal: cleanStr_(cr[COL.CUSTOMER.PLATFORM_ASAL])
    });
  }

  var supRows = readRows_(SHEETS.SUPPLIER);
  var supplierList = [];
  for (var s = supRows.length - 1; s >= 0; s--) {
    var sr = supRows[s];
    if (cleanStr_(sr[COL.SUPPLIER.STATUS]) !== 'Aktif') continue;
    supplierList.push({
      id: cleanStr_(sr[COL.SUPPLIER.ID]),
      nama: cleanStr_(sr[COL.SUPPLIER.NAMA]),
      kategori: cleanStr_(sr[COL.SUPPLIER.KATEGORI]),
      noHp: cleanStr_(sr[COL.SUPPLIER.NO_HP])
    });
  }

  return {
    success: true,
    produk: produkList,
    customers: customerList,
    suppliers: supplierList
  };
}

function saveProdukUsaha(auth, payload) {
  ensureDatabaseReady_();
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var admin = verifyUser_(auth, true);
    var nama = sanitizeCell_(payload.nama);
    if (!nama) throw new Error('Nama produk wajib diisi.');

    var harga = Math.max(0, toNum_(payload.hargaJual));
    var modal = Math.max(0, toNum_(payload.modalHpp));
    var stok = Math.max(0, toNum_(payload.stok));
    var pAnggota = Math.max(0, Math.min(100, toNum_(payload.persenAnggota)));
    var pKas = Math.max(0, Math.min(100, toNum_(payload.persenKas)));

    if (pAnggota + pKas > 100) {
      throw new Error('Total persentase Komisi Anggota + Bagian Kas tidak boleh melebihi 100%.');
    }

    var safeLink = validateSafeUrl_(payload.linkReferensi, true);
    var idSupplier = cleanStr_(payload.idSupplier);
    var namaSupplier = sanitizeCell_(payload.namaSupplier);
    if (idSupplier) {
      var supRows = readRows_(SHEETS.SUPPLIER);
      for (var si = 0; si < supRows.length; si++) {
        if (cleanStr_(supRows[si][COL.SUPPLIER.ID]) === idSupplier) {
          namaSupplier = cleanStr_(supRows[si][COL.SUPPLIER.NAMA]);
          break;
        }
      }
    } else {
      namaSupplier = '';
    }

    var sheet = getSheet_(SHEETS.PRODUK);
    var editId = cleanStr_(payload.id);
    var rowData = [
      editId,
      nama,
      sanitizeCell_(payload.tipeProgram) || 'Toko Online Katar',
      sanitizeCell_(payload.kategori) || 'Lainnya',
      harga,
      modal,
      stok,
      pAnggota,
      pKas,
      safeLink,
      cleanStr_(payload.noWa).replace(/[^0-9]/g, '') || '6281234567890',
      sanitizeCell_(payload.deskripsi),
      cleanStr_(payload.status) || (stok > 0 ? 'Tersedia' : 'Habis'),
      idSupplier,
      namaSupplier,
      sanitizeCell_(payload.sku),
      sanitizeCell_(payload.satuan) || 'Pcs'
    ];

    if (editId) {
      var rows = readRows_(SHEETS.PRODUK);
      for (var i = 0; i < rows.length; i++) {
        if (cleanStr_(rows[i][COL.PRODUK.ID]) === editId) {
          sheet.getRange(i + 2, 1, 1, rowData.length).setValues([rowData]);
          writeActivityLog_(admin.id, admin.nama, 'Usaha & Affiliate', 'EDIT_PRODUK', editId, nama, 'Memperbarui produk "' + nama + '" (Harga: Rp ' + harga + ', Stok: ' + stok + ')');
          return { success: true, message: 'Produk / barang berhasil diperbarui.', id: editId };
        }
      }
      throw new Error('Produk tidak ditemukan.');
    } else {
      var newId = generateNextId_(sheet, COL.PRODUK.ID, 'PRD');
      rowData[0] = newId;
      sheet.appendRow(rowData);
      writeActivityLog_(admin.id, admin.nama, 'Usaha & Affiliate', 'TAMBAH_PRODUK', newId, nama, 'Menambah produk baru "' + nama + '" (' + rowData[2] + ', Harga: Rp ' + harga + ')');
      return { success: true, message: 'Produk / barang baru berhasil ditambahkan ke etalase & master data.', id: newId };
    }
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function deleteProdukUsaha(auth, idProduk) {
  ensureDatabaseReady_();
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var admin = verifyUser_(auth, true);
    var targetId = cleanStr_(idProduk);
    if (!targetId) throw new Error('ID Produk wajib dipilih.');

    var sheet = getSheet_(SHEETS.PRODUK);
    var rows = readRows_(SHEETS.PRODUK);
    for (var i = 0; i < rows.length; i++) {
      if (cleanStr_(rows[i][COL.PRODUK.ID]) === targetId) {
        var prodNama = cleanStr_(rows[i][COL.PRODUK.NAMA]);
        sheet.deleteRow(i + 2);

        // Bersihkan PINNED_PRODUK_ID jika produk ini sedang di-pin di Beranda
        var settings = getSettingsMap_();
        if (cleanStr_(settings.PINNED_PRODUK_ID) === targetId) {
          upsertSettingKey_('PINNED_PRODUK_ID', '');
        }
        writeSecurityLog_(admin.id, admin.nama, 'DELETE_PRODUK', 'INFO', 'Menghapus produk ' + targetId + ' (' + prodNama + ').');
        writeActivityLog_(admin.id, admin.nama, 'Usaha & Affiliate', 'HAPUS_PRODUK', targetId, prodNama, 'Menghapus produk "' + prodNama + '" dari etalase & master barang');
        return {
          success: true,
          message: 'Produk "' + prodNama + '" (' + targetId + ') berhasil dihapus dari Etalase & Master Barang.'
        };
      }
    }
    throw new Error('Produk tidak ditemukan.');
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function getTransaksiUsaha(auth, params) {
  ensureDatabaseReady_();
  params = params || {};
  var user = verifyUser_(auth, false);
  var search = cleanStr_(params.search).toLowerCase();
  var platform = cleanStr_(params.platform);
  var statusFilter = cleanStr_(params.status);
  var onlyMine = Boolean(params.onlyMine);

  var rows = readRows_(SHEETS.TRANSAKSI);
  var filtered = [];
  for (var i = rows.length - 1; i >= 0; i--) {
    var r = rows[i];
    var id = cleanStr_(r[COL.TRANSAKSI.ID]);
    var idAnggota = cleanStr_(r[COL.TRANSAKSI.ID_ANGGOTA]);
    var namaAnggota = cleanStr_(r[COL.TRANSAKSI.NAMA_ANGGOTA]);
    var plat = cleanStr_(r[COL.TRANSAKSI.PLATFORM]);
    var namaProd = cleanStr_(r[COL.TRANSAKSI.NAMA_PRODUK]);
    var st = cleanStr_(r[COL.TRANSAKSI.STATUS]);
    var idCust = cleanStr_(r[COL.TRANSAKSI.ID_CUSTOMER]);
    var namaCust = cleanStr_(r[COL.TRANSAKSI.NAMA_CUSTOMER]);
    var idSup = cleanStr_(r[COL.TRANSAKSI.ID_SUPPLIER]);
    var namaSup = cleanStr_(r[COL.TRANSAKSI.NAMA_SUPPLIER]);

    if (!user.isAdmin && onlyMine && idAnggota !== user.id) continue;
    if (platform && platform !== 'Semua' && plat !== platform) continue;
    if (statusFilter && statusFilter !== 'Semua' && st !== statusFilter) continue;
    if (search) {
      var hay = (id + ' ' + namaAnggota + ' ' + plat + ' ' + namaProd + ' ' + namaCust + ' ' + namaSup).toLowerCase();
      if (hay.indexOf(search) === -1) continue;
    }

    filtered.push({
      id: id,
      tanggal: cleanStr_(r[COL.TRANSAKSI.TANGGAL]),
      idAnggota: idAnggota,
      namaAnggota: namaAnggota,
      platform: plat,
      jenis: cleanStr_(r[COL.TRANSAKSI.JENIS]),
      idProduk: cleanStr_(r[COL.TRANSAKSI.ID_PRODUK]),
      namaProduk: namaProd,
      qty: toNum_(r[COL.TRANSAKSI.QTY]),
      totalOmzet: toNum_(r[COL.TRANSAKSI.TOTAL_OMZET]),
      modalBiaya: toNum_(r[COL.TRANSAKSI.MODAL_BIAYA]),
      profitBersih: toNum_(r[COL.TRANSAKSI.PROFIT_BERSIH]),
      bagianAnggota: toNum_(r[COL.TRANSAKSI.BAGIAN_ANGGOTA]),
      bagianKas: toNum_(r[COL.TRANSAKSI.BAGIAN_KAS]),
      linkBukti: cleanStr_(r[COL.TRANSAKSI.LINK_BUKTI]),
      catatan: cleanStr_(r[COL.TRANSAKSI.CATATAN]),
      status: st,
      verifikator: cleanStr_(r[COL.TRANSAKSI.VERIFIKATOR]),
      waktuVerifikasi: cleanStr_(r[COL.TRANSAKSI.WAKTU_VERIFIKASI]),
      idCustomer: idCust,
      namaCustomer: namaCust,
      idSupplier: idSup,
      namaSupplier: namaSup
    });
  }

  return {
    success: true,
    data: paginate_(filtered, params.page, params.limit)
  };
}

function submitTransaksiUsaha(auth, payload) {
  ensureDatabaseReady_();
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var user = verifyUser_(auth, false);
    var platform = sanitizeCell_(payload.platform) || 'TikTok';
    var jenis = sanitizeCell_(payload.jenis) || 'Affiliate';
    var idProduk = cleanStr_(payload.idProduk) || 'EKSTERNAL';
    var namaProduk = sanitizeCell_(payload.namaProduk);
    var qty = Math.max(1, toNum_(payload.qty));
    var totalOmzet = Math.max(0, toNum_(payload.totalOmzet));
    var modalBiaya = Math.max(0, toNum_(payload.modalBiaya));
    var linkBukti = validateSafeUrl_(payload.linkBukti, false);

    if (!namaProduk) throw new Error('Nama produk / campaign wajib diisi.');
    if (totalOmzet <= 0) throw new Error('Total Omzet / Komisi masuk harus lebih dari 0.');

    var idCustomer = cleanStr_(payload.idCustomer);
    var namaCustomer = sanitizeCell_(payload.namaCustomer);
    if (idCustomer) {
      var custRows = readRows_(SHEETS.CUSTOMER);
      for (var ci = 0; ci < custRows.length; ci++) {
        if (cleanStr_(custRows[ci][COL.CUSTOMER.ID]) === idCustomer) {
          namaCustomer = cleanStr_(custRows[ci][COL.CUSTOMER.NAMA]);
          break;
        }
      }
    }

    var idSupplier = cleanStr_(payload.idSupplier);
    var namaSupplier = sanitizeCell_(payload.namaSupplier);

    var pAnggota = 70;
    var pKas = 30;
    if (idProduk !== 'EKSTERNAL') {
      var prodRows = readRows_(SHEETS.PRODUK);
      for (var i = 0; i < prodRows.length; i++) {
        if (cleanStr_(prodRows[i][COL.PRODUK.ID]) === idProduk) {
          pAnggota = toNum_(prodRows[i][COL.PRODUK.PERSEN_ANGGOTA]);
          pKas = toNum_(prodRows[i][COL.PRODUK.PERSEN_KAS]);
          if (!payload.modalBiaya && jenis === 'Toko Online') {
            modalBiaya = toNum_(prodRows[i][COL.PRODUK.MODAL_HPP]) * qty;
          }
          if (!idSupplier) {
            idSupplier = cleanStr_(prodRows[i][COL.PRODUK.ID_SUPPLIER]);
            namaSupplier = cleanStr_(prodRows[i][COL.PRODUK.NAMA_SUPPLIER]);
          }
          break;
        }
      }
    } else if (payload.persenKasCustom !== undefined && payload.persenKasCustom !== '') {
      pKas = Math.max(0, Math.min(100, toNum_(payload.persenKasCustom)));
      pAnggota = 100 - pKas;
    }

    if (idSupplier && !namaSupplier) {
      var supRows = readRows_(SHEETS.SUPPLIER);
      for (var si = 0; si < supRows.length; si++) {
        if (cleanStr_(supRows[si][COL.SUPPLIER.ID]) === idSupplier) {
          namaSupplier = cleanStr_(supRows[si][COL.SUPPLIER.NAMA]);
          break;
        }
      }
    }

    var profitBersih = Math.max(0, totalOmzet - modalBiaya);
    var bagianAnggota = Math.round(profitBersih * (pAnggota / 100));
    var bagianKas = Math.round(profitBersih * (pKas / 100));
    if (bagianAnggota + bagianKas > profitBersih) {
      bagianKas = Math.max(0, profitBersih - bagianAnggota);
    }

    var sheet = getSheet_(SHEETS.TRANSAKSI);
    var newId = generateNextId_(sheet, COL.TRANSAKSI.ID, 'TRX');

    sheet.appendRow([
      newId,
      nowJakarta_(),
      user.id,
      user.nama,
      platform,
      jenis,
      idProduk,
      namaProduk,
      qty,
      totalOmzet,
      modalBiaya,
      profitBersih,
      bagianAnggota,
      bagianKas,
      linkBukti,
      sanitizeCell_(payload.catatan),
      'Menunggu ACC',
      '',
      '',
      idCustomer,
      namaCustomer,
      idSupplier,
      namaSupplier
    ]);
    writeActivityLog_(user.id, user.nama, 'Usaha & Affiliate', 'SETOR_TRANSAKSI', newId, namaProduk, 'Setor laporan ' + platform + ' (' + jenis + ') x' + qty + ', Omzet Rp ' + totalOmzet + ', Profit Rp ' + profitBersih);

    return {
      success: true,
      message: 'Laporan penjualan (' + newId + ') terkirim! Menunggu verifikasi ACC Pengurus.',
      id: newId
    };
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function deleteTransaksiUsaha(auth, idTransaksi) {
  ensureDatabaseReady_();
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var user = verifyUser_(auth, false);
    var trxId = cleanStr_(idTransaksi);
    if (!trxId) throw new Error('ID Transaksi wajib dipilih.');

    var sheetTrx = getSheet_(SHEETS.TRANSAKSI);
    var rows = readRows_(SHEETS.TRANSAKSI);
    var rowIdx = -1;
    var target = null;

    for (var i = 0; i < rows.length; i++) {
      if (cleanStr_(rows[i][COL.TRANSAKSI.ID]) === trxId) {
        rowIdx = i + 2;
        target = rows[i];
        break;
      }
    }
    if (!target) throw new Error('Transaksi tidak ditemukan.');

    var stTrx = cleanStr_(target[COL.TRANSAKSI.STATUS]);
    var sellerId = cleanStr_(target[COL.TRANSAKSI.ID_ANGGOTA]);

    if (!user.isAdmin) {
      if (sellerId !== user.id || stTrx !== 'Menunggu ACC') {
        throw new Error('Anda hanya dapat membatalkan laporan milik sendiri yang masih berstatus Menunggu ACC.');
      }
    }

    var rollbackNotes = [];
    if (stTrx === 'Disetujui') {
      // 1. Auto-Rollback Stok Produk non-Affiliate
      var prodId = cleanStr_(target[COL.TRANSAKSI.ID_PRODUK]);
      var qty = toNum_(target[COL.TRANSAKSI.QTY]);
      if (prodId && prodId !== 'EKSTERNAL' && qty > 0) {
        var sheetProd = getSheet_(SHEETS.PRODUK);
        var prodRows = readRows_(SHEETS.PRODUK);
        for (var p = 0; p < prodRows.length; p++) {
          if (cleanStr_(prodRows[p][COL.PRODUK.ID]) === prodId) {
            if (cleanStr_(prodRows[p][COL.PRODUK.TIPE_PROGRAM]) !== 'Affiliate Produk') {
              var oldStok = toNum_(prodRows[p][COL.PRODUK.STOK]);
              var restoredStok = oldStok + qty;
              sheetProd.getRange(p + 2, COL.PRODUK.STOK + 1).setValue(restoredStok);
              if (cleanStr_(prodRows[p][COL.PRODUK.STATUS]) === 'Habis' && restoredStok > 0) {
                sheetProd.getRange(p + 2, COL.PRODUK.STATUS + 1).setValue('Tersedia');
              }
              rollbackNotes.push('Stok +' + qty);
            }
            break;
          }
        }
      }

      // 2. Auto-Rollback KasOrganisasi yang berasal dari transaksi ini
      var bagianKas = toNum_(target[COL.TRANSAKSI.BAGIAN_KAS]);
      if (bagianKas > 0) {
        var sheetKas = getSheet_(SHEETS.KAS);
        var kasRows = readRows_(SHEETS.KAS);
        var kasRemoved = false;
        for (var k = kasRows.length - 1; k >= 0; k--) {
          var ketK = cleanStr_(kasRows[k][COL.KAS.KETERANGAN]);
          if (ketK.indexOf(trxId) !== -1 && cleanStr_(kasRows[k][COL.KAS.TIPE]) === 'Masuk') {
            sheetKas.deleteRow(k + 2);
            kasRemoved = true;
            rollbackNotes.push('Kas Rp ' + bagianKas + ' dibatalkan');
            break;
          }
        }
        if (!kasRemoved) {
          var koreksiId = generateNextId_(sheetKas, COL.KAS.ID, 'KAS');
          sheetKas.appendRow([
            koreksiId,
            todayJakarta_(),
            'Keluar',
            'Koreksi Batal Transaksi',
            'Pembatalan kontribusi kas ' + trxId + ' oleh ' + user.nama,
            bagianKas,
            user.nama,
            sellerId
          ]);
          rollbackNotes.push('Jurnal balik Kas Rp ' + bagianKas);
        }
      }

      // 3. Auto-Rollback Poin Transaksi Anggota
      var settings = getSettingsMap_();
      var poinRevert = toNum_(settings.POIN_TRANSAKSI) || 15;
      if (sellerId && poinRevert > 0) {
        addMemberPoints_(sellerId, -poinRevert, 'Rollback penghapusan transaksi disetujui (' + trxId + ')');
        rollbackNotes.push('Poin -' + poinRevert);
      }
    }

    sheetTrx.deleteRow(rowIdx);
    var rbText = rollbackNotes.length > 0 ? ' [Auto-Rollback: ' + rollbackNotes.join(', ') + ']' : '';
    writeSecurityLog_(user.id, user.nama, 'DELETE_TRANSAKSI', stTrx === 'Disetujui' ? 'WARNING' : 'INFO', 'Menghapus transaksi ' + trxId + ' (status: ' + stTrx + ').' + rbText);
    writeActivityLog_(user.id, user.nama, 'Usaha & Affiliate', 'HAPUS_TRANSAKSI', trxId, cleanStr_(target[COL.TRANSAKSI.NAMA_PRODUK]), 'Menghapus transaksi ' + trxId + ' (Status: ' + stTrx + ')' + rbText);

    return {
      success: true,
      message: 'Transaksi ' + trxId + ' berhasil dihapus.' + rbText
    };
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function verifyTransaksiUsaha(auth, idTransaksi, decision, catatanAdmin) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var admin = verifyUser_(auth, true);
    var trxId = cleanStr_(idTransaksi);
    if (decision !== 'Disetujui' && decision !== 'Ditolak') {
      throw new Error('Keputusan verifikasi harus Disetujui atau Ditolak.');
    }

    var sheetTrx = getSheet_(SHEETS.TRANSAKSI);
    var rows = readRows_(SHEETS.TRANSAKSI);
    var rowIdx = -1;
    var target = null;

    for (var i = 0; i < rows.length; i++) {
      if (cleanStr_(rows[i][COL.TRANSAKSI.ID]) === trxId) {
        rowIdx = i + 2;
        target = rows[i];
        break;
      }
    }
    if (!target) throw new Error('Transaksi tidak ditemukan.');
    if (cleanStr_(target[COL.TRANSAKSI.STATUS]) !== 'Menunggu ACC') {
      throw new Error('Transaksi ini sudah diverifikasi sebelumnya (' + target[COL.TRANSAKSI.STATUS] + ').');
    }

    var now = nowJakarta_();
    sheetTrx.getRange(rowIdx, COL.TRANSAKSI.STATUS + 1).setValue(decision);
    sheetTrx.getRange(rowIdx, COL.TRANSAKSI.VERIFIKATOR + 1).setValue(admin.nama);
    sheetTrx.getRange(rowIdx, COL.TRANSAKSI.WAKTU_VERIFIKASI + 1).setValue(now);

    if (cleanStr_(catatanAdmin)) {
      var prevNote = cleanStr_(target[COL.TRANSAKSI.CATATAN]);
      var combinedNote = prevNote ? prevNote + ' | Admin: ' + cleanStr_(catatanAdmin) : 'Admin: ' + cleanStr_(catatanAdmin);
      sheetTrx.getRange(rowIdx, COL.TRANSAKSI.CATATAN + 1).setValue(combinedNote);
    }

    if (decision === 'Disetujui') {
      // 1. Kurangi stok bila produk katalog Toko Online / UMKM
      var prodId = cleanStr_(target[COL.TRANSAKSI.ID_PRODUK]);
      var qty = toNum_(target[COL.TRANSAKSI.QTY]);
      if (prodId && prodId !== 'EKSTERNAL') {
        var sheetProd = getSheet_(SHEETS.PRODUK);
        var prodRows = readRows_(SHEETS.PRODUK);
        for (var p = 0; p < prodRows.length; p++) {
          if (cleanStr_(prodRows[p][COL.PRODUK.ID]) === prodId) {
            var tipeProg = cleanStr_(prodRows[p][COL.PRODUK.TIPE_PROGRAM]);
            if (tipeProg !== 'Affiliate Produk') {
              var oldStok = toNum_(prodRows[p][COL.PRODUK.STOK]);
              var newStok = Math.max(0, oldStok - qty);
              sheetProd.getRange(p + 2, COL.PRODUK.STOK + 1).setValue(newStok);
              if (newStok === 0) {
                sheetProd.getRange(p + 2, COL.PRODUK.STATUS + 1).setValue('Habis');
              }
            }
            break;
          }
        }
      }

      // 2. Masukkan BagianKas ke KasOrganisasi
      var bagianKas = toNum_(target[COL.TRANSAKSI.BAGIAN_KAS]);
      var sellerId = cleanStr_(target[COL.TRANSAKSI.ID_ANGGOTA]);
      if (bagianKas > 0) {
        var sheetKas = getSheet_(SHEETS.KAS);
        var kasId = generateNextId_(sheetKas, COL.KAS.ID, 'KAS');
        sheetKas.appendRow([
          kasId,
          todayJakarta_(),
          'Masuk',
          'Profit Usaha & Affiliate',
          'Kontribusi kas dari ' + trxId + ' (' + cleanStr_(target[COL.TRANSAKSI.PLATFORM]) + ' - ' + cleanStr_(target[COL.TRANSAKSI.NAMA_ANGGOTA]) + ')',
          bagianKas,
          admin.nama,
          sellerId
        ]);
      }

      // 3. Tambahkan Poin Keaktifan anggota
      var settings = getSettingsMap_();
      var poinReward = toNum_(settings.POIN_TRANSAKSI) || 15;
      addMemberPoints_(sellerId, poinReward, 'Penjualan ' + cleanStr_(target[COL.TRANSAKSI.PLATFORM]) + ' disetujui (' + trxId + ')');
      writeActivityLog_(admin.id, admin.nama, 'Usaha & Affiliate', 'ACC_TRANSAKSI', trxId, cleanStr_(target[COL.TRANSAKSI.NAMA_ANGGOTA]), 'Menyetujui transaksi ' + trxId + ' (' + cleanStr_(target[COL.TRANSAKSI.NAMA_PRODUK]) + ', Kas +Rp ' + bagianKas + ', Poin +' + poinReward + ')');

      return {
        success: true,
        message: 'Transaksi ' + trxId + ' DISETUJUI! Kas, poin (+' + poinReward + '), dan peringkat otomatis diperbarui.'
      };
    }

    writeActivityLog_(admin.id, admin.nama, 'Usaha & Affiliate', 'TOLAK_TRANSAKSI', trxId, cleanStr_(target[COL.TRANSAKSI.NAMA_ANGGOTA]), 'Menolak transaksi ' + trxId + ' (' + cleanStr_(target[COL.TRANSAKSI.NAMA_PRODUK]) + ')');
    return { success: true, message: 'Transaksi ' + trxId + ' ditolak.' };
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

// ============================================================================
// MODUL 3: 3 PERINGKAT ANGGOTA (TERBAIK, TERAKTIF, PROFIT TERTINGGI)
// ============================================================================

function getLeaderboardData(auth) {
  verifyUser_(auth, false);
  var anggotaRows = readRows_(SHEETS.ANGGOTA);
  var trxRows = readRows_(SHEETS.TRANSAKSI);

  var memberStats = {};
  for (var i = 0; i < anggotaRows.length; i++) {
    var r = anggotaRows[i];
    if (cleanStr_(r[COL.ANGGOTA.STATUS]) !== 'Aktif') continue;
    var id = cleanStr_(r[COL.ANGGOTA.ID]);
    var poin = toNum_(r[COL.ANGGOTA.TOTAL_POIN]);
    memberStats[id] = {
      id: id,
      nama: cleanStr_(r[COL.ANGGOTA.NAMA]),
      jabatan: cleanStr_(r[COL.ANGGOTA.JABATAN]),
      fotoProfil: cleanStr_(r[COL.ANGGOTA.FOTO_PROFIL]),
      totalPoin: poin,
      badge: getBadgeForPoints_(poin),
      totalClosing: 0,
      totalKonten: 0,
      totalTugas: 0,
      totalOmzet: 0,
      totalProfit: 0,
      bagianAnggota: 0,
      skorTerbaik: poin,
      topPlatform: '-'
    };
  }

  var kontenRows = readRows_(SHEETS.SETOR_KONTEN);
  for (var kc = 0; kc < kontenRows.length; kc++) {
    if (cleanStr_(kontenRows[kc][COL.SETOR_KONTEN.STATUS]) === 'Disetujui') {
      var kIdA = cleanStr_(kontenRows[kc][COL.SETOR_KONTEN.ID_ANGGOTA]);
      if (memberStats[kIdA]) memberStats[kIdA].totalKonten += 1;
    }
  }

  var serahRows = readRows_(SHEETS.SERAH_TUGAS);
  for (var kt = 0; kt < serahRows.length; kt++) {
    if (cleanStr_(serahRows[kt][COL.SERAH_TUGAS.STATUS]) === 'Disetujui') {
      var tIdA = cleanStr_(serahRows[kt][COL.SERAH_TUGAS.ID_ANGGOTA]);
      if (memberStats[tIdA]) memberStats[tIdA].totalTugas += 1;
    }
  }

  var platformTotals = {};
  var memberPlatformProfit = {};

  for (var j = 0; j < trxRows.length; j++) {
    var t = trxRows[j];
    if (cleanStr_(t[COL.TRANSAKSI.STATUS]) !== 'Disetujui') continue;

    var idA = cleanStr_(t[COL.TRANSAKSI.ID_ANGGOTA]);
    var plat = cleanStr_(t[COL.TRANSAKSI.PLATFORM]) || 'Lainnya';
    var omz = toNum_(t[COL.TRANSAKSI.TOTAL_OMZET]);
    var prf = toNum_(t[COL.TRANSAKSI.PROFIT_BERSIH]);
    var hak = toNum_(t[COL.TRANSAKSI.BAGIAN_ANGGOTA]);

    if (!platformTotals[plat]) {
      platformTotals[plat] = { platform: plat, omzet: 0, profit: 0, closing: 0 };
    }
    platformTotals[plat].omzet += omz;
    platformTotals[plat].profit += prf;
    platformTotals[plat].closing += 1;

    if (memberStats[idA]) {
      memberStats[idA].totalClosing += 1;
      memberStats[idA].totalOmzet += omz;
      memberStats[idA].totalProfit += prf;
      memberStats[idA].bagianAnggota += hak;

      if (!memberPlatformProfit[idA]) memberPlatformProfit[idA] = {};
      memberPlatformProfit[idA][plat] = (memberPlatformProfit[idA][plat] || 0) + prf;
    }
  }

  var list = [];
  for (var mId in memberStats) {
    if (memberStats.hasOwnProperty(mId)) {
      var st = memberStats[mId];
      st.skorTerbaik = st.totalPoin + Math.floor(st.totalProfit / 10000);
      if (memberPlatformProfit[mId]) {
        var bestP = '-';
        var bestVal = -1;
        for (var pk in memberPlatformProfit[mId]) {
          if (memberPlatformProfit[mId][pk] > bestVal) {
            bestVal = memberPlatformProfit[mId][pk];
            bestP = pk;
          }
        }
        st.topPlatform = bestP;
      }
      list.push(st);
    }
  }

  var terbaik = list.slice().sort(function (a, b) { return b.skorTerbaik - a.skorTerbaik; });
  var teraktif = list.slice().sort(function (a, b) { return b.totalPoin - a.totalPoin; });
  var profitTertinggi = list.slice().sort(function (a, b) { return b.totalProfit - a.totalProfit; });

  var platformList = [];
  for (var pKey in platformTotals) {
    if (platformTotals.hasOwnProperty(pKey)) {
      platformList.push(platformTotals[pKey]);
    }
  }
  platformList.sort(function (a, b) { return b.profit - a.profit; });

  return {
    success: true,
    terbaik: terbaik,
    teraktif: teraktif,
    profitTertinggi: profitTertinggi,
    platformBreakdown: platformList
  };
}

// ============================================================================
// MODUL 4: KOTAK IDE & VOTING KEGIATAN
// ============================================================================

function getIdeKegiatan(auth, params) {
  params = params || {};
  var search = cleanStr_(params.search).toLowerCase();
  var statusFilter = cleanStr_(params.status);

  var currentUser = verifyUser_(auth, false);

  var votedMap = {};
  if (currentUser) {
    var vRows = readRows_(SHEETS.VOTE);
    for (var v = 0; v < vRows.length; v++) {
      if (cleanStr_(vRows[v][COL.VOTE.ID_ANGGOTA]) === currentUser.id) {
        votedMap[cleanStr_(vRows[v][COL.VOTE.ID_IDE])] = true;
      }
    }
  }

  var anggotaRows = readRows_(SHEETS.ANGGOTA);
  var pengusulMap = {};
  for (var a = 0; a < anggotaRows.length; a++) {
    pengusulMap[cleanStr_(anggotaRows[a][COL.ANGGOTA.ID])] = {
      foto: cleanStr_(anggotaRows[a][COL.ANGGOTA.FOTO_PROFIL]),
      jabatan: cleanStr_(anggotaRows[a][COL.ANGGOTA.JABATAN])
    };
  }

  var rows = readRows_(SHEETS.IDE);
  var filtered = [];
  for (var i = rows.length - 1; i >= 0; i--) {
    var r = rows[i];
    var id = cleanStr_(r[COL.IDE.ID]);
    var judul = cleanStr_(r[COL.IDE.JUDUL]);
    var kat = cleanStr_(r[COL.IDE.KATEGORI]);
    var st = cleanStr_(r[COL.IDE.STATUS]);

    if (statusFilter && statusFilter !== 'Semua' && st !== statusFilter) continue;
    if (search) {
      var hay = (id + ' ' + judul + ' ' + kat + ' ' + cleanStr_(r[COL.IDE.NAMA_PENGUSUL])).toLowerCase();
      if (hay.indexOf(search) === -1) continue;
    }

    var pId = cleanStr_(r[COL.IDE.ID_PENGUSUL]);
    var pInfo = pengusulMap[pId] || {};
    filtered.push({
      id: id,
      judul: judul,
      kategori: kat,
      deskripsi: cleanStr_(r[COL.IDE.DESKRIPSI]),
      idPengusul: pId,
      namaPengusul: cleanStr_(r[COL.IDE.NAMA_PENGUSUL]),
      fotoPengusul: pInfo.foto || '',
      jabatanPengusul: pInfo.jabatan || '',
      jumlahVote: toNum_(r[COL.IDE.JUMLAH_VOTE]),
      status: st,
      tanggalBuat: cleanStr_(r[COL.IDE.TANGGAL_BUAT]),
      hasVoted: Boolean(votedMap[id])
    });
  }

  filtered.sort(function (a, b) { return b.jumlahVote - a.jumlahVote; });

  return {
    success: true,
    data: paginate_(filtered, params.page, params.limit)
  };
}

function submitIde(auth, payload) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var user = verifyUser_(auth, false);
    var judul = cleanStr_(payload.judul);
    if (!judul) throw new Error('Judul ide kegiatan wajib diisi.');

    var sheet = getSheet_(SHEETS.IDE);
    var newId = generateNextId_(sheet, COL.IDE.ID, 'IDE');
    sheet.appendRow([
      newId,
      judul,
      cleanStr_(payload.kategori) || 'Pelatihan Digital',
      cleanStr_(payload.deskripsi),
      user.id,
      user.nama,
      1,
      'Terbuka',
      nowJakarta_()
    ]);

    var sheetVote = getSheet_(SHEETS.VOTE);
    var vId = generateNextId_(sheetVote, COL.VOTE.ID, 'VOT');
    sheetVote.appendRow([vId, newId, user.id, nowJakarta_()]);

    var settings = getSettingsMap_();
    var poinIde = toNum_(settings.POIN_IDE) || 5;
    addMemberPoints_(user.id, poinIde, 'Mengusulkan ide kegiatan: ' + judul);
    writeActivityLog_(user.id, user.nama, 'Ide & Voting', 'USUL_IDE', newId, judul, 'Mengusulkan ide kegiatan baru "' + judul + '" (+' + poinIde + ' poin)');

    return {
      success: true,
      message: 'Ide kegiatan berhasil dikirim! Anda mendapat +' + poinIde + ' poin.'
    };
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function voteIde(auth, idIde) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var user = verifyUser_(auth, false);
    var targetId = cleanStr_(idIde);

    var voteRows = readRows_(SHEETS.VOTE);
    for (var i = 0; i < voteRows.length; i++) {
      if (cleanStr_(voteRows[i][COL.VOTE.ID_IDE]) === targetId &&
          cleanStr_(voteRows[i][COL.VOTE.ID_ANGGOTA]) === user.id) {
        throw new Error('Anda sudah memberikan vote untuk ide ini.');
      }
    }

    var sheetIde = getSheet_(SHEETS.IDE);
    var ideRows = readRows_(SHEETS.IDE);
    var foundRow = -1;
    var currentVotes = 0;
    var judulIde = '';
    for (var j = 0; j < ideRows.length; j++) {
      if (cleanStr_(ideRows[j][COL.IDE.ID]) === targetId) {
        foundRow = j + 2;
        currentVotes = toNum_(ideRows[j][COL.IDE.JUMLAH_VOTE]);
        judulIde = cleanStr_(ideRows[j][COL.IDE.JUDUL]);
        break;
      }
    }
    if (foundRow < 0) throw new Error('Ide kegiatan tidak ditemukan.');

    sheetIde.getRange(foundRow, COL.IDE.JUMLAH_VOTE + 1).setValue(currentVotes + 1);

    var sheetVote = getSheet_(SHEETS.VOTE);
    var vId = generateNextId_(sheetVote, COL.VOTE.ID, 'VOT');
    sheetVote.appendRow([vId, targetId, user.id, nowJakarta_()]);

    var settings = getSettingsMap_();
    var poinVote = toNum_(settings.POIN_VOTE) || 2;
    addMemberPoints_(user.id, poinVote, 'Vote ide kegiatan: ' + judulIde);
    writeActivityLog_(user.id, user.nama, 'Ide & Voting', 'VOTE_IDE', targetId, judulIde, 'Memberikan vote untuk ide "' + judulIde + '" (+' + poinVote + ' poin)');

    return {
      success: true,
      message: 'Vote tercatat! Anda mendapat +' + poinVote + ' poin.'
    };
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function saveIde(auth, payload) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    verifyUser_(auth, true);
    payload = payload || {};
    var editId = cleanStr_(payload.id);
    var judul = cleanStr_(payload.judul);
    if (!editId || !judul) throw new Error('ID dan Judul ide wajib diisi.');
    var sheetIde = getSheet_(SHEETS.IDE);
    var rows = readRows_(SHEETS.IDE);
    for (var i = 0; i < rows.length; i++) {
      if (cleanStr_(rows[i][COL.IDE.ID]) === editId) {
        var r = rows[i];
        var st = cleanStr_(payload.status) || cleanStr_(r[COL.IDE.STATUS]) || 'Terbuka';
        sheetIde.getRange(i + 2, 1, 1, 9).setValues([[
          editId,
          judul,
          cleanStr_(payload.kategori) || cleanStr_(r[COL.IDE.KATEGORI]) || 'Pelatihan Digital',
          payload.deskripsi !== undefined ? cleanStr_(payload.deskripsi) : cleanStr_(r[COL.IDE.DESKRIPSI]),
          cleanStr_(r[COL.IDE.ID_PENGUSUL]),
          cleanStr_(r[COL.IDE.NAMA_PENGUSUL]),
          toNum_(r[COL.IDE.JUMLAH_VOTE]),
          st,
          cleanStr_(r[COL.IDE.TANGGAL_BUAT])
        ]]);
        return { success: true, message: 'Ide "' + judul + '" berhasil diperbarui oleh Admin.' };
      }
    }
    throw new Error('Ide tidak ditemukan.');
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function deleteIde(auth, idIde) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    verifyUser_(auth, true);
    var targetId = cleanStr_(idIde);
    if (!targetId) throw new Error('ID Ide tidak valid.');
    var sheetIde = getSheet_(SHEETS.IDE);
    var rows = readRows_(SHEETS.IDE);
    var deleted = false;
    for (var i = 0; i < rows.length; i++) {
      if (cleanStr_(rows[i][COL.IDE.ID]) === targetId) {
        sheetIde.deleteRow(i + 2);
        deleted = true;
        break;
      }
    }
    if (!deleted) throw new Error('Ide tidak ditemukan.');

    var sheetVote = getSheet_(SHEETS.VOTE);
    var vRows = readRows_(SHEETS.VOTE);
    for (var v = vRows.length - 1; v >= 0; v--) {
      if (cleanStr_(vRows[v][COL.VOTE.ID_IDE]) === targetId) {
        sheetVote.deleteRow(v + 2);
      }
    }
    return { success: true, message: 'Ide kegiatan (' + targetId + ') berhasil dihapus oleh Admin.' };
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function promoteIdeToEvent(auth, payload) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    verifyUser_(auth, true);
    payload = payload || {};
    var idIde = cleanStr_(payload.idIde);
    var sheetIde = getSheet_(SHEETS.IDE);
    var rows = readRows_(SHEETS.IDE);
    var foundRow = -1;
    var ideRow = null;
    for (var i = 0; i < rows.length; i++) {
      if (cleanStr_(rows[i][COL.IDE.ID]) === idIde) {
        foundRow = i + 2;
        ideRow = rows[i];
        break;
      }
    }
    if (!ideRow) throw new Error('Ide tidak ditemukan.');

    var judul = cleanStr_(payload.judul) || cleanStr_(ideRow[COL.IDE.JUDUL]);
    var kategori = cleanStr_(payload.kategori) || cleanStr_(ideRow[COL.IDE.KATEGORI]) || 'Pelatihan Digital';
    var deskripsi = cleanStr_(payload.deskripsi) || cleanStr_(ideRow[COL.IDE.DESKRIPSI]);
    var tgl = cleanStr_(payload.tanggal) || todayJakarta_();
    var wkt = cleanStr_(payload.waktu) || '19:30 WIB';
    var lok = cleanStr_(payload.lokasi) || 'Balai Warga RT 15 RW 25';
    var kuota = Math.max(1, toNum_(payload.kuota) || 50);
    var poin = Math.max(5, toNum_(payload.poinReward) || 20);
    var kode = cleanStr_(payload.kodeAbsensi).toUpperCase() || 'KATAR15';

    sheetIde.getRange(foundRow, COL.IDE.STATUS + 1).setValue('Disetujui Jadi Event');

    var sheetEv = getSheet_(SHEETS.EVENT);
    var newEvId = generateNextId_(sheetEv, COL.EVENT.ID, 'EVT');
    sheetEv.appendRow([newEvId, judul, kategori, tgl, wkt, lok, deskripsi, kuota, poin, kode, 'Akan Datang']);

    return {
      success: true,
      eventId: newEvId,
      message: 'Ide disetujui & resmi dibuat menjadi Event (' + newEvId + ') di menu Event!'
    };
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function updateIdeStatus(auth, idIde, status) {
  if (cleanStr_(status) === 'Disetujui Jadi Event') {
    return promoteIdeToEvent(auth, { idIde: idIde });
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    verifyUser_(auth, true);
    var sheetIde = getSheet_(SHEETS.IDE);
    var rows = readRows_(SHEETS.IDE);
    for (var i = 0; i < rows.length; i++) {
      if (cleanStr_(rows[i][COL.IDE.ID]) === cleanStr_(idIde)) {
        sheetIde.getRange(i + 2, COL.IDE.STATUS + 1).setValue(cleanStr_(status));
        return { success: true, message: 'Status ide diperbarui menjadi ' + status + '.' };
      }
    }
    throw new Error('Ide tidak ditemukan.');
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

// ============================================================================
// MODUL 5: TRANSPARANSI KAS, ANGGOTA & PENGATURAN
// ============================================================================

function resolveKasMemberId_(kasRow, memberList, memberMap) {
  var directId = cleanStr_(kasRow[COL.KAS.ID_ANGGOTA]);
  if (directId && memberMap[directId]) return directId;
  var ket = cleanStr_(kasRow[COL.KAS.KETERANGAN]).toLowerCase();
  if (!ket) return '';
  for (var i = 0; i < memberList.length; i++) {
    var m = memberList[i];
    if (ket.indexOf(m.id.toLowerCase()) !== -1 || (m.nama && ket.indexOf(m.nama.toLowerCase()) !== -1)) {
      return m.id;
    }
  }
  return '';
}

function getKasOrganisasi(auth, params) {
  verifyUser_(auth, false);
  params = params || {};
  var search = cleanStr_(params.search).toLowerCase();
  var tipe = cleanStr_(params.tipe);
  var filterKategori = cleanStr_(params.kategori);
  var rows = readRows_(SHEETS.KAS);

  var anggotaRows = readRows_(SHEETS.ANGGOTA);
  var memberChoices = [];
  var memberStats = {};
  for (var a = 0; a < anggotaRows.length; a++) {
    if (cleanStr_(anggotaRows[a][COL.ANGGOTA.STATUS]) !== 'Aktif') continue;
    var aId = cleanStr_(anggotaRows[a][COL.ANGGOTA.ID]);
    var aNama = cleanStr_(anggotaRows[a][COL.ANGGOTA.NAMA]);
    memberChoices.push({ id: aId, nama: aNama });
    memberStats[aId] = { id: aId, nama: aNama, totalKontribusi: 0, jumlahSetoran: 0 };
  }

  var eventRows = readRows_(SHEETS.EVENT);
  var eventChoices = [];
  for (var ev = eventRows.length - 1; ev >= 0; ev--) {
    eventChoices.push({
      id: cleanStr_(eventRows[ev][COL.EVENT.ID]),
      judul: cleanStr_(eventRows[ev][COL.EVENT.JUDUL]),
      tanggal: cleanStr_(eventRows[ev][COL.EVENT.TANGGAL])
    });
  }

  var totalMasuk = 0;
  var totalKeluar = 0;
  var totalDonatur = 0;
  var totalEventMasuk = 0;
  var totalWirausahaMasuk = 0;
  var filtered = [];
  var donaturItems = [];
  var wirausahaItems = [];

  for (var i = rows.length - 1; i >= 0; i--) {
    var r = rows[i];
    var nom = toNum_(r[COL.KAS.NOMINAL]);
    var tp = cleanStr_(r[COL.KAS.TIPE]);
    var id = cleanStr_(r[COL.KAS.ID]);
    var tgl = cleanStr_(r[COL.KAS.TANGGAL]);
    var ket = cleanStr_(r[COL.KAS.KETERANGAN]);
    var kat = cleanStr_(r[COL.KAS.KATEGORI]);
    var pencatat = cleanStr_(r[COL.KAS.PENCATAT]);
    var resolvedIdAgt = resolveKasMemberId_(r, memberChoices, memberStats);

    if (tp === 'Masuk') totalMasuk += nom;
    else totalKeluar += nom;

    var rec = {
      id: id,
      tanggal: tgl,
      tipe: tp,
      kategori: kat,
      keterangan: ket,
      nominal: nom,
      pencatat: pencatat,
      idAnggota: resolvedIdAgt
    };

    if (tp === 'Masuk' && (kat === 'Donatur' || kat === 'Donasi' || kat === 'Pemasukan Event')) {
      if (kat === 'Pemasukan Event') totalEventMasuk += nom;
      else totalDonatur += nom;
      donaturItems.push(rec);
    }

    if (tp === 'Masuk' && (kat === 'Wirausaha Anggota' || kat === 'Profit Usaha & Affiliate')) {
      totalWirausahaMasuk += nom;
      wirausahaItems.push(rec);
      if (resolvedIdAgt && memberStats[resolvedIdAgt]) {
        memberStats[resolvedIdAgt].totalKontribusi += nom;
        memberStats[resolvedIdAgt].jumlahSetoran += 1;
      }
    }

    if (tipe && tipe !== 'Semua' && tp !== tipe) continue;
    if (filterKategori && filterKategori !== 'Semua' && kat !== filterKategori) continue;
    if (search) {
      var hay = (id + ' ' + ket + ' ' + kat).toLowerCase();
      if (hay.indexOf(search) === -1) continue;
    }

    filtered.push(rec);
  }

  var wirausahaByMember = [];
  for (var wKey in memberStats) {
    if (!memberStats.hasOwnProperty(wKey)) continue;
    if (memberStats[wKey].totalKontribusi > 0 || memberStats[wKey].jumlahSetoran > 0) {
      wirausahaByMember.push(memberStats[wKey]);
    }
  }
  wirausahaByMember.sort(function (a, b) { return b.totalKontribusi - a.totalKontribusi; });

  return {
    success: true,
    totals: {
      masuk: totalMasuk,
      keluar: totalKeluar,
      saldo: totalMasuk - totalKeluar
    },
    memberChoices: memberChoices,
    donaturEventSummary: {
      totalDonatur: totalDonatur,
      totalEvent: totalEventMasuk,
      totalGabungan: totalDonatur + totalEventMasuk,
      items: donaturItems,
      eventChoices: eventChoices
    },
    wirausahaSummary: {
      totalDanaMasuk: totalWirausahaMasuk,
      jumlahSetoran: wirausahaItems.length,
      byMember: wirausahaByMember,
      items: wirausahaItems,
      memberChoices: memberChoices
    },
    data: paginate_(filtered, params.page, params.limit)
  };
}

function saveKas(auth, payload) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var admin = verifyUser_(auth, true);
    var nom = Math.max(0, toNum_(payload.nominal));
    if (nom <= 0) throw new Error('Nominal kas harus lebih dari 0.');
    if (!cleanStr_(payload.keterangan)) throw new Error('Keterangan kas wajib diisi.');

    var sheet = getSheet_(SHEETS.KAS);
    var editId = cleanStr_(payload.id);
    var tglVal = cleanStr_(payload.tanggal) || todayJakarta_();
    var tipeVal = cleanStr_(payload.tipe) === 'Keluar' ? 'Keluar' : 'Masuk';
    var katVal = cleanStr_(payload.kategori) || 'Lainnya';
    var ketVal = cleanStr_(payload.keterangan);
    var idAgtVal = cleanStr_(payload.idAnggota);

    if (editId) {
      var rows = readRows_(SHEETS.KAS);
      for (var i = 0; i < rows.length; i++) {
        if (cleanStr_(rows[i][COL.KAS.ID]) === editId) {
          sheet.getRange(i + 2, 1, 1, 8).setValues([[
            editId, tglVal, tipeVal, katVal, ketVal, nom, admin.nama, idAgtVal
          ]]);
          writeActivityLog_(admin.id, admin.nama, 'Kas & Arisan', 'EDIT_KAS', editId, katVal, 'Mengubah catatan kas ' + editId + ' (' + tipeVal + ' Rp ' + nom + ' — ' + ketVal + ')');
          return { success: true, message: 'Catatan kas (' + editId + ') berhasil diperbarui oleh Admin.' };
        }
      }
      throw new Error('Catatan kas tidak ditemukan.');
    }

    var newId = generateNextId_(sheet, COL.KAS.ID, 'KAS');
    sheet.appendRow([newId, tglVal, tipeVal, katVal, ketVal, nom, admin.nama, idAgtVal]);
    writeActivityLog_(admin.id, admin.nama, 'Kas & Arisan', 'CATAT_KAS', newId, katVal, 'Mencatat kas ' + tipeVal + ' Rp ' + nom + ' (' + katVal + ' — ' + ketVal + ')');

    return { success: true, message: 'Catatan kas (' + newId + ') berhasil disimpan.' };
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function getAnggotaList(auth, params) {
  verifyUser_(auth, true);
  params = params || {};
  var search = cleanStr_(params.search).toLowerCase();
  var peran = cleanStr_(params.peran);
  var statusFilter = cleanStr_(params.status);
  var rows = readRows_(SHEETS.ANGGOTA);
  var hasAdmin = hasExplicitAdmin_(rows);
  var filtered = [];

  for (var i = rows.length - 1; i >= 0; i--) {
    var r = rows[i];
    var id = cleanStr_(r[COL.ANGGOTA.ID]);
    var nama = cleanStr_(r[COL.ANGGOTA.NAMA]);
    var hp = cleanStr_(r[COL.ANGGOTA.NO_HP]);
    var pr = cleanStr_(r[COL.ANGGOTA.PERAN]);
    var jab = cleanStr_(r[COL.ANGGOTA.JABATAN]);
    var st = cleanStr_(r[COL.ANGGOTA.STATUS]);

    if (peran && peran !== 'Semua' && pr !== peran) continue;
    if (statusFilter && statusFilter !== 'Semua' && st !== statusFilter) continue;
    if (search) {
      var hay = (id + ' ' + nama + ' ' + hp + ' ' + jab).toLowerCase();
      if (hay.indexOf(search) === -1) continue;
    }

    filtered.push(mapUserFromRow_(r, hasAdmin));
  }

  return {
    success: true,
    data: paginate_(filtered, params.page, params.limit)
  };
}

function verifyMemberRegistration(auth, idAnggota, decision) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var admin = verifyUser_(auth, true);
    if (decision !== 'Aktif' && decision !== 'Ditolak') {
      throw new Error('Keputusan harus Aktif atau Ditolak.');
    }
    var targetId = cleanStr_(idAnggota);
    var sheet = getSheet_(SHEETS.ANGGOTA);
    var rows = readRows_(SHEETS.ANGGOTA);
    for (var i = 0; i < rows.length; i++) {
      if (cleanStr_(rows[i][COL.ANGGOTA.ID]) === targetId) {
        var oldStatus = cleanStr_(rows[i][COL.ANGGOTA.STATUS]);
        var namaTarget = cleanStr_(rows[i][COL.ANGGOTA.NAMA]);
        sheet.getRange(i + 2, COL.ANGGOTA.STATUS + 1).setValue(decision);
        writeActivityLog_(admin.id, admin.nama, 'Perubahan Anggota', decision === 'Aktif' ? 'ACC_ANGGOTA' : 'TOLAK_ANGGOTA', targetId, namaTarget, 'Status: "' + oldStatus + '" -> "' + decision + '"');
        return {
          success: true,
          message: decision === 'Aktif'
            ? 'Anggota ' + namaTarget + ' disetujui (Aktif)!'
            : 'Pendaftaran ' + namaTarget + ' ditolak.'
        };
      }
    }
    throw new Error('Anggota tidak ditemukan.');
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function validateFotoInput_(raw) {
  var s = cleanStr_(raw);
  if (!s) return '';
  if (s.length > 40000) {
    throw new Error('Ukuran foto terlalu besar. Gunakan foto yang lebih kecil.');
  }
  if (s.indexOf('data:image/') !== 0 && s.indexOf('https://') !== 0) {
    throw new Error('Format foto tidak valid. Gunakan file gambar atau URL HTTPS.');
  }
  return s;
}

function updateMyProfilePhoto(auth, fotoProfil) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var user = verifyUser_(auth, true);
    var safeFoto = validateFotoInput_(fotoProfil);
    var sheet = getSheet_(SHEETS.ANGGOTA);
    var cell = sheet.getRange(user.rowIndex, COL.ANGGOTA.FOTO_PROFIL + 1);
    var hadOld = Boolean(cleanStr_(cell.getValue()));
    if (!safeFoto) {
      cell.clearContent();
    } else {
      cell.setValue(safeFoto);
    }
    writeActivityLog_(user.id, user.nama, 'Perubahan Anggota', 'EDIT_FOTO_PROFIL', user.id, user.nama, safeFoto ? (hadOld ? 'Foto profil diganti' : 'Foto profil ditambahkan') : 'Foto profil dihapus');
    return {
      success: true,
      message: safeFoto
        ? (hadOld ? 'Foto profil diperbarui & foto lama otomatis dihapus dari database!' : 'Foto profil berhasil disimpan!')
        : 'Foto profil dihapus dari database.',
      fotoProfil: safeFoto
    };
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function updateMyProfile(auth, payload) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var user = verifyUser_(auth, true);
    payload = payload || {};
    var sheet = getSheet_(SHEETS.ANGGOTA);
    var rows = readRows_(SHEETS.ANGGOTA);
    var hasAdmin = hasExplicitAdmin_(rows);
    var row = rows[user.rowIndex - 2];
    if (!row) throw new Error('Data anggota tidak ditemukan.');

    var oldFotoProf = cleanStr_(row[COL.ANGGOTA.FOTO_PROFIL]);
    var fotoVal = payload.fotoProfil !== undefined
      ? validateFotoInput_(payload.fotoProfil)
      : oldFotoProf;

    var updated = [
      user.id,
      cleanStr_(payload.nama) || user.nama,
      cleanStr_(row[COL.ANGGOTA.NO_HP]),
      cleanStr_(row[COL.ANGGOTA.PIN]),
      user.peran,
      cleanStr_(payload.jabatan) || user.jabatan,
      toNum_(row[COL.ANGGOTA.TOTAL_POIN]),
      cleanStr_(row[COL.ANGGOTA.STATUS]),
      cleanStr_(row[COL.ANGGOTA.TANGGAL_GABUNG]),
      fotoVal,
      payload.tglLahir !== undefined ? cleanStr_(payload.tglLahir) : cleanStr_(row[COL.ANGGOTA.TGL_LAHIR]),
      payload.alamat !== undefined ? cleanStr_(payload.alamat) : cleanStr_(row[COL.ANGGOTA.ALAMAT]),
      payload.email !== undefined ? cleanStr_(payload.email) : cleanStr_(row[COL.ANGGOTA.EMAIL]),
      payload.ig !== undefined ? cleanStr_(payload.ig) : cleanStr_(row[COL.ANGGOTA.IG]),
      payload.tiktok !== undefined ? cleanStr_(payload.tiktok) : cleanStr_(row[COL.ANGGOTA.TIKTOK]),
      payload.yt !== undefined ? cleanStr_(payload.yt) : cleanStr_(row[COL.ANGGOTA.YT]),
      payload.fb !== undefined ? cleanStr_(payload.fb) : cleanStr_(row[COL.ANGGOTA.FB])
    ];
    writeAnggotaRow_(sheet, user.rowIndex, updated);
    if (!fotoVal) {
      sheet.getRange(user.rowIndex, COL.ANGGOTA.FOTO_PROFIL + 1).clearContent();
    }
    var diffSelf = buildMemberDiff_(row, updated, false);
    writeActivityLog_(user.id, user.nama, 'Perubahan Anggota', 'EDIT_PROFIL_SENDIRI', user.id, updated[COL.ANGGOTA.NAMA], diffSelf);
    var replacedMsg = (payload.fotoProfil !== undefined && oldFotoProf && oldFotoProf !== fotoVal)
      ? ' (Foto lama otomatis dihapus dari database).'
      : '';
    return {
      success: true,
      message: 'Profil & biodata berhasil diperbarui!' + replacedMsg,
      user: mapUserFromRow_(updated, hasAdmin)
    };
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function saveAnggota(auth, payload) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var admin = verifyUser_(auth, true);
    var nama = cleanStr_(payload.nama);
    var hp = normalizePhone_(payload.noHp);
    if (!nama || !hp) throw new Error('Nama lengkap dan Nomor HP wajib diisi.');

    var sheet = getSheet_(SHEETS.ANGGOTA);
    var rows = readRows_(SHEETS.ANGGOTA);
    var hasAdmin = hasExplicitAdmin_(rows);
    var editId = cleanStr_(payload.id);

    var peranInput = cleanStr_(payload.peran);
    var peranValid = (peranInput === 'Admin' || peranInput === 'Pengurus') ? peranInput : 'Anggota';

    var activeAdminCount = 0;
    for (var ac = 0; ac < rows.length; ac++) {
      if (cleanStr_(rows[ac][COL.ANGGOTA.STATUS]) === 'Aktif' && isRowAdmin_(rows[ac], hasAdmin)) {
        activeAdminCount++;
      }
    }

    for (var i = 0; i < rows.length; i++) {
      var rowId = cleanStr_(rows[i][COL.ANGGOTA.ID]);
      var rowHp = normalizePhone_(rows[i][COL.ANGGOTA.NO_HP]);
      if (rowHp === hp && rowId !== editId) {
        throw new Error('Nomor HP sudah dipakai oleh anggota lain (' + rowId + ').');
      }
    }

    if (editId) {
      for (var j = 0; j < rows.length; j++) {
        if (cleanStr_(rows[j][COL.ANGGOTA.ID]) === editId) {
          var rowNum = j + 2;
          var oldPin = cleanStr_(rows[j][COL.ANGGOTA.PIN]);
          var rawNewPin = cleanStr_(payload.pin);
          var newPin = rawNewPin ? hashPin_(rawNewPin) : oldPin;
          var oldFotoAgt = cleanStr_(rows[j][COL.ANGGOTA.FOTO_PROFIL]);
          var fotoVal = payload.fotoProfil !== undefined
            ? validateFotoInput_(payload.fotoProfil)
            : oldFotoAgt;
          var stValid = cleanStr_(payload.status);
          if (['Aktif', 'Nonaktif', 'Menunggu ACC', 'Ditolak'].indexOf(stValid) === -1) {
            stValid = 'Aktif';
          }

          var wasActiveAdmin = (cleanStr_(rows[j][COL.ANGGOTA.STATUS]) === 'Aktif' && isRowAdmin_(rows[j], hasAdmin));
          var willBeAdmin = (peranValid === 'Admin' || (!hasAdmin && peranValid === 'Pengurus'));
          if (wasActiveAdmin && (stValid !== 'Aktif' || !willBeAdmin) && activeAdminCount <= 1) {
            throw new Error('Tidak dapat menurunkan/menonaktifkan Admin aktif terakhir.');
          }

          var oldPoinVal = toNum_(rows[j][COL.ANGGOTA.TOTAL_POIN]);
          var finalPoinVal = oldPoinVal;
          if (payload.totalPoin !== undefined && payload.totalPoin !== '' && payload.totalPoin !== null) {
            finalPoinVal = Math.max(0, Math.round(toNum_(payload.totalPoin)));
          }

          var updatedRow17 = [
            editId,
            sanitizeCell_(nama),
            hp,
            newPin,
            peranValid,
            sanitizeCell_(payload.jabatan) || 'Anggota',
            finalPoinVal,
            stValid,
            cleanStr_(rows[j][COL.ANGGOTA.TANGGAL_GABUNG]) || todayJakarta_(),
            fotoVal,
            payload.tglLahir !== undefined ? sanitizeCell_(payload.tglLahir) : cleanStr_(rows[j][COL.ANGGOTA.TGL_LAHIR]),
            payload.alamat !== undefined ? sanitizeCell_(payload.alamat) : cleanStr_(rows[j][COL.ANGGOTA.ALAMAT]),
            payload.email !== undefined ? sanitizeCell_(payload.email) : cleanStr_(rows[j][COL.ANGGOTA.EMAIL]),
            payload.ig !== undefined ? sanitizeCell_(payload.ig) : cleanStr_(rows[j][COL.ANGGOTA.IG]),
            payload.tiktok !== undefined ? sanitizeCell_(payload.tiktok) : cleanStr_(rows[j][COL.ANGGOTA.TIKTOK]),
            payload.yt !== undefined ? sanitizeCell_(payload.yt) : cleanStr_(rows[j][COL.ANGGOTA.YT]),
            payload.fb !== undefined ? sanitizeCell_(payload.fb) : cleanStr_(rows[j][COL.ANGGOTA.FB])
          ];
          writeAnggotaRow_(sheet, rowNum, updatedRow17);
          if (!fotoVal) {
            sheet.getRange(rowNum, COL.ANGGOTA.FOTO_PROFIL + 1).clearContent();
          }
          var diffAdmin = buildMemberDiff_(rows[j], updatedRow17, Boolean(rawNewPin));
          writeActivityLog_(admin.id, admin.nama, 'Perubahan Anggota', 'EDIT_ANGGOTA', editId, updatedRow17[COL.ANGGOTA.NAMA], diffAdmin);

          if (finalPoinVal !== oldPoinVal) {
            var deltaEdit = finalPoinVal - oldPoinVal;
            var noteEdit = cleanStr_(payload.poinNote) || ('Edit manual Admin (' + admin.nama + ')');
            var sheetLog = getSheet_(SHEETS.LOG_POIN);
            var idLog = generateNextId_(sheetLog, COL.LOG_POIN.ID, 'POI');
            sheetLog.appendRow([idLog, editId, 'Penyesuaian Poin Admin: ' + noteEdit, deltaEdit, nowJakarta_()]);
          }
          var ppMsg = (payload.fotoProfil !== undefined && oldFotoAgt && oldFotoAgt !== fotoVal)
            ? ' (PP lama otomatis dihapus dari database).'
            : '';
          return { success: true, message: 'Data anggota ' + nama + ' berhasil diperbarui.' + ppMsg };
        }
      }
      throw new Error('Anggota tidak ditemukan.');
    } else {
      var newId = generateNextId_(sheet, COL.ANGGOTA.ID, 'AGT');
      var initPin = cleanStr_(payload.pin) || '123456';
      var initFoto = payload.fotoProfil ? validateFotoInput_(payload.fotoProfil) : '';
      var targetRowNew = sheet.getLastRow() + 1;
      writeAnggotaRow_(sheet, targetRowNew, [
        newId,
        sanitizeCell_(nama),
        hp,
        hashPin_(initPin),
        peranValid,
        sanitizeCell_(payload.jabatan) || 'Anggota',
        0,
        cleanStr_(payload.status) === 'Nonaktif' ? 'Nonaktif' : 'Aktif',
        todayJakarta_(),
        initFoto,
        sanitizeCell_(payload.tglLahir),
        sanitizeCell_(payload.alamat),
        sanitizeCell_(payload.email),
        sanitizeCell_(payload.ig),
        sanitizeCell_(payload.tiktok),
        sanitizeCell_(payload.yt),
        sanitizeCell_(payload.fb)
      ]);
      writeSecurityLog_(admin.id, admin.nama, 'ADD_MEMBER', 'INFO', 'Menambah anggota baru ' + newId + ' (' + nama + ') dengan PIN terenkripsi SHA-256.');
      writeActivityLog_(admin.id, admin.nama, 'Perubahan Anggota', 'TAMBAH_ANGGOTA', newId, nama, 'Admin menambahkan anggota baru (Peran: ' + peranValid + ', No. HP: ' + hp + ', Status: ' + (cleanStr_(payload.status) === 'Nonaktif' ? 'Nonaktif' : 'Aktif') + ')');
      return { success: true, message: 'Anggota baru (' + newId + ') berhasil ditambahkan. PIN awal: ' + initPin };
    }
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function deleteAnggota(auth, idAnggota) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var admin = verifyUser_(auth, true);
    var targetId = cleanStr_(idAnggota);
    if (!targetId) throw new Error('ID Anggota wajib dipilih.');
    if (targetId === admin.id) {
      throw new Error('Anda tidak dapat menghapus akun Admin Anda sendiri yang sedang digunakan login.');
    }

    var sheet = getSheet_(SHEETS.ANGGOTA);
    var rows = readRows_(SHEETS.ANGGOTA);
    var hasAdmin = hasExplicitAdmin_(rows);
    var activeAdminCount = 0;
    for (var ac = 0; ac < rows.length; ac++) {
      if (cleanStr_(rows[ac][COL.ANGGOTA.STATUS]) === 'Aktif' && isRowAdmin_(rows[ac], hasAdmin)) {
        activeAdminCount++;
      }
    }

    for (var i = 0; i < rows.length; i++) {
      if (cleanStr_(rows[i][COL.ANGGOTA.ID]) === targetId) {
        var targetNama = cleanStr_(rows[i][COL.ANGGOTA.NAMA]);
        var isTargetActiveAdmin = (cleanStr_(rows[i][COL.ANGGOTA.STATUS]) === 'Aktif' && isRowAdmin_(rows[i], hasAdmin));
        if (isTargetActiveAdmin && activeAdminCount <= 1) {
          throw new Error('Tidak dapat menghapus Admin aktif terakhir agar sistem tidak terkunci.');
        }
        var targetPeran = cleanStr_(rows[i][COL.ANGGOTA.PERAN]);
        var targetPoin = toNum_(rows[i][COL.ANGGOTA.TOTAL_POIN]);
        sheet.deleteRow(i + 2);
        writeSecurityLog_(admin.id, admin.nama, 'DELETE_MEMBER', 'WARNING', 'Menghapus anggota ' + targetNama + ' (' + targetId + ').');
        writeActivityLog_(admin.id, admin.nama, 'Perubahan Anggota', 'HAPUS_ANGGOTA', targetId, targetNama, 'Menghapus anggota permanen (Peran terakhir: ' + targetPeran + ', Poin terakhir: ' + targetPoin + ')');
        return { success: true, message: 'Anggota ' + targetNama + ' (' + targetId + ') berhasil dihapus oleh Admin.' };
      }
    }
    throw new Error('Anggota tidak ditemukan.');
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function adjustMemberPoints(auth, payload) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var admin = verifyUser_(auth, true);
    payload = payload || {};
    var targetId = cleanStr_(payload.idAnggota);
    var mode = cleanStr_(payload.mode) || 'add';
    var amount = Math.max(0, Math.round(toNum_(payload.nilai)));
    var alasan = cleanStr_(payload.alasan) || ('Penyesuaian oleh Admin (' + admin.nama + ')');
    if (!targetId) throw new Error('ID Anggota wajib dipilih.');

    var sheet = getSheet_(SHEETS.ANGGOTA);
    var rows = readRows_(SHEETS.ANGGOTA);
    for (var i = 0; i < rows.length; i++) {
      if (cleanStr_(rows[i][COL.ANGGOTA.ID]) === targetId) {
        var oldPoin = toNum_(rows[i][COL.ANGGOTA.TOTAL_POIN]);
        var newPoin = oldPoin;
        if (mode === 'add') newPoin = oldPoin + amount;
        else if (mode === 'sub') newPoin = Math.max(0, oldPoin - amount);
        else if (mode === 'set') newPoin = amount;
        else if (mode === 'reset') newPoin = 0;

        var delta = newPoin - oldPoin;
        sheet.getRange(i + 2, COL.ANGGOTA.TOTAL_POIN + 1).setValue(newPoin);

        if (delta !== 0) {
          var sheetLog = getSheet_(SHEETS.LOG_POIN);
          var idLog = generateNextId_(sheetLog, COL.LOG_POIN.ID, 'POI');
          sheetLog.appendRow([idLog, targetId, 'Poin Admin (' + (delta >= 0 ? '+' : '') + delta + '): ' + alasan, delta, nowJakarta_()]);
          writeActivityLog_(admin.id, admin.nama, 'Perubahan Anggota', 'UBAH_POIN', targetId, cleanStr_(rows[i][COL.ANGGOTA.NAMA]), 'Poin: ' + oldPoin + ' -> ' + newPoin + ' (' + (delta >= 0 ? '+' : '') + delta + ') | Alasan: ' + alasan);
        }

        return {
          success: true,
          newPoin: newPoin,
          message: 'Poin ' + cleanStr_(rows[i][COL.ANGGOTA.NAMA]) + ' diperbarui: ' + oldPoin + ' -> ' + newPoin + ' Poin.'
        };
      }
    }
    throw new Error('Anggota tidak ditemukan.');
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function resetAllMemberPoints(auth, alasan) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var admin = verifyUser_(auth, true);
    var reason = cleanStr_(alasan) || ('Reset periode baru oleh ' + admin.nama);
    var sheet = getSheet_(SHEETS.ANGGOTA);
    var rows = readRows_(SHEETS.ANGGOTA);
    var sheetLog = getSheet_(SHEETS.LOG_POIN);
    var now = nowJakarta_();
    var resetCount = 0;

    for (var i = 0; i < rows.length; i++) {
      var oldPoin = toNum_(rows[i][COL.ANGGOTA.TOTAL_POIN]);
      if (oldPoin > 0) {
        var aId = cleanStr_(rows[i][COL.ANGGOTA.ID]);
        sheet.getRange(i + 2, COL.ANGGOTA.TOTAL_POIN + 1).setValue(0);
        var idLog = generateNextId_(sheetLog, COL.LOG_POIN.ID, 'POI');
        sheetLog.appendRow([idLog, aId, 'Reset Poin Massal: ' + reason, -oldPoin, now]);
        resetCount++;
      }
    }

    if (resetCount > 0) {
      writeActivityLog_(admin.id, admin.nama, 'Perubahan Anggota', 'RESET_POIN_MASSAL', 'SEMUA', resetCount + ' Anggota', 'Reset total poin ' + resetCount + ' anggota ke 0 | Alasan: ' + reason);
    }

    return {
      success: true,
      resetCount: resetCount,
      message: resetCount > 0
        ? 'Berhasil mereset poin ' + resetCount + ' anggota menjadi 0 Poin.'
        : 'Seluruh poin anggota saat ini sudah 0.'
    };
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function savePengaturan(auth, payload) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var admin = verifyUser_(auth, true);
    var keysToUpdate = [
      'NAMA_ORGANISASI', 'WILAYAH', 'NO_WA_ADMIN', 'LOGO_URL',
      'POIN_TRANSAKSI', 'POIN_KONTEN', 'POIN_IDE', 'POIN_VOTE',
      'LINK_TIKTOK', 'LINK_IG', 'LINK_YT', 'LINK_FB', 'LINK_SHOPEE', 'LINK_TOKOPEDIA',
      'PINNED_EVENT_ID', 'PINNED_PRODUK_ID', 'AGENDA_PENTING'
    ];
    var urlKeys = {
      LOGO_URL: true, LINK_TIKTOK: true, LINK_IG: true,
      LINK_YT: true, LINK_FB: true, LINK_SHOPEE: true, LINK_TOKOPEDIA: true
    };

    for (var k = 0; k < keysToUpdate.length; k++) {
      var key = keysToUpdate[k];
      if (payload[key] === undefined) continue;
      var val = payload[key];
      if (urlKeys[key]) {
        val = validateSafeUrl_(val, true);
      } else if (typeof val === 'string') {
        val = sanitizeCell_(val);
      }
      upsertSettingKey_(key, val);
    }
    writeSecurityLog_(admin.id, admin.nama, 'UPDATE_SETTINGS', 'INFO', 'Memperbarui pengaturan organisasi.');
    writeActivityLog_(admin.id, admin.nama, 'Pengaturan & Sistem', 'UBAH_PENGATURAN', 'PENGATURAN', 'Organisasi', 'Admin memperbarui konfigurasi organisasi, poin, medsos, atau pengumuman beranda.');
    return { success: true, message: 'Pengaturan organisasi berhasil disimpan.' };
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

// ============================================================================
// MODUL 6: ARISAN & KAS ANGGOTA
// ============================================================================

function getArisanList(auth, params) {
  verifyUser_(auth, false);
  params = params || {};
  var periodeFilter = cleanStr_(params.periode);
  var search = cleanStr_(params.search).toLowerCase();
  var rows = readRows_(SHEETS.ARISAN);

  var periodeSet = {};
  var totalPoolLunas = 0;
  var totalMenang = 0;
  var filtered = [];

  for (var i = rows.length - 1; i >= 0; i--) {
    var r = rows[i];
    var per = cleanStr_(r[COL.ARISAN.PERIODE]);
    if (per) periodeSet[per] = true;
    if (periodeFilter && periodeFilter !== 'Semua' && per !== periodeFilter) continue;

    var nama = cleanStr_(r[COL.ARISAN.NAMA_ANGGOTA]);
    var id = cleanStr_(r[COL.ARISAN.ID]);
    if (search && (id + ' ' + nama + ' ' + per).toLowerCase().indexOf(search) === -1) continue;

    var nom = toNum_(r[COL.ARISAN.NOMINAL]);
    var stBayar = cleanStr_(r[COL.ARISAN.STATUS_BAYAR]);
    var stMenang = cleanStr_(r[COL.ARISAN.STATUS_MENANG]);
    if (stBayar === 'Lunas') totalPoolLunas += nom;
    if (stMenang === 'Menang') totalMenang += 1;

    filtered.push({
      id: id,
      periode: per,
      idAnggota: cleanStr_(r[COL.ARISAN.ID_ANGGOTA]),
      namaAnggota: nama,
      nominal: nom,
      statusBayar: stBayar,
      statusMenang: stMenang,
      tanggalCatat: cleanStr_(r[COL.ARISAN.TANGGAL_CATAT]),
      catatan: cleanStr_(r[COL.ARISAN.CATATAN])
    });
  }

  var periods = [];
  for (var pk in periodeSet) {
    if (periodeSet.hasOwnProperty(pk)) periods.push(pk);
  }
  periods.sort().reverse();

  return {
    success: true,
    periods: periods,
    summary: { totalPoolLunas: totalPoolLunas, totalMenang: totalMenang, jumlahPeserta: filtered.length },
    data: paginate_(filtered, params.page, params.limit)
  };
}

function saveArisanEntry(auth, payload) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var admin = verifyUser_(auth, true);
    var periode = cleanStr_(payload.periode) || Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM');
    var nom = Math.max(1000, toNum_(payload.nominal));
    var idAnggota = cleanStr_(payload.idAnggota);
    var statusBayar = cleanStr_(payload.statusBayar) === 'Lunas' ? 'Lunas' : 'Belum';
    var catatan = cleanStr_(payload.catatan) || ('Arisan periode ' + periode);

    var sheetArs = getSheet_(SHEETS.ARISAN);
    var existingRows = readRows_(SHEETS.ARISAN);
    var existingMap = {};
    for (var k = 0; k < existingRows.length; k++) {
      if (cleanStr_(existingRows[k][COL.ARISAN.PERIODE]) === periode) {
        existingMap[cleanStr_(existingRows[k][COL.ARISAN.ID_ANGGOTA])] = true;
      }
    }

    var anggotaRows = readRows_(SHEETS.ANGGOTA);
    var targets = [];
    for (var i = 0; i < anggotaRows.length; i++) {
      var r = anggotaRows[i];
      if (cleanStr_(r[COL.ANGGOTA.STATUS]) !== 'Aktif') continue;
      var aId = cleanStr_(r[COL.ANGGOTA.ID]);
      if (idAnggota === 'SEMUA' || aId === idAnggota) {
        if (!existingMap[aId]) {
          targets.push({ id: aId, nama: cleanStr_(r[COL.ANGGOTA.NAMA]) });
        }
      }
    }

    if (targets.length === 0) {
      throw new Error('Tidak ada peserta baru yang perlu ditambahkan untuk periode ' + periode + '.');
    }

    var sheetKas = getSheet_(SHEETS.KAS);
    var now = nowJakarta_();
    var tgl = todayJakarta_();

    for (var t = 0; t < targets.length; t++) {
      var arsId = generateNextId_(sheetArs, COL.ARISAN.ID, 'ARS');
      sheetArs.appendRow([arsId, periode, targets[t].id, targets[t].nama, nom, statusBayar, 'Belum', now, catatan]);
      if (statusBayar === 'Lunas') {
        var kasId = generateNextId_(sheetKas, COL.KAS.ID, 'KAS');
        sheetKas.appendRow([kasId, tgl, 'Masuk', 'Arisan', 'Setoran Arisan ' + periode + ' - ' + targets[t].nama, nom, admin.nama, targets[t].id]);
      }
    }

    return { success: true, message: targets.length + ' peserta arisan periode ' + periode + ' berhasil ditambahkan.' };
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function toggleArisanBayar(auth, idArisan) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var admin = verifyUser_(auth, true);
    var sheetArs = getSheet_(SHEETS.ARISAN);
    var rows = readRows_(SHEETS.ARISAN);
    for (var i = 0; i < rows.length; i++) {
      if (cleanStr_(rows[i][COL.ARISAN.ID]) === cleanStr_(idArisan)) {
        if (cleanStr_(rows[i][COL.ARISAN.STATUS_BAYAR]) === 'Lunas') {
          throw new Error('Peserta ini sudah berstatus Lunas.');
        }
        var rowNum = i + 2;
        var nom = toNum_(rows[i][COL.ARISAN.NOMINAL]);
        var nama = cleanStr_(rows[i][COL.ARISAN.NAMA_ANGGOTA]);
        var per = cleanStr_(rows[i][COL.ARISAN.PERIODE]);
        sheetArs.getRange(rowNum, COL.ARISAN.STATUS_BAYAR + 1).setValue('Lunas');

        var sheetKas = getSheet_(SHEETS.KAS);
        var kasId = generateNextId_(sheetKas, COL.KAS.ID, 'KAS');
        var arsMemberId = cleanStr_(rows[i][COL.ARISAN.ID_ANGGOTA]);
        sheetKas.appendRow([kasId, todayJakarta_(), 'Masuk', 'Arisan', 'Iuran Arisan ' + per + ' - ' + nama + ' (' + idArisan + ')', nom, admin.nama, arsMemberId]);
        return { success: true, message: 'Pembayaran arisan ' + nama + ' ditandai Lunas & masuk Kas!' };
      }
    }
    throw new Error('Data arisan tidak ditemukan.');
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function drawArisanWinner(auth, periode) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var admin = verifyUser_(auth, true);
    var per = cleanStr_(periode);
    if (!per || per === 'Semua') throw new Error('Pilih periode arisan terlebih dahulu.');

    var sheetArs = getSheet_(SHEETS.ARISAN);
    var rows = readRows_(SHEETS.ARISAN);
    var candidates = [];
    var totalPool = 0;

    for (var i = 0; i < rows.length; i++) {
      if (cleanStr_(rows[i][COL.ARISAN.PERIODE]) !== per) continue;
      if (cleanStr_(rows[i][COL.ARISAN.STATUS_BAYAR]) === 'Lunas') {
        totalPool += toNum_(rows[i][COL.ARISAN.NOMINAL]);
        if (cleanStr_(rows[i][COL.ARISAN.STATUS_MENANG]) !== 'Menang') {
          candidates.push({ rowNum: i + 2, id: cleanStr_(rows[i][COL.ARISAN.ID]), idAnggota: cleanStr_(rows[i][COL.ARISAN.ID_ANGGOTA]), nama: cleanStr_(rows[i][COL.ARISAN.NAMA_ANGGOTA]) });
        }
      }
    }

    if (candidates.length === 0) {
      throw new Error('Tidak ada peserta Lunas yang belum menang pada periode ' + per + '.');
    }

    var pickIdx = Math.floor(Math.random() * candidates.length);
    var winner = candidates[pickIdx];
    sheetArs.getRange(winner.rowNum, COL.ARISAN.STATUS_MENANG + 1).setValue('Menang');

    if (totalPool > 0) {
      var sheetKas = getSheet_(SHEETS.KAS);
      var kasId = generateNextId_(sheetKas, COL.KAS.ID, 'KAS');
      sheetKas.appendRow([kasId, todayJakarta_(), 'Keluar', 'Arisan', 'Pencairan Arisan ' + per + ' kepada pemenang: ' + winner.nama, totalPool, admin.nama, winner.idAnggota || '']);
    }

    return {
      success: true,
      winner: winner,
      message: 'Selamat! Pemenang arisan periode ' + per + ' adalah ' + winner.nama + ' (Dana Rp ' + totalPool.toLocaleString('id-ID') + ' tercatat di Kas).'
    };
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

// ============================================================================
// MODUL 7: SETOR KONTEN VIDEO, TUGAS KARANG TARUNA & RIWAYAT POIN
// ============================================================================

function getSetorKonten(auth, params) {
  var user = verifyUser_(auth, false);
  params = params || {};
  var search = cleanStr_(params.search).toLowerCase();
  var platform = cleanStr_(params.platform);
  var statusFilter = cleanStr_(params.status);
  var rows = readRows_(SHEETS.SETOR_KONTEN);
  var filtered = [];
  var myApprovedCount = 0;

  for (var i = rows.length - 1; i >= 0; i--) {
    var r = rows[i];
    var idA = cleanStr_(r[COL.SETOR_KONTEN.ID_ANGGOTA]);
    var st = cleanStr_(r[COL.SETOR_KONTEN.STATUS]);
    if (idA === user.id && st === 'Disetujui') myApprovedCount++;

    if (!user.isAdmin && params.onlyMine && idA !== user.id) continue;
    var plat = cleanStr_(r[COL.SETOR_KONTEN.PLATFORM]);
    if (platform && platform !== 'Semua' && plat !== platform) continue;
    if (statusFilter && statusFilter !== 'Semua' && st !== statusFilter) continue;

    var id = cleanStr_(r[COL.SETOR_KONTEN.ID]);
    var nama = cleanStr_(r[COL.SETOR_KONTEN.NAMA_ANGGOTA]);
    var judul = cleanStr_(r[COL.SETOR_KONTEN.JUDUL]);
    if (search && (id + ' ' + nama + ' ' + judul + ' ' + plat).toLowerCase().indexOf(search) === -1) continue;

    filtered.push({
      id: id,
      tanggal: cleanStr_(r[COL.SETOR_KONTEN.TANGGAL]),
      idAnggota: idA,
      namaAnggota: nama,
      platform: plat,
      kategori: cleanStr_(r[COL.SETOR_KONTEN.KATEGORI]),
      judul: judul,
      linkVideo: cleanStr_(r[COL.SETOR_KONTEN.LINK_VIDEO]),
      status: st,
      poin: toNum_(r[COL.SETOR_KONTEN.POIN]),
      verifikator: cleanStr_(r[COL.SETOR_KONTEN.VERIFIKATOR])
    });
  }

  return {
    success: true,
    myApprovedCount: myApprovedCount,
    data: paginate_(filtered, params.page, params.limit)
  };
}

function submitSetorKonten(auth, payload) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var user = verifyUser_(auth, false);
    var judul = sanitizeCell_(payload.judul);
    var link = validateSafeUrl_(payload.linkVideo, false);
    if (!judul) throw new Error('Judul konten video wajib diisi.');

    var sheet = getSheet_(SHEETS.SETOR_KONTEN);
    var newId = generateNextId_(sheet, COL.SETOR_KONTEN.ID, 'KNT');
    sheet.appendRow([
      newId,
      nowJakarta_(),
      user.id,
      user.nama,
      cleanStr_(payload.platform) || 'TikTok',
      cleanStr_(payload.kategori) || 'Affiliate',
      judul,
      link,
      'Menunggu ACC',
      0,
      '',
      ''
    ]);
    writeActivityLog_(user.id, user.nama, 'Konten & Tugas', 'SETOR_KONTEN', newId, judul, 'Setor video ' + (cleanStr_(payload.platform) || 'TikTok') + ': "' + judul + '"');
    return { success: true, message: 'Setoran video (' + newId + ') berhasil dikirim! Menunggu ACC Pengurus.' };
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function verifySetorKonten(auth, idKonten, decision) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var admin = verifyUser_(auth, true);
    if (decision !== 'Disetujui' && decision !== 'Ditolak') {
      throw new Error('Keputusan harus Disetujui atau Ditolak.');
    }
    var sheet = getSheet_(SHEETS.SETOR_KONTEN);
    var rows = readRows_(SHEETS.SETOR_KONTEN);
    for (var i = 0; i < rows.length; i++) {
      if (cleanStr_(rows[i][COL.SETOR_KONTEN.ID]) === cleanStr_(idKonten)) {
        if (cleanStr_(rows[i][COL.SETOR_KONTEN.STATUS]) !== 'Menunggu ACC') {
          throw new Error('Konten ini sudah diverifikasi sebelumnya.');
        }
        var rowNum = i + 2;
        var settings = getSettingsMap_();
        var poinKonten = decision === 'Disetujui' ? (toNum_(settings.POIN_KONTEN) || 10) : 0;

        sheet.getRange(rowNum, COL.SETOR_KONTEN.STATUS + 1).setValue(decision);
        sheet.getRange(rowNum, COL.SETOR_KONTEN.POIN + 1).setValue(poinKonten);
        sheet.getRange(rowNum, COL.SETOR_KONTEN.VERIFIKATOR + 1).setValue(admin.nama);
        sheet.getRange(rowNum, COL.SETOR_KONTEN.WAKTU_VERIFIKASI + 1).setValue(nowJakarta_());

        if (decision === 'Disetujui' && poinKonten > 0) {
          addMemberPoints_(cleanStr_(rows[i][COL.SETOR_KONTEN.ID_ANGGOTA]), poinKonten, 'Setor Konten ' + cleanStr_(rows[i][COL.SETOR_KONTEN.PLATFORM]) + ' disetujui (' + idKonten + ')');
        }
        return {
          success: true,
          message: decision === 'Disetujui'
            ? 'Konten ' + idKonten + ' DISETUJUI! Anggota mendapat +' + poinKonten + ' poin.'
            : 'Konten ' + idKonten + ' ditolak.'
        };
      }
    }
    throw new Error('Data konten tidak ditemukan.');
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function getTugasList(auth, params) {
  var user = verifyUser_(auth, false);
  params = params || {};
  var search = cleanStr_(params.search).toLowerCase();
  var statusFilter = cleanStr_(params.status);

  var serahRows = readRows_(SHEETS.SERAH_TUGAS);
  var mySerahMap = {};
  var pendingSubmissions = [];
  var myCompletedCount = 0;

  for (var s = serahRows.length - 1; s >= 0; s--) {
    var sr = serahRows[s];
    var tId = cleanStr_(sr[COL.SERAH_TUGAS.ID_TUGAS]);
    var aId = cleanStr_(sr[COL.SERAH_TUGAS.ID_ANGGOTA]);
    var stS = cleanStr_(sr[COL.SERAH_TUGAS.STATUS]);
    if (aId === user.id) {
      if (!mySerahMap[tId]) mySerahMap[tId] = stS;
      if (stS === 'Disetujui') myCompletedCount++;
    }
    if (user.isAdmin && stS === 'Menunggu ACC') {
      pendingSubmissions.push({
        id: cleanStr_(sr[COL.SERAH_TUGAS.ID]),
        idTugas: tId,
        idAnggota: aId,
        namaAnggota: cleanStr_(sr[COL.SERAH_TUGAS.NAMA_ANGGOTA]),
        linkBukti: cleanStr_(sr[COL.SERAH_TUGAS.LINK_BUKTI]),
        catatan: cleanStr_(sr[COL.SERAH_TUGAS.CATATAN]),
        waktuKirim: cleanStr_(sr[COL.SERAH_TUGAS.WAKTU_KIRIM])
      });
    }
  }

  var rows = readRows_(SHEETS.TUGAS);
  var filtered = [];
  for (var i = rows.length - 1; i >= 0; i--) {
    var r = rows[i];
    var id = cleanStr_(r[COL.TUGAS.ID]);
    var judul = cleanStr_(r[COL.TUGAS.JUDUL]);
    var kat = cleanStr_(r[COL.TUGAS.KATEGORI]);
    var st = cleanStr_(r[COL.TUGAS.STATUS]);
    if (statusFilter && statusFilter !== 'Semua' && st !== statusFilter) continue;
    if (search && (id + ' ' + judul + ' ' + kat).toLowerCase().indexOf(search) === -1) continue;

    filtered.push({
      id: id,
      judul: judul,
      kategori: kat,
      deskripsi: cleanStr_(r[COL.TUGAS.DESKRIPSI]),
      deadline: cleanStr_(r[COL.TUGAS.DEADLINE]),
      poinReward: toNum_(r[COL.TUGAS.POIN]),
      status: st,
      statusSaya: mySerahMap[id] || ''
    });
  }

  return {
    success: true,
    myCompletedCount: myCompletedCount,
    pendingSubmissions: pendingSubmissions,
    data: paginate_(filtered, params.page, params.limit)
  };
}

function saveTugas(auth, payload) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    verifyUser_(auth, true);
    var judul = cleanStr_(payload.judul);
    if (!judul) throw new Error('Judul tugas wajib diisi.');
    var sheet = getSheet_(SHEETS.TUGAS);
    var editId = cleanStr_(payload.id);
    var rowData = [
      editId,
      judul,
      cleanStr_(payload.kategori) || 'Konten & Affiliate',
      cleanStr_(payload.deskripsi),
      cleanStr_(payload.deadline) || todayJakarta_(),
      Math.max(5, toNum_(payload.poinReward) || 15),
      cleanStr_(payload.status) || 'Aktif'
    ];
    if (editId) {
      var rows = readRows_(SHEETS.TUGAS);
      for (var i = 0; i < rows.length; i++) {
        if (cleanStr_(rows[i][COL.TUGAS.ID]) === editId) {
          sheet.getRange(i + 2, 1, 1, rowData.length).setValues([rowData]);
          return { success: true, message: 'Tugas berhasil diperbarui.' };
        }
      }
      throw new Error('Tugas tidak ditemukan.');
    } else {
      var newId = generateNextId_(sheet, COL.TUGAS.ID, 'TGS');
      rowData[0] = newId;
      sheet.appendRow(rowData);
      return { success: true, message: 'Tugas baru (' + newId + ') berhasil dibuat.' };
    }
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function submitTugas(auth, payload) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var user = verifyUser_(auth, false);
    var idTugas = cleanStr_(payload.idTugas);
    var link = validateSafeUrl_(payload.linkBukti, false);

    var serahRows = readRows_(SHEETS.SERAH_TUGAS);
    for (var i = 0; i < serahRows.length; i++) {
      if (cleanStr_(serahRows[i][COL.SERAH_TUGAS.ID_TUGAS]) === idTugas &&
          cleanStr_(serahRows[i][COL.SERAH_TUGAS.ID_ANGGOTA]) === user.id &&
          cleanStr_(serahRows[i][COL.SERAH_TUGAS.STATUS]) !== 'Ditolak') {
        throw new Error('Anda sudah mengumpulkan bukti untuk tugas ini (' + serahRows[i][COL.SERAH_TUGAS.STATUS] + ').');
      }
    }

    var sheet = getSheet_(SHEETS.SERAH_TUGAS);
    var newId = generateNextId_(sheet, COL.SERAH_TUGAS.ID, 'SRH');
    sheet.appendRow([newId, idTugas, user.id, user.nama, link, cleanStr_(payload.catatan), 'Menunggu ACC', 0, nowJakarta_(), '']);
    writeActivityLog_(user.id, user.nama, 'Konten & Tugas', 'KUMPUL_TUGAS', newId, idTugas, 'Mengumpulkan bukti penyelesaian tugas ' + idTugas);
    return { success: true, message: 'Bukti tugas terkirim (' + newId + ')! Menunggu ACC Pengurus.' };
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function verifySerahTugas(auth, idSerah, decision) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var admin = verifyUser_(auth, true);
    if (decision !== 'Disetujui' && decision !== 'Ditolak') {
      throw new Error('Keputusan harus Disetujui atau Ditolak.');
    }
    var sheetSerah = getSheet_(SHEETS.SERAH_TUGAS);
    var serahRows = readRows_(SHEETS.SERAH_TUGAS);
    for (var i = 0; i < serahRows.length; i++) {
      if (cleanStr_(serahRows[i][COL.SERAH_TUGAS.ID]) === cleanStr_(idSerah)) {
        if (cleanStr_(serahRows[i][COL.SERAH_TUGAS.STATUS]) !== 'Menunggu ACC') {
          throw new Error('Penyerahan tugas ini sudah diverifikasi.');
        }
        var tId = cleanStr_(serahRows[i][COL.SERAH_TUGAS.ID_TUGAS]);
        var poinTugas = 15;
        var judulTugas = tId;
        var tRows = readRows_(SHEETS.TUGAS);
        for (var j = 0; j < tRows.length; j++) {
          if (cleanStr_(tRows[j][COL.TUGAS.ID]) === tId) {
            poinTugas = toNum_(tRows[j][COL.TUGAS.POIN]) || 15;
            judulTugas = cleanStr_(tRows[j][COL.TUGAS.JUDUL]);
            break;
          }
        }
        var poinAward = decision === 'Disetujui' ? poinTugas : 0;
        var rowNum = i + 2;
        sheetSerah.getRange(rowNum, COL.SERAH_TUGAS.STATUS + 1).setValue(decision);
        sheetSerah.getRange(rowNum, COL.SERAH_TUGAS.POIN + 1).setValue(poinAward);
        sheetSerah.getRange(rowNum, COL.SERAH_TUGAS.VERIFIKATOR + 1).setValue(admin.nama);

        if (decision === 'Disetujui' && poinAward > 0) {
          addMemberPoints_(cleanStr_(serahRows[i][COL.SERAH_TUGAS.ID_ANGGOTA]), poinAward, 'Tugas selesai: ' + judulTugas + ' (' + idSerah + ')');
        }
        return {
          success: true,
          message: decision === 'Disetujui'
            ? 'Tugas DISETUJUI! Anggota mendapat +' + poinAward + ' poin.'
            : 'Penyerahan tugas ditolak.'
        };
      }
    }
    throw new Error('Data penyerahan tugas tidak ditemukan.');
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function getMyPointLogs(auth) {
  var user = verifyUser_(auth, false);
  var settings = getSettingsMap_();
  var rows = readRows_(SHEETS.LOG_POIN);
  var myLogs = [];
  for (var i = rows.length - 1; i >= 0; i--) {
    if (cleanStr_(rows[i][COL.LOG_POIN.ID_ANGGOTA]) === user.id) {
      myLogs.push({
        id: cleanStr_(rows[i][COL.LOG_POIN.ID]),
        aktivitas: cleanStr_(rows[i][COL.LOG_POIN.AKTIVITAS]),
        poin: toNum_(rows[i][COL.LOG_POIN.PERUBAHAN_POIN]),
        waktu: cleanStr_(rows[i][COL.LOG_POIN.WAKTU])
      });
      if (myLogs.length >= 50) break;
    }
  }
  return {
    success: true,
    totalPoin: user.totalPoin,
    badge: user.badge,
    settingsPoin: {
      POIN_TRANSAKSI: toNum_(settings.POIN_TRANSAKSI) || 15,
      POIN_KONTEN: toNum_(settings.POIN_KONTEN) || 10,
      POIN_IDE: toNum_(settings.POIN_IDE) || 5,
      POIN_VOTE: toNum_(settings.POIN_VOTE) || 2
    },
    logs: myLogs
  };
}

// ============================================================================
// MODUL 8: LAPORAN TERSTRUKTUR, EXPORT PDF RESMI & SHARE WHATSAPP
// ============================================================================

function formatRpServer_(num) {
  var n = Math.round(toNum_(num));
  var sign = n < 0 ? '-' : '';
  var absStr = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return sign + 'Rp ' + absStr;
}

function escPdfHtml_(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getReportData(auth, params) {
  var user = verifyUser_(auth, false);
  params = params || {};
  var jenis = cleanStr_(params.jenisLaporan) || 'lengkap';
  var bulan = cleanStr_(params.bulan) || 'Semua';
  var filterAgt = cleanStr_(params.idAnggota) || 'SEMUA';
  var isPengurus = Boolean(user.isAdmin);

  // Anggota non-pengurus jika memilih per-anggota hanya bisa melihat data miliknya sendiri
  if (!isPengurus && filterAgt !== 'SEMUA' && filterAgt !== user.id) {
    filterAgt = user.id;
  }

  var settings = getSettingsMap_();
  var anggotaRows = readRows_(SHEETS.ANGGOTA);
  var memberChoices = [];
  var allMemberList = [];
  var memberMap = {};

  for (var i = 0; i < anggotaRows.length; i++) {
    var rA = anggotaRows[i];
    if (cleanStr_(rA[COL.ANGGOTA.STATUS]) !== 'Aktif') continue;
    var aId = cleanStr_(rA[COL.ANGGOTA.ID]);
    var aNama = cleanStr_(rA[COL.ANGGOTA.NAMA]);
    var aHp = normalizePhone_(rA[COL.ANGGOTA.NO_HP]) || cleanStr_(rA[COL.ANGGOTA.NO_HP]);
    var aJab = cleanStr_(rA[COL.ANGGOTA.JABATAN]);
    allMemberList.push({ id: aId, nama: aNama, jabatan: aJab, noHp: aHp });
    memberMap[aId] = {
      id: aId,
      nama: aNama,
      jabatan: aJab,
      totalPoin: toNum_(rA[COL.ANGGOTA.TOTAL_POIN]),
      eventHadir: 0,
      kontenCount: 0,
      tugasCount: 0,
      iuranKasMasuk: 0,
      arisanLunas: 0,
      wirausahaKas: 0,
      totalKontribusiKas: 0,
      closingCount: 0,
      omzet: 0,
      profit: 0,
      bagianAnggota: 0,
      bagianKas: 0
    };
    if (isPengurus || aId === user.id) {
      memberChoices.push({ id: aId, nama: aNama });
    }
  }

  // 1. Keuangan (KasOrganisasi & Arisan) & Cek Iuran Kas Wajib Bulanan
  var kasRows = readRows_(SHEETS.KAS);
  var kasMasuk = 0;
  var kasKeluar = 0;
  var kasDonaturEvent = 0;
  var kasWirausahaMasuk = 0;
  var kasItems = [];
  var targetBulanIuran = (bulan && bulan !== 'Semua')
    ? bulan
    : Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM');
  var paidIuranMap = {};

  for (var k = 0; k < kasRows.length; k++) {
    var rK = kasRows[k];
    var tglK = cleanStr_(rK[COL.KAS.TANGGAL]);
    var tpK = cleanStr_(rK[COL.KAS.TIPE]);
    var katK = cleanStr_(rK[COL.KAS.KATEGORI]);
    var ketK = cleanStr_(rK[COL.KAS.KETERANGAN]);
    var nomK = toNum_(rK[COL.KAS.NOMINAL]);
    var kAgtId = resolveKasMemberId_(rK, allMemberList, memberMap);

    // Hitung status bayar iuran kas wajib untuk bulan target (independent dari filter)
    var katLower = katK.toLowerCase();
    if (tpK === 'Masuk' && tglK.indexOf(targetBulanIuran) === 0 && (katLower === 'iuran' || katLower.indexOf('iuran') === 0) && kAgtId) {
      paidIuranMap[kAgtId] = (paidIuranMap[kAgtId] || 0) + nomK;
    }

    if (bulan !== 'Semua' && tglK.indexOf(bulan) !== 0) continue;
    if (filterAgt !== 'SEMUA' && kAgtId !== filterAgt) {
      continue;
    }
    if (tpK === 'Masuk') {
      kasMasuk += nomK;
      if (katK === 'Donatur' || katK === 'Donasi' || katK === 'Pemasukan Event') {
        kasDonaturEvent += nomK;
      } else if (katK === 'Wirausaha Anggota' || katK === 'Profit Usaha & Affiliate') {
        kasWirausahaMasuk += nomK;
        if (kAgtId && memberMap[kAgtId]) memberMap[kAgtId].wirausahaKas += nomK;
      } else if (katK !== 'Arisan') {
        if (kAgtId && memberMap[kAgtId]) memberMap[kAgtId].iuranKasMasuk += nomK;
      }
    } else {
      kasKeluar += nomK;
    }

    kasItems.push({
      id: cleanStr_(rK[COL.KAS.ID]),
      tanggal: tglK,
      tipe: tpK,
      kategori: katK,
      keterangan: ketK,
      nominal: nomK,
      pencatat: cleanStr_(rK[COL.KAS.PENCATAT]),
      idAnggota: kAgtId
    });
  }

  var arisanRows = readRows_(SHEETS.ARISAN);
  var arisanPool = 0;
  var arisanLunas = 0;
  for (var ar = 0; ar < arisanRows.length; ar++) {
    var rAr = arisanRows[ar];
    var perAr = cleanStr_(rAr[COL.ARISAN.PERIODE]);
    if (bulan !== 'Semua' && perAr !== bulan) continue;
    var arAgtId = cleanStr_(rAr[COL.ARISAN.ID_ANGGOTA]);
    if (filterAgt !== 'SEMUA' && arAgtId !== filterAgt) continue;
    if (cleanStr_(rAr[COL.ARISAN.STATUS_BAYAR]) === 'Lunas') {
      var nomAr = toNum_(rAr[COL.ARISAN.NOMINAL]);
      arisanLunas++;
      arisanPool += nomAr;
      if (memberMap[arAgtId]) {
        memberMap[arAgtId].arisanLunas += nomAr;
      }
    }
  }

  // 2. Kegiatan (Event, Absensi, SetorKonten, Tugas)
  var absRows = readRows_(SHEETS.ABSENSI);
  var evHadirCount = {};
  for (var ab = 0; ab < absRows.length; ab++) {
    if (cleanStr_(absRows[ab][COL.ABSENSI.STATUS]) === 'Hadir') {
      var eId = cleanStr_(absRows[ab][COL.ABSENSI.ID_EVENT]);
      var mId = cleanStr_(absRows[ab][COL.ABSENSI.ID_ANGGOTA]);
      evHadirCount[eId] = (evHadirCount[eId] || 0) + 1;
      if (memberMap[mId]) memberMap[mId].eventHadir += 1;
    }
  }

  var evRows = readRows_(SHEETS.EVENT);
  var eventItems = [];
  for (var ev = 0; ev < evRows.length; ev++) {
    var rE = evRows[ev];
    var tglE = cleanStr_(rE[COL.EVENT.TANGGAL]);
    if (bulan !== 'Semua' && tglE.indexOf(bulan) !== 0) continue;
    var idE = cleanStr_(rE[COL.EVENT.ID]);
    eventItems.push({
      id: idE,
      judul: cleanStr_(rE[COL.EVENT.JUDUL]),
      kategori: cleanStr_(rE[COL.EVENT.KATEGORI]),
      tanggal: tglE,
      status: cleanStr_(rE[COL.EVENT.STATUS]),
      hadir: evHadirCount[idE] || 0
    });
  }

  var kntRows = readRows_(SHEETS.SETOR_KONTEN);
  for (var kn = 0; kn < kntRows.length; kn++) {
    if (cleanStr_(kntRows[kn][COL.SETOR_KONTEN.STATUS]) !== 'Disetujui') continue;
    var tglKn = cleanStr_(kntRows[kn][COL.SETOR_KONTEN.TANGGAL]);
    if (bulan !== 'Semua' && tglKn.indexOf(bulan) !== 0) continue;
    var kAgt = cleanStr_(kntRows[kn][COL.SETOR_KONTEN.ID_ANGGOTA]);
    if (memberMap[kAgt]) memberMap[kAgt].kontenCount += 1;
  }

  var srhRows = readRows_(SHEETS.SERAH_TUGAS);
  for (var sr = 0; sr < srhRows.length; sr++) {
    if (cleanStr_(srhRows[sr][COL.SERAH_TUGAS.STATUS]) !== 'Disetujui') continue;
    var tglSr = cleanStr_(srhRows[sr][COL.SERAH_TUGAS.WAKTU_KIRIM]);
    if (bulan !== 'Semua' && tglSr.indexOf(bulan) !== 0) continue;
    var sAgt = cleanStr_(srhRows[sr][COL.SERAH_TUGAS.ID_ANGGOTA]);
    if (memberMap[sAgt]) memberMap[sAgt].tugasCount += 1;
  }

  // 3. Penghasilan Affiliate, Toko Online, Marketplace, YouTube AdSense & Creator
  var trxRows = readRows_(SHEETS.TRANSAKSI);
  var totalOmzet = 0;
  var totalProfit = 0;
  var totalBagianAnggota = 0;
  var totalBagianKas = 0;
  var trxItems = [];

  for (var tr = 0; tr < trxRows.length; tr++) {
    var rT = trxRows[tr];
    if (cleanStr_(rT[COL.TRANSAKSI.STATUS]) !== 'Disetujui') continue;
    var tglT = cleanStr_(rT[COL.TRANSAKSI.TANGGAL]);
    if (bulan !== 'Semua' && tglT.indexOf(bulan) !== 0) continue;
    var tAgt = cleanStr_(rT[COL.TRANSAKSI.ID_ANGGOTA]);
    if (!isPengurus && filterAgt === 'SEMUA' && tAgt !== user.id) {
      // Anggota biasa tetap melihat rekap per anggota di tabel ringkas, atau jika filter pribadi hanya miliknya
    }
    if (filterAgt !== 'SEMUA' && tAgt !== filterAgt) continue;

    var omz = toNum_(rT[COL.TRANSAKSI.TOTAL_OMZET]);
    var prf = toNum_(rT[COL.TRANSAKSI.PROFIT_BERSIH]);
    var bAgt = toNum_(rT[COL.TRANSAKSI.BAGIAN_ANGGOTA]);
    var bKas = toNum_(rT[COL.TRANSAKSI.BAGIAN_KAS]);

    totalOmzet += omz;
    totalProfit += prf;
    totalBagianAnggota += bAgt;
    totalBagianKas += bKas;

    if (memberMap[tAgt]) {
      memberMap[tAgt].closingCount += 1;
      memberMap[tAgt].omzet += omz;
      memberMap[tAgt].profit += prf;
      memberMap[tAgt].bagianAnggota += bAgt;
      memberMap[tAgt].bagianKas += bKas;
    }

    trxItems.push({
      id: cleanStr_(rT[COL.TRANSAKSI.ID]),
      tanggal: tglT,
      idAnggota: tAgt,
      namaAnggota: cleanStr_(rT[COL.TRANSAKSI.NAMA_ANGGOTA]),
      platform: cleanStr_(rT[COL.TRANSAKSI.PLATFORM]),
      jenis: cleanStr_(rT[COL.TRANSAKSI.JENIS]),
      namaProduk: cleanStr_(rT[COL.TRANSAKSI.NAMA_PRODUK]),
      qty: toNum_(rT[COL.TRANSAKSI.QTY]),
      omzet: omz,
      profit: prf,
      bagianAnggota: bAgt,
      bagianKas: bKas
    });
  }

  var unpaidMembers = [];
  var paidCountIuran = 0;
  var unpaidCountIuran = 0;
  for (var iu = 0; iu < allMemberList.length; iu++) {
    var mInfo = allMemberList[iu];
    var hasPaid = (paidIuranMap[mInfo.id] || 0) > 0;
    if (hasPaid) {
      paidCountIuran++;
    } else {
      unpaidCountIuran++;
      if (filterAgt === 'SEMUA' || mInfo.id === filterAgt) {
        unpaidMembers.push({
          id: mInfo.id,
          nama: mInfo.nama,
          jabatan: mInfo.jabatan,
          noHp: isPengurus ? mInfo.noHp : ''
        });
      }
    }
  }

  var memberSummary = [];
  for (var mKey in memberMap) {
    if (!memberMap.hasOwnProperty(mKey)) continue;
    if (filterAgt !== 'SEMUA' && mKey !== filterAgt) continue;
    var objM = memberMap[mKey];
    objM.totalKontribusiKas = objM.iuranKasMasuk + objM.arisanLunas + objM.wirausahaKas;
    memberSummary.push(objM);
  }
  memberSummary.sort(function (a, b) {
    return (b.profit + b.totalKontribusiKas) - (a.profit + a.totalKontribusiKas) || b.totalPoin - a.totalPoin;
  });

  return {
    success: true,
    meta: {
      organisasi: cleanStr_(settings.NAMA_ORGANISASI) || 'Karang Taruna Kavling Permata Bunda',
      wilayah: cleanStr_(settings.WILAYAH) || 'RT 15 RW 25',
      jenisLaporan: jenis,
      bulan: bulan,
      idAnggota: filterAgt,
      namaTarget: filterAgt === 'SEMUA' ? 'Semua Anggota' : (memberMap[filterAgt] ? memberMap[filterAgt].nama : filterAgt),
      dicetakOleh: user.nama,
      waktuCetak: nowJakarta_()
    },
    memberChoices: memberChoices,
    keuangan: {
      masuk: kasMasuk,
      keluar: kasKeluar,
      saldo: kasMasuk - kasKeluar,
      donaturEvent: kasDonaturEvent,
      wirausahaMasuk: kasWirausahaMasuk,
      arisanPool: arisanPool,
      arisanLunas: arisanLunas,
      byMember: memberSummary,
      items: kasItems
    },
    iuranWajib: {
      bulanDicek: targetBulanIuran,
      totalAktif: allMemberList.length,
      paidCount: paidCountIuran,
      unpaidCount: unpaidCountIuran,
      unpaidMembers: unpaidMembers
    },
    kegiatan: {
      events: eventItems,
      memberSummary: memberSummary
    },
    penghasilan: {
      totalOmzet: totalOmzet,
      totalProfit: totalProfit,
      totalBagianAnggota: totalBagianAnggota,
      totalBagianKas: totalBagianKas,
      byMember: memberSummary,
      items: trxItems
    }
  };
}

function generateReportPdf(auth, params) {
  var data = getReportData(auth, params);
  var settings = getSettingsMap_();
  var logoSrc = cleanStr_(settings.LOGO_URL);
  if (!logoSrc && params && params.logoDataUri) {
    var cand = cleanStr_(params.logoDataUri);
    if (cand.indexOf('data:image/') === 0 && cand.length <= 35000) {
      logoSrc = cand;
    }
  }

  var meta = data.meta;
  var jenis = meta.jenisLaporan;
  var showKeu = (jenis === 'lengkap' || jenis === 'keuangan');
  var showKeg = (jenis === 'lengkap' || jenis === 'kegiatan');
  var showPeng = (jenis === 'lengkap' || jenis === 'penghasilan');

  var logoHtml = logoSrc
    ? '<img src="' + escPdfHtml_(logoSrc) + '" style="width:62px;height:62px;border-radius:50%;border:2px solid #EAB308;object-fit:cover;">'
    : '';

  var html =
    '<!DOCTYPE html><html><head><meta charset="UTF-8"><style>' +
    '@page{size:A4;margin:14mm;}' +
    'body{font-family:Arial,Helvetica,sans-serif;color:#0F172A;font-size:11px;line-height:1.4;}' +
    '.kop{display:table;width:100%;border-bottom:3px solid #0B192C;padding-bottom:10px;margin-bottom:14px;}' +
    '.kop-logo{display:table-cell;width:74px;vertical-align:middle;}' +
    '.kop-text{display:table-cell;vertical-align:middle;}' +
    '.kop-text h1{margin:0;font-size:16px;color:#0B192C;text-transform:uppercase;}' +
    '.kop-text p{margin:2px 0 0;font-size:11px;color:#475569;}' +
    '.meta-box{background:#F8FAFC;border:1px solid #CBD5E1;padding:8px 10px;border-radius:6px;margin-bottom:14px;font-size:10.5px;}' +
    'h2{font-size:13px;color:#0B192C;border-left:4px solid #EAB308;padding-left:8px;margin:14px 0 8px;}' +
    '.sum-grid{display:table;width:100%;margin-bottom:10px;border-collapse:separate;border-spacing:6px 0;}' +
    '.sum-cell{display:table-cell;background:#F1F5F9;border:1px solid #CBD5E1;border-radius:6px;padding:7px 9px;width:33%;}' +
    '.sum-lbl{font-size:9.5px;color:#475569;text-transform:uppercase;}' +
    '.sum-val{font-size:13px;font-weight:bold;color:#0B192C;margin-top:2px;}' +
    'table.tbl{width:100%;border-collapse:collapse;margin-bottom:12px;font-size:10px;}' +
    'table.tbl th{background:#0B192C;color:#FFFFFF;text-align:left;padding:6px 7px;border:1px solid #0B192C;}' +
    'table.tbl td{padding:5px 7px;border:1px solid #CBD5E1;vertical-align:top;}' +
    '.right{text-align:right;}' +
    '.sign-box{margin-top:22px;width:100%;display:table;}' +
    '.sign-col{display:table-cell;width:50%;text-align:center;font-size:10.5px;}' +
    '</style></head><body>' +
    '<div class="kop">' +
      '<div class="kop-logo">' + logoHtml + '</div>' +
      '<div class="kop-text">' +
        '<h1>' + escPdfHtml_(meta.organisasi) + '</h1>' +
        '<p>' + escPdfHtml_(meta.wilayah) + ' &bull; Laporan Resmi Organisasi, Kegiatan &amp; Usaha Anggota</p>' +
      '</div>' +
    '</div>' +
      '<div class="meta-box">' +
      '<strong>Jenis Laporan:</strong> ' + escPdfHtml_(jenis.toUpperCase()) +
      ' &nbsp;|&nbsp; <strong>Periode:</strong> ' + escPdfHtml_(meta.bulan) +
      ' &nbsp;|&nbsp; <strong>Cakupan Anggota:</strong> ' + escPdfHtml_(meta.namaTarget) +
      '<br><strong>Dicetak Oleh:</strong> ' + escPdfHtml_(meta.dicetakOleh) +
      ' &nbsp;|&nbsp; <strong>Waktu Cetak:</strong> ' + escPdfHtml_(meta.waktuCetak) +
    '</div>';

  if (data.iuranWajib && data.iuranWajib.unpaidMembers && data.iuranWajib.unpaidMembers.length > 0) {
    var uNames = [];
    for (var un = 0; un < data.iuranWajib.unpaidMembers.length; un++) {
      uNames.push(escPdfHtml_(data.iuranWajib.unpaidMembers[un].nama));
    }
    html +=
      '<div style="background:#FEF2F2;border:1px solid #FCA5A5;border-left:4px solid #DC2626;padding:8px 10px;border-radius:6px;margin-bottom:12px;font-size:10.5px;">' +
        '<strong style="color:#991B1B;">NOTIFIKASI IURAN KAS WAJIB BULAN ' + escPdfHtml_(data.iuranWajib.bulanDicek) + ':</strong> ' +
        data.iuranWajib.unpaidMembers.length + ' anggota belum tercatat membayar (' + uNames.join(', ') + ').' +
      '</div>';
  }

  if (showKeu) {
    html +=
      '<h2>1. Laporan Keuangan (Kas Masuk, Kas Keluar &amp; Arisan)</h2>' +
      '<div class="sum-grid">' +
        '<div class="sum-cell"><div class="sum-lbl">Total Kas Masuk</div><div class="sum-val" style="color:#059669;">' + formatRpServer_(data.keuangan.masuk) + '</div></div>' +
        '<div class="sum-cell"><div class="sum-lbl">Total Kas Keluar</div><div class="sum-val" style="color:#DC2626;">' + formatRpServer_(data.keuangan.keluar) + '</div></div>' +
        '<div class="sum-cell"><div class="sum-lbl">Saldo Akhir / Arisan Lunas</div><div class="sum-val">' + formatRpServer_(data.keuangan.saldo) + '</div></div>' +
      '</div>' +
      '<div class="sum-grid">' +
        '<div class="sum-cell"><div class="sum-lbl">Dana Donatur &amp; Event</div><div class="sum-val" style="color:#059669;">' + formatRpServer_(data.keuangan.donaturEvent || 0) + '</div></div>' +
        '<div class="sum-cell"><div class="sum-lbl">Dana Wirausaha Anggota</div><div class="sum-val" style="color:#059669;">' + formatRpServer_(data.keuangan.wirausahaMasuk || 0) + '</div></div>' +
        '<div class="sum-cell"><div class="sum-lbl">Arisan Lunas</div><div class="sum-val">' + formatRpServer_(data.keuangan.arisanPool || 0) + '</div></div>' +
      '</div>' +
      '<table class="tbl"><thead><tr><th>Tanggal</th><th>Tipe</th><th>Kategori</th><th>Keterangan</th><th class="right">Nominal</th></tr></thead><tbody>';
    if (data.keuangan.items.length === 0) {
      html += '<tr><td colspan="5" style="text-align:center;">Tidak ada transaksi kas pada periode ini.</td></tr>';
    } else {
      for (var i = 0; i < data.keuangan.items.length; i++) {
        var ki = data.keuangan.items[i];
        html += '<tr><td>' + escPdfHtml_(ki.tanggal) + '</td><td>' + escPdfHtml_(ki.tipe) + '</td><td>' + escPdfHtml_(ki.kategori) + '</td><td>' + escPdfHtml_(ki.keterangan) + '</td><td class="right">' + formatRpServer_(ki.nominal) + '</td></tr>';
      }
    }
    html += '</tbody></table>';

    html +=
      '<h2>Rekap Iuran Kas, Arisan &amp; Kontribusi Masuk per Anggota</h2>' +
      '<table class="tbl"><thead><tr><th>Anggota</th><th class="right">Iuran / Kas</th><th class="right">Arisan Lunas</th><th class="right">Kas Wirausaha</th><th class="right">Total Kontribusi Kas</th></tr></thead><tbody>';
    for (var km = 0; km < data.keuangan.byMember.length; km++) {
      var kmb = data.keuangan.byMember[km];
      html += '<tr><td><strong>' + escPdfHtml_(kmb.nama) + '</strong></td><td class="right">' + formatRpServer_(kmb.iuranKasMasuk) + '</td><td class="right">' + formatRpServer_(kmb.arisanLunas) + '</td><td class="right">' + formatRpServer_(kmb.wirausahaKas) + '</td><td class="right"><strong>' + formatRpServer_(kmb.totalKontribusiKas) + '</strong></td></tr>';
    }
    html += '</tbody></table>';
  }

  if (showKeg) {
    html +=
      '<h2>2. Laporan Kegiatan, Event &amp; Keaktifan Anggota</h2>' +
      '<table class="tbl"><thead><tr><th>ID &amp; Tanggal</th><th>Judul Event</th><th>Kategori</th><th>Status</th><th class="right">Hadir</th></tr></thead><tbody>';
    if (data.kegiatan.events.length === 0) {
      html += '<tr><td colspan="5" style="text-align:center;">Tidak ada event pada periode ini.</td></tr>';
    } else {
      for (var e = 0; e < data.kegiatan.events.length; e++) {
        var ev = data.kegiatan.events[e];
        html += '<tr><td>' + escPdfHtml_(ev.id) + '<br>' + escPdfHtml_(ev.tanggal) + '</td><td>' + escPdfHtml_(ev.judul) + '</td><td>' + escPdfHtml_(ev.kategori) + '</td><td>' + escPdfHtml_(ev.status) + '</td><td class="right">' + ev.hadir + ' org</td></tr>';
      }
    }
    html += '</tbody></table>';

    html +=
      '<h2>Rekap Iuran Kas, Arisan &amp; Kontribusi Masuk per Anggota</h2>' +
      '<table class="tbl"><thead><tr><th>Anggota</th><th class="right">Iuran / Kas</th><th class="right">Arisan Lunas</th><th class="right">Kas Wirausaha</th><th class="right">Total Kontribusi Kas</th></tr></thead><tbody>';
    for (var km = 0; km < data.keuangan.byMember.length; km++) {
      var kmb = data.keuangan.byMember[km];
      html += '<tr><td><strong>' + escPdfHtml_(kmb.nama) + '</strong></td><td class="right">' + formatRpServer_(kmb.iuranKasMasuk) + '</td><td class="right">' + formatRpServer_(kmb.arisanLunas) + '</td><td class="right">' + formatRpServer_(kmb.wirausahaKas) + '</td><td class="right"><strong>' + formatRpServer_(kmb.totalKontribusiKas) + '</strong></td></tr>';
    }
    html += '</tbody></table>';
  }

  if (showPeng) {
    html +=
      '<h2>3. Rekap Penghasilan Affiliate, Toko Online, Marketplace, AdSense &amp; Konten per Anggota</h2>' +
      '<div class="sum-grid">' +
        '<div class="sum-cell"><div class="sum-lbl">Total Omzet</div><div class="sum-val">' + formatRpServer_(data.penghasilan.totalOmzet) + '</div></div>' +
        '<div class="sum-cell"><div class="sum-lbl">Total Profit Bersih</div><div class="sum-val" style="color:#059669;">' + formatRpServer_(data.penghasilan.totalProfit) + '</div></div>' +
        '<div class="sum-cell"><div class="sum-lbl">Hak Anggota / Masuk Kas</div><div class="sum-val">' + formatRpServer_(data.penghasilan.totalBagianAnggota) + ' / ' + formatRpServer_(data.penghasilan.totalBagianKas) + '</div></div>' +
      '</div>' +
      '<table class="tbl"><thead><tr><th>Anggota</th><th class="right">Poin</th><th class="right">Iuran + Arisan</th><th class="right">Closing</th><th class="right">Profit Bersih</th><th class="right">Hak Anggota</th><th class="right">Masuk Kas (Usaha)</th></tr></thead><tbody>';
    for (var m = 0; m < data.penghasilan.byMember.length; m++) {
      var mb = data.penghasilan.byMember[m];
      html += '<tr><td><strong>' + escPdfHtml_(mb.nama) + '</strong> (' + escPdfHtml_(mb.jabatan) + ')</td><td class="right">' + mb.totalPoin + '</td><td class="right">' + formatRpServer_(mb.iuranKasMasuk + mb.arisanLunas) + '</td><td class="right">' + mb.closingCount + 'x</td><td class="right">' + formatRpServer_(mb.profit) + '</td><td class="right">' + formatRpServer_(mb.bagianAnggota) + '</td><td class="right">' + formatRpServer_(mb.wirausahaKas || mb.bagianKas) + '</td></tr>';
    }
    html += '</tbody></table>';

    if (data.penghasilan.items.length > 0) {
      html += '<table class="tbl"><thead><tr><th>ID &amp; Tanggal</th><th>Anggota</th><th>Platform &amp; Jenis</th><th>Produk / Campaign</th><th class="right">Omzet</th><th class="right">Profit Bersih</th></tr></thead><tbody>';
      for (var t = 0; t < data.penghasilan.items.length; t++) {
        var tr = data.penghasilan.items[t];
        html += '<tr><td>' + escPdfHtml_(tr.id) + '<br>' + escPdfHtml_(tr.tanggal) + '</td><td>' + escPdfHtml_(tr.namaAnggota) + '</td><td>' + escPdfHtml_(tr.platform) + ' (' + escPdfHtml_(tr.jenis) + ')</td><td>' + escPdfHtml_(tr.namaProduk) + '</td><td class="right">' + formatRpServer_(tr.omzet) + '</td><td class="right">' + formatRpServer_(tr.profit) + '</td></tr>';
      }
      html += '</tbody></table>';
    }
  }

  html +=
    '<div class="sign-box">' +
      '<div class="sign-col">Mengetahui,<br><strong>Ketua Karang Taruna</strong><br><br><br><br>( ____________________ )</div>' +
      '<div class="sign-col">' + escPdfHtml_(meta.wilayah) + '<br><strong>Bendahara / Admin</strong><br><br><br><br>( ____________________ )</div>' +
    '</div></body></html>';

  var safeFileSuffix = (bulan === 'Semua' ? 'Semua-Periode' : bulan) + '-' + jenis;
  var filename = 'Laporan-Karang-Taruna-' + safeFileSuffix + '.pdf';
  var pdfBlob = Utilities.newBlob(html, 'text/html', 'laporan.html').getAs('application/pdf');
  pdfBlob.setName(filename);

  return {
    success: true,
    filename: filename,
    mimeType: 'application/pdf',
    base64: Utilities.base64Encode(pdfBlob.getBytes())
  };
}

// ============================================================================
// MODUL 9: DATA MASTER CUSTOMER & SUPPLIER (TERHUBUNG USAHA & AFFILIATE)
// ============================================================================

function getMasterCustomer(auth, params) {
  ensureDatabaseReady_();
  verifyUser_(auth, false);
  params = params || {};
  var search = cleanStr_(params.search).toLowerCase();
  var platformFilter = cleanStr_(params.platform);
  var statusFilter = cleanStr_(params.status);

  var trxRows = readRows_(SHEETS.TRANSAKSI);
  var orderCountMap = {};
  var omzetMap = {};
  for (var t = 0; t < trxRows.length; t++) {
    var cid = cleanStr_(trxRows[t][COL.TRANSAKSI.ID_CUSTOMER]);
    if (cid && cleanStr_(trxRows[t][COL.TRANSAKSI.STATUS]) !== 'Ditolak') {
      orderCountMap[cid] = (orderCountMap[cid] || 0) + 1;
      if (cleanStr_(trxRows[t][COL.TRANSAKSI.STATUS]) === 'Disetujui') {
        omzetMap[cid] = (omzetMap[cid] || 0) + toNum_(trxRows[t][COL.TRANSAKSI.TOTAL_OMZET]);
      }
    }
  }

  var rows = readRows_(SHEETS.CUSTOMER);
  var filtered = [];
  for (var i = rows.length - 1; i >= 0; i--) {
    var r = rows[i];
    var id = cleanStr_(r[COL.CUSTOMER.ID]);
    var nama = cleanStr_(r[COL.CUSTOMER.NAMA]);
    var hp = normalizePhone_(r[COL.CUSTOMER.NO_HP]) || cleanStr_(r[COL.CUSTOMER.NO_HP]);
    var alamat = cleanStr_(r[COL.CUSTOMER.ALAMAT]);
    var plat = cleanStr_(r[COL.CUSTOMER.PLATFORM_ASAL]) || 'WhatsApp';
    var st = cleanStr_(r[COL.CUSTOMER.STATUS]) || 'Aktif';

    if (platformFilter && platformFilter !== 'Semua' && plat !== platformFilter) continue;
    if (statusFilter && statusFilter !== 'Semua' && st !== statusFilter) continue;
    if (search && (id + ' ' + nama + ' ' + hp + ' ' + alamat + ' ' + plat).toLowerCase().indexOf(search) === -1) continue;

    filtered.push({
      id: id,
      nama: nama,
      noHp: hp,
      alamat: alamat,
      platformAsal: plat,
      catatan: cleanStr_(r[COL.CUSTOMER.CATATAN]),
      status: st,
      tanggalBuat: cleanStr_(r[COL.CUSTOMER.TANGGAL_BUAT]),
      jumlahOrder: orderCountMap[id] || 0,
      totalBelanja: omzetMap[id] || 0
    });
  }

  return {
    success: true,
    data: paginate_(filtered, params.page, params.limit)
  };
}

function saveMasterCustomer(auth, payload) {
  ensureDatabaseReady_();
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var user = verifyUser_(auth, false);
    payload = payload || {};
    var editId = cleanStr_(payload.id);
    if (editId && !user.isAdmin) {
      throw new Error('Hanya Admin yang dapat mengubah data Master Customer.');
    }

    var nama = sanitizeCell_(payload.nama);
    if (!nama || nama.length < 2) throw new Error('Nama customer wajib diisi minimal 2 huruf.');
    var hp = normalizePhone_(payload.noHp) || cleanStr_(payload.noHp);
    var alamat = sanitizeCell_(payload.alamat);
    var plat = sanitizeCell_(payload.platformAsal) || 'WhatsApp';
    var catatan = sanitizeCell_(payload.catatan);
    var status = cleanStr_(payload.status) === 'Nonaktif' ? 'Nonaktif' : 'Aktif';

    var sheet = getSheet_(SHEETS.CUSTOMER);
    if (editId) {
      var rows = readRows_(SHEETS.CUSTOMER);
      for (var i = 0; i < rows.length; i++) {
        if (cleanStr_(rows[i][COL.CUSTOMER.ID]) === editId) {
          var rowNum = i + 2;
          sheet.getRange(rowNum, COL.CUSTOMER.NO_HP + 1).setNumberFormat('@');
          sheet.getRange(rowNum, 1, 1, 8).setValues([[
            editId, nama, hp, alamat, plat, catatan, status,
            cleanStr_(rows[i][COL.CUSTOMER.TANGGAL_BUAT]) || nowJakarta_()
          ]]);
          writeActivityLog_(user.id, user.nama, 'Master Data', 'EDIT_CUSTOMER', editId, nama, 'Memperbarui Master Customer "' + nama + '" (' + plat + ')');
          return { success: true, message: 'Data customer "' + nama + '" berhasil diperbarui.', id: editId };
        }
      }
      throw new Error('Data customer tidak ditemukan.');
    } else {
      var newId = generateNextId_(sheet, COL.CUSTOMER.ID, 'CST');
      var targetRow = sheet.getLastRow() + 1;
      sheet.getRange(targetRow, COL.CUSTOMER.NO_HP + 1).setNumberFormat('@');
      sheet.getRange(targetRow, 1, 1, 8).setValues([[
        newId, nama, hp, alamat, plat, catatan, status, nowJakarta_()
      ]]);
      writeActivityLog_(user.id, user.nama, 'Master Data', 'TAMBAH_CUSTOMER', newId, nama, 'Menambahkan Master Customer baru "' + nama + '" (' + plat + ')');
      return { success: true, message: 'Customer baru "' + nama + '" (' + newId + ') berhasil disimpan.', id: newId };
    }
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function deleteMasterCustomer(auth, idCustomer) {
  ensureDatabaseReady_();
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var admin = verifyUser_(auth, true);
    var targetId = cleanStr_(idCustomer);
    if (!targetId) throw new Error('ID Customer wajib dipilih.');

    var sheet = getSheet_(SHEETS.CUSTOMER);
    var rows = readRows_(SHEETS.CUSTOMER);
    for (var i = 0; i < rows.length; i++) {
      if (cleanStr_(rows[i][COL.CUSTOMER.ID]) === targetId) {
        var nama = cleanStr_(rows[i][COL.CUSTOMER.NAMA]);
        sheet.deleteRow(i + 2);
        writeSecurityLog_(admin.id, admin.nama, 'DELETE_CUSTOMER', 'INFO', 'Menghapus master customer ' + targetId + ' (' + nama + ').');
        writeActivityLog_(admin.id, admin.nama, 'Master Data', 'HAPUS_CUSTOMER', targetId, nama, 'Menghapus Master Customer "' + nama + '"');
        return { success: true, message: 'Customer "' + nama + '" (' + targetId + ') berhasil dihapus.' };
      }
    }
    throw new Error('Data customer tidak ditemukan.');
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function getMasterSupplier(auth, params) {
  ensureDatabaseReady_();
  verifyUser_(auth, false);
  params = params || {};
  var search = cleanStr_(params.search).toLowerCase();
  var katFilter = cleanStr_(params.kategori);
  var statusFilter = cleanStr_(params.status);

  var prodRows = readRows_(SHEETS.PRODUK);
  var prodCountMap = {};
  for (var p = 0; p < prodRows.length; p++) {
    var sid = cleanStr_(prodRows[p][COL.PRODUK.ID_SUPPLIER]);
    if (sid) prodCountMap[sid] = (prodCountMap[sid] || 0) + 1;
  }

  var rows = readRows_(SHEETS.SUPPLIER);
  var filtered = [];
  for (var i = rows.length - 1; i >= 0; i--) {
    var r = rows[i];
    var id = cleanStr_(r[COL.SUPPLIER.ID]);
    var nama = cleanStr_(r[COL.SUPPLIER.NAMA]);
    var pic = cleanStr_(r[COL.SUPPLIER.KONTAK_PIC]);
    var hp = normalizePhone_(r[COL.SUPPLIER.NO_HP]) || cleanStr_(r[COL.SUPPLIER.NO_HP]);
    var alamat = cleanStr_(r[COL.SUPPLIER.ALAMAT]);
    var kat = cleanStr_(r[COL.SUPPLIER.KATEGORI]) || 'Lainnya';
    var st = cleanStr_(r[COL.SUPPLIER.STATUS]) || 'Aktif';

    if (katFilter && katFilter !== 'Semua' && kat !== katFilter) continue;
    if (statusFilter && statusFilter !== 'Semua' && st !== statusFilter) continue;
    if (search && (id + ' ' + nama + ' ' + pic + ' ' + hp + ' ' + alamat + ' ' + kat).toLowerCase().indexOf(search) === -1) continue;

    filtered.push({
      id: id,
      nama: nama,
      kontakPic: pic,
      noHp: hp,
      alamat: alamat,
      kategori: kat,
      linkToko: cleanStr_(r[COL.SUPPLIER.LINK_TOKO]),
      catatan: cleanStr_(r[COL.SUPPLIER.CATATAN]),
      status: st,
      tanggalBuat: cleanStr_(r[COL.SUPPLIER.TANGGAL_BUAT]),
      jumlahProduk: prodCountMap[id] || 0
    });
  }

  return {
    success: true,
    data: paginate_(filtered, params.page, params.limit)
  };
}

function saveMasterSupplier(auth, payload) {
  ensureDatabaseReady_();
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var admin = verifyUser_(auth, true);
    payload = payload || {};
    var editId = cleanStr_(payload.id);
    var nama = sanitizeCell_(payload.nama);
    if (!nama || nama.length < 2) throw new Error('Nama supplier wajib diisi minimal 2 huruf.');

    var pic = sanitizeCell_(payload.kontakPic);
    var hp = normalizePhone_(payload.noHp) || cleanStr_(payload.noHp);
    var alamat = sanitizeCell_(payload.alamat);
    var kat = sanitizeCell_(payload.kategori) || 'Lainnya';
    var linkToko = validateSafeUrl_(payload.linkToko, true);
    var catatan = sanitizeCell_(payload.catatan);
    var status = cleanStr_(payload.status) === 'Nonaktif' ? 'Nonaktif' : 'Aktif';

    var sheet = getSheet_(SHEETS.SUPPLIER);
    if (editId) {
      var rows = readRows_(SHEETS.SUPPLIER);
      for (var i = 0; i < rows.length; i++) {
        if (cleanStr_(rows[i][COL.SUPPLIER.ID]) === editId) {
          var rowNum = i + 2;
          sheet.getRange(rowNum, COL.SUPPLIER.NO_HP + 1).setNumberFormat('@');
          sheet.getRange(rowNum, 1, 1, 10).setValues([[
            editId, nama, pic, hp, alamat, kat, linkToko, catatan, status,
            cleanStr_(rows[i][COL.SUPPLIER.TANGGAL_BUAT]) || nowJakarta_()
          ]]);
          // Sinkronkan nama supplier di ProdukUsaha yang merujuk ID ini
          var shProd = getSheet_(SHEETS.PRODUK);
          var pRows = readRows_(SHEETS.PRODUK);
          for (var pr = 0; pr < pRows.length; pr++) {
            if (cleanStr_(pRows[pr][COL.PRODUK.ID_SUPPLIER]) === editId) {
              shProd.getRange(pr + 2, COL.PRODUK.NAMA_SUPPLIER + 1).setValue(nama);
            }
          }
          writeActivityLog_(admin.id, admin.nama, 'Master Data', 'EDIT_SUPPLIER', editId, nama, 'Memperbarui Master Supplier "' + nama + '" (' + kat + ')');
          return { success: true, message: 'Data supplier "' + nama + '" berhasil diperbarui.', id: editId };
        }
      }
      throw new Error('Data supplier tidak ditemukan.');
    } else {
      var newId = generateNextId_(sheet, COL.SUPPLIER.ID, 'SUP');
      var targetRow = sheet.getLastRow() + 1;
      sheet.getRange(targetRow, COL.SUPPLIER.NO_HP + 1).setNumberFormat('@');
      sheet.getRange(targetRow, 1, 1, 10).setValues([[
        newId, nama, pic, hp, alamat, kat, linkToko, catatan, status, nowJakarta_()
      ]]);
      writeActivityLog_(admin.id, admin.nama, 'Master Data', 'TAMBAH_SUPPLIER', newId, nama, 'Menambahkan Master Supplier baru "' + nama + '" (' + kat + ')');
      return { success: true, message: 'Supplier baru "' + nama + '" (' + newId + ') berhasil disimpan.', id: newId };
    }
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function deleteMasterSupplier(auth, idSupplier) {
  ensureDatabaseReady_();
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var admin = verifyUser_(auth, true);
    var targetId = cleanStr_(idSupplier);
    if (!targetId) throw new Error('ID Supplier wajib dipilih.');

    var sheet = getSheet_(SHEETS.SUPPLIER);
    var rows = readRows_(SHEETS.SUPPLIER);
    for (var i = 0; i < rows.length; i++) {
      if (cleanStr_(rows[i][COL.SUPPLIER.ID]) === targetId) {
        var nama = cleanStr_(rows[i][COL.SUPPLIER.NAMA]);
        sheet.deleteRow(i + 2);
        // Lepaskan referensi IdSupplier di ProdukUsaha (biarkan NamaSupplier tetap kosong/bersih)
        var shProd = getSheet_(SHEETS.PRODUK);
        var pRows = readRows_(SHEETS.PRODUK);
        for (var pr = 0; pr < pRows.length; pr++) {
          if (cleanStr_(pRows[pr][COL.PRODUK.ID_SUPPLIER]) === targetId) {
            shProd.getRange(pr + 2, COL.PRODUK.ID_SUPPLIER + 1, 1, 2).setValues([['', '']]);
          }
        }
        writeSecurityLog_(admin.id, admin.nama, 'DELETE_SUPPLIER', 'INFO', 'Menghapus master supplier ' + targetId + ' (' + nama + ').');
        writeActivityLog_(admin.id, admin.nama, 'Master Data', 'HAPUS_SUPPLIER', targetId, nama, 'Menghapus Master Supplier "' + nama + '"');
        return { success: true, message: 'Supplier "' + nama + '" (' + targetId + ') berhasil dihapus.' };
      }
    }
    throw new Error('Data supplier tidak ditemukan.');
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

// ============================================================================
// MODUL 10: BACKUP & RESTORE DATA OTOMATIS HARIAN + LOG KEAMANAN
// ============================================================================

function getBackupSheetOrder_() {
  return [
    SHEETS.PENGATURAN, SHEETS.ANGGOTA, SHEETS.EVENT, SHEETS.ABSENSI,
    SHEETS.PRODUK, SHEETS.TRANSAKSI, SHEETS.IDE, SHEETS.VOTE,
    SHEETS.KAS, SHEETS.LOG_POIN, SHEETS.ARISAN, SHEETS.SETOR_KONTEN,
    SHEETS.TUGAS, SHEETS.SERAH_TUGAS, SHEETS.CUSTOMER, SHEETS.SUPPLIER,
    SHEETS.LOG_KEAMANAN, SHEETS.LOG_AKTIVITAS
  ];
}

function getOrCreateBackupFolder_() {
  var settings = getSettingsMap_();
  var folderId = cleanStr_(settings.BACKUP_FOLDER_ID);
  if (folderId) {
    try {
      var existing = DriveApp.getFolderById(folderId);
      if (existing && !existing.isTrashed()) return existing;
    } catch (e) {}
  }
  var folderName = 'Backup Portal Karang Taruna';
  var iter = DriveApp.getFoldersByName(folderName);
  var folder = iter.hasNext() ? iter.next() : DriveApp.createFolder(folderName);
  upsertSettingKey_('BACKUP_FOLDER_ID', folder.getId());
  SpreadsheetApp.flush();
  return folder;
}

function buildFullBackupPayload_(triggerType, actorName) {
  ensureDatabaseReady_();
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var order = getBackupSheetOrder_();
  var sheetsData = {};
  var counts = {};
  var totalRows = 0;

  for (var i = 0; i < order.length; i++) {
    var name = order[i];
    var sh = ss.getSheetByName(name);
    if (!sh) continue;
    var lastRow = sh.getLastRow();
    var lastCol = sh.getLastColumn();
    if (lastRow === 0 || lastCol === 0) {
      sheetsData[name] = { headers: [], rows: [] };
      counts[name] = 0;
      continue;
    }
    var allVals = sh.getRange(1, 1, lastRow, lastCol).getDisplayValues();
    var headers = allVals[0] || [];
    var rows = allVals.length > 1 ? allVals.slice(1) : [];
    sheetsData[name] = { headers: headers, rows: rows };
    counts[name] = rows.length;
    totalRows += rows.length;
  }

  var dataJsonStr = JSON.stringify(sheetsData);
  var checksum = sha256Hex_(dataJsonStr);
  return {
    app: 'Portal Karang Taruna Kavling Permata Bunda',
    schemaVersion: '2.0',
    createdAt: nowJakarta_(),
    triggerType: triggerType || 'MANUAL',
    actor: actorName || 'SYSTEM',
    totalRows: totalRows,
    counts: counts,
    checksum: checksum,
    sheets: sheetsData
  };
}

function saveBackupToDrive_(triggerType, actorName) {
  var folder = getOrCreateBackupFolder_();
  var payload = buildFullBackupPayload_(triggerType, actorName);
  var stamp = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyyMMdd-HHmmss');
  var tag = String(triggerType || 'MANUAL').toLowerCase().replace(/[^a-z0-9]/g, '');
  var fileName = 'Backup-Katar-' + stamp + '-' + tag + '.json';
  var file = folder.createFile(fileName, JSON.stringify(payload), 'application/json');

  // Retensi otomatis agar Google Drive tetap lega
  var settings = getSettingsMap_();
  var maxKeep = Math.max(3, Math.min(90, toNum_(settings.BACKUP_RETENTION_DAYS) || 30));
  var allFiles = [];
  var fIter = folder.getFiles();
  while (fIter.hasNext()) {
    var f = fIter.next();
    if (f.getName().indexOf('Backup-Katar-') === 0) {
      allFiles.push({ file: f, created: f.getDateCreated().getTime() });
    }
  }
  allFiles.sort(function (a, b) { return b.created - a.created; });
  for (var r = maxKeep; r < allFiles.length; r++) {
    try { allFiles[r].file.setTrashed(true); } catch (eTr) {}
  }

  upsertSettingKey_('BACKUP_LAST_RUN', payload.createdAt);
  SpreadsheetApp.flush();

  return {
    fileId: file.getId(),
    fileName: fileName,
    createdAt: payload.createdAt,
    sizeBytes: file.getSize(),
    totalRows: payload.totalRows,
    folderName: folder.getName(),
    folderUrl: folder.getUrl()
  };
}

function runScheduledDailyBackup() {
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var res = saveBackupToDrive_('OTOMATIS', 'Trigger Harian');
    var pruned = autoCleanupActivityLogs_();
    var pruneNote = pruned > 0 ? (' | Auto-delete ' + pruned + ' log aktivitas lama.') : '';
    writeSecurityLog_('SYSTEM', 'Trigger Harian', 'AUTO_BACKUP', 'INFO', 'Backup otomatis harian berhasil: ' + res.fileName + ' (' + res.totalRows + ' baris).' + pruneNote);
    return { success: true, backup: res, prunedLogs: pruned };
  } catch (err) {
    writeSecurityLog_('SYSTEM', 'Trigger Harian', 'AUTO_BACKUP_FAIL', 'WARNING', 'Backup otomatis gagal: ' + (err && err.message ? err.message : String(err)));
    throw err;
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function hasDailyBackupTrigger_() {
  try {
    var triggers = ScriptApp.getProjectTriggers();
    for (var i = 0; i < triggers.length; i++) {
      if (triggers[i].getHandlerFunction() === 'runScheduledDailyBackup') {
        return true;
      }
    }
  } catch (e) {}
  return false;
}

function getBackupStatusAndList(auth) {
  ensureDatabaseReady_();
  verifyUser_(auth, true);
  var settings = getSettingsMap_();
  var triggerActive = hasDailyBackupTrigger_();

  var files = [];
  var folderName = 'Backup Portal Karang Taruna';
  var folderUrl = '';
  var driveError = '';
  try {
    var folder = getOrCreateBackupFolder_();
    folderName = folder.getName();
    folderUrl = folder.getUrl();
    var iter = folder.getFiles();
    while (iter.hasNext()) {
      var f = iter.next();
      if (f.getName().indexOf('Backup-Katar-') !== 0) continue;
      files.push({
        id: f.getId(),
        name: f.getName(),
        createdAt: Utilities.formatDate(f.getDateCreated(), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss'),
        ts: f.getDateCreated().getTime(),
        sizeKb: Math.max(1, Math.round((f.getSize() / 1024) * 10) / 10)
      });
    }
    files.sort(function (a, b) { return b.ts - a.ts; });
  } catch (e) {
    driveError = 'Akses Google Drive belum diotorisasi atau kendala Drive: ' + (e && e.message ? e.message : String(e));
  }

  var logRows = readRows_(SHEETS.LOG_KEAMANAN);
  var logs = [];
  var maxLogs = Math.min(logRows.length, 60);
  for (var li = logRows.length - 1; li >= logRows.length - maxLogs; li--) {
    var lr = logRows[li];
    logs.push({
      id: cleanStr_(lr[COL.LOG_KEAMANAN.ID]),
      waktu: cleanStr_(lr[COL.LOG_KEAMANAN.WAKTU]),
      idAnggota: cleanStr_(lr[COL.LOG_KEAMANAN.ID_ANGGOTA]),
      namaAnggota: cleanStr_(lr[COL.LOG_KEAMANAN.NAMA_ANGGOTA]),
      aksi: cleanStr_(lr[COL.LOG_KEAMANAN.AKSI]),
      level: cleanStr_(lr[COL.LOG_KEAMANAN.LEVEL]),
      detail: cleanStr_(lr[COL.LOG_KEAMANAN.DETAIL])
    });
  }

  return {
    success: true,
    config: {
      autoEnabled: cleanStr_(settings.BACKUP_AUTO_ENABLED) === 'YA' && triggerActive,
      triggerActive: triggerActive,
      hour: toNum_(settings.BACKUP_HOUR) || 2,
      retentionDays: toNum_(settings.BACKUP_RETENTION_DAYS) || 30,
      lastRun: cleanStr_(settings.BACKUP_LAST_RUN) || '-',
      folderName: folderName,
      folderUrl: folderUrl,
      driveError: driveError
    },
    files: files.slice(0, 40),
    securityLogs: logs
  };
}

function configureAutoBackup(auth, payload) {
  ensureDatabaseReady_();
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var admin = verifyUser_(auth, true);
    payload = payload || {};
    var enabled = Boolean(payload.enabled);
    var hour = Math.max(0, Math.min(23, Math.floor(toNum_(payload.hour))));
    var retention = Math.max(3, Math.min(90, Math.floor(toNum_(payload.retentionDays) || 30)));

    // Hapus semua trigger backup lama agar tidak dobel
    var triggers = ScriptApp.getProjectTriggers();
    for (var i = 0; i < triggers.length; i++) {
      if (triggers[i].getHandlerFunction() === 'runScheduledDailyBackup') {
        ScriptApp.deleteTrigger(triggers[i]);
      }
    }

    if (enabled) {
      ScriptApp.newTrigger('runScheduledDailyBackup')
        .timeBased()
        .everyDays(1)
        .atHour(hour)
        .inTimezone('Asia/Jakarta')
        .create();
    }

    upsertSettingKey_('BACKUP_AUTO_ENABLED', enabled ? 'YA' : 'TIDAK');
    upsertSettingKey_('BACKUP_HOUR', String(hour));
    upsertSettingKey_('BACKUP_RETENTION_DAYS', String(retention));

    writeSecurityLog_(admin.id, admin.nama, 'CONFIG_BACKUP', 'INFO', (enabled ? 'Mengaktifkan' : 'Menonaktifkan') + ' backup otomatis harian pukul ' + ('0' + hour).slice(-2) + ':00 WIB (retensi ' + retention + ' file).');

    return {
      success: true,
      message: enabled
        ? 'Backup otomatis harian AKTIF setiap pukul ' + ('0' + hour).slice(-2) + ':00 WIB (simpan ' + retention + ' arsip terbaru).'
        : 'Jadwal backup otomatis harian telah dinonaktifkan.'
    };
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function runManualBackupNow(auth) {
  ensureDatabaseReady_();
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    var admin = verifyUser_(auth, true);
    var res = saveBackupToDrive_('MANUAL', admin.nama);
    writeSecurityLog_(admin.id, admin.nama, 'MANUAL_BACKUP', 'INFO', 'Backup manual disimpan ke Drive: ' + res.fileName + ' (' + res.totalRows + ' baris).');
    return {
      success: true,
      backup: res,
      message: 'Backup manual berhasil disimpan ke Google Drive (' + res.fileName + ' — ' + res.totalRows + ' baris data).'
    };
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function downloadBackupJson(auth, fileId) {
  ensureDatabaseReady_();
  var admin = verifyUser_(auth, true);
  if (cleanStr_(fileId)) {
    var file = DriveApp.getFileById(cleanStr_(fileId));
    return {
      success: true,
      filename: file.getName(),
      content: file.getBlob().getDataAsString('UTF-8')
    };
  }
  var payload = buildFullBackupPayload_('UNDUH_LOKAL', admin.nama);
  var stamp = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyyMMdd-HHmmss');
  return {
    success: true,
    filename: 'Backup-Katar-' + stamp + '-lokal.json',
    content: JSON.stringify(payload, null, 2)
  };
}

function deleteBackupFile(auth, fileId) {
  ensureDatabaseReady_();
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var admin = verifyUser_(auth, true);
    var fId = cleanStr_(fileId);
    if (!fId) throw new Error('ID file backup tidak valid.');
    var file = DriveApp.getFileById(fId);
    var fname = file.getName();
    if (fname.indexOf('Backup-Katar-') !== 0) {
      throw new Error('File ini bukan file backup resmi Portal Karang Taruna.');
    }
    file.setTrashed(true);
    writeSecurityLog_(admin.id, admin.nama, 'DELETE_BACKUP', 'WARNING', 'Menghapus file backup Drive: ' + fname);
    return { success: true, message: 'File backup "' + fname + '" dipindahkan ke Sampah Google Drive.' };
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function verifyAdminPinStrict_(admin, pinInput) {
  var pin = cleanStr_(pinInput);
  if (!pin) throw new Error('Masukkan PIN Admin Anda untuk mengonfirmasi proses Restore.');
  var rows = readRows_(SHEETS.ANGGOTA);
  for (var i = 0; i < rows.length; i++) {
    if (cleanStr_(rows[i][COL.ANGGOTA.ID]) === admin.id) {
      var res = verifyPinMatch_(rows[i][COL.ANGGOTA.PIN], pin);
      if (!res.matched) {
        writeSecurityLog_(admin.id, admin.nama, 'RESTORE_PIN_FAILED', 'WARNING', 'Percobaan Restore ditolak karena PIN Admin salah.');
        throw new Error('PIN Admin tidak cocok. Proses Restore dibatalkan demi keamanan.');
      }
      return true;
    }
  }
  throw new Error('Akun Admin tidak ditemukan.');
}

function applyBackupRestorePayload_(admin, jsonText, sourceLabel) {
  var parsed = null;
  try {
    parsed = JSON.parse(String(jsonText || ''));
  } catch (e) {
    throw new Error('Format file backup tidak valid (bukan JSON yang benar).');
  }
  if (!parsed || !parsed.sheets || typeof parsed.sheets !== 'object') {
    throw new Error('Struktur file backup tidak dikenali.');
  }
  if (parsed.checksum) {
    var actualChecksum = sha256Hex_(JSON.stringify(parsed.sheets));
    if (!constantTimeEq_(parsed.checksum, actualChecksum)) {
      throw new Error('Checksum integritas file backup tidak cocok! File mungkin rusak atau dimodifikasi.');
    }
  }

  // Safety Net: Buat Emergency Backup sebelum menimpa data saat ini
  var safetyMsg = '';
  try {
    var snap = saveBackupToDrive_('PRE_RESTORE', admin.nama);
    safetyMsg = ' Snapshot darurat sebelum restore tersimpan: ' + snap.fileName + '.';
  } catch (eSnap) {
    safetyMsg = ' (Peringatan: snapshot darurat ke Drive dilewati karena izin Drive).';
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var allowed = getBackupSheetOrder_();
  var restoredSheets = 0;
  var restoredRows = 0;

  for (var i = 0; i < allowed.length; i++) {
    var name = allowed[i];
    if (name === SHEETS.LOG_KEAMANAN) continue; // Pertahankan log keamanan agar jejak audit tidak hilang
    var sheetData = parsed.sheets[name];
    if (!sheetData || !Array.isArray(sheetData.headers) || sheetData.headers.length === 0) continue;

    var sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);

    sh.clearContents();
    if (name === SHEETS.ANGGOTA) {
      sh.getRange('C:D').setNumberFormat('@');
      sh.getRange('K:K').setNumberFormat('@');
    } else if (name === SHEETS.CUSTOMER) {
      sh.getRange('C:C').setNumberFormat('@');
    } else if (name === SHEETS.SUPPLIER) {
      sh.getRange('D:D').setNumberFormat('@');
    }

    var cols = sheetData.headers.length;
    sh.getRange(1, 1, 1, cols).setValues([sheetData.headers]);
    var rows = Array.isArray(sheetData.rows) ? sheetData.rows : [];
    if (rows.length > 0) {
      var normalized = [];
      for (var r = 0; r < rows.length; r++) {
        var rowArr = Array.isArray(rows[r]) ? rows[r].slice(0, cols) : [];
        while (rowArr.length < cols) rowArr.push('');
        normalized.push(rowArr);
      }
      sh.getRange(2, 1, normalized.length, cols).setValues(normalized);
      restoredRows += normalized.length;
    }
    restoredSheets++;
  }

  // Pastikan migrasi kolom baru tetap rapi pasca restore dari versi lama
  if (typeof setupDatabase === 'function') {
    setupDatabase();
  }

  writeSecurityLog_(admin.id, admin.nama, 'RESTORE_DATA', 'WARNING', 'Restore data berhasil dari ' + sourceLabel + ' (' + restoredSheets + ' sheet, ' + restoredRows + ' baris).' + safetyMsg);
  return {
    success: true,
    restoredSheets: restoredSheets,
    restoredRows: restoredRows,
    message: 'Restore selesai! ' + restoredSheets + ' tabel (' + restoredRows + ' baris data) berhasil dipulihkan.' + safetyMsg
  };
}

function restoreFromDriveBackup(auth, fileId, adminPin) {
  ensureDatabaseReady_();
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var admin = verifyUser_(auth, true);
    verifyAdminPinStrict_(admin, adminPin);
    var file = DriveApp.getFileById(cleanStr_(fileId));
    var jsonText = file.getBlob().getDataAsString('UTF-8');
    return applyBackupRestorePayload_(admin, jsonText, 'Google Drive: ' + file.getName());
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function restoreFromUploadedJson(auth, jsonText, adminPin) {
  ensureDatabaseReady_();
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var admin = verifyUser_(auth, true);
    verifyAdminPinStrict_(admin, adminPin);
    return applyBackupRestorePayload_(admin, jsonText, 'File Upload Lokal');
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

// ============================================================================
// MODUL 11: LOG AKTIVITAS, PERUBAHAN ANGGOTA & RETENSI (KHUSUS ADMIN)
// ============================================================================

function getActivityLogs(auth, params) {
  ensureDatabaseReady_();
  verifyUser_(auth, true); // 100% KHUSUS ADMIN
  params = params || {};

  var search = cleanStr_(params.search).toLowerCase();
  var tabMode = cleanStr_(params.tab) || 'semua'; // semua | perubahan | login
  var modulFilter = cleanStr_(params.modul);
  var memberFilter = cleanStr_(params.idAnggota);
  var bulanFilter = cleanStr_(params.bulan); // yyyy-MM

  var rows = readRows_(SHEETS.LOG_AKTIVITAS);
  var todayStr = todayJakarta_();

  var totalAll = rows.length;
  var todayCount = 0;
  var todayLoginCount = 0;
  var memberChangeCount = 0;
  var filtered = [];

  for (var i = rows.length - 1; i >= 0; i--) {
    var r = rows[i];
    var id = cleanStr_(r[COL.LOG_AKTIVITAS.ID]);
    var waktu = cleanStr_(r[COL.LOG_AKTIVITAS.WAKTU]);
    var idPelaku = cleanStr_(r[COL.LOG_AKTIVITAS.ID_PELAKU]);
    var namaPelaku = cleanStr_(r[COL.LOG_AKTIVITAS.NAMA_PELAKU]);
    var modul = cleanStr_(r[COL.LOG_AKTIVITAS.MODUL]);
    var aksi = cleanStr_(r[COL.LOG_AKTIVITAS.AKSI]);
    var idTarget = cleanStr_(r[COL.LOG_AKTIVITAS.ID_TARGET]);
    var namaTarget = cleanStr_(r[COL.LOG_AKTIVITAS.NAMA_TARGET]);
    var ringkasan = cleanStr_(r[COL.LOG_AKTIVITAS.RINGKASAN]);

    if (waktu.indexOf(todayStr) === 0) {
      todayCount++;
      if (modul === 'Login & Logout') todayLoginCount++;
    }
    if (modul === 'Perubahan Anggota') memberChangeCount++;

    if (tabMode === 'perubahan' && modul !== 'Perubahan Anggota') continue;
    if (tabMode === 'login' && modul !== 'Login & Logout') continue;
    if (modulFilter && modulFilter !== 'Semua' && modul !== modulFilter) continue;
    if (memberFilter && memberFilter !== 'SEMUA' && idPelaku !== memberFilter && idTarget !== memberFilter) continue;
    if (bulanFilter && waktu.indexOf(bulanFilter) !== 0) continue;
    if (search) {
      var hay = (id + ' ' + waktu + ' ' + idPelaku + ' ' + namaPelaku + ' ' + modul + ' ' + aksi + ' ' + idTarget + ' ' + namaTarget + ' ' + ringkasan).toLowerCase();
      if (hay.indexOf(search) === -1) continue;
    }

    filtered.push({
      id: id,
      waktu: waktu,
      idPelaku: idPelaku,
      namaPelaku: namaPelaku,
      modul: modul,
      aksi: aksi,
      idTarget: idTarget,
      namaTarget: namaTarget,
      ringkasan: ringkasan
    });
  }

  var anggotaRows = readRows_(SHEETS.ANGGOTA);
  var memberChoices = [];
  for (var a = 0; a < anggotaRows.length; a++) {
    memberChoices.push({
      id: cleanStr_(anggotaRows[a][COL.ANGGOTA.ID]),
      nama: cleanStr_(anggotaRows[a][COL.ANGGOTA.NAMA])
    });
  }

  var settings = getSettingsMap_();
  return {
    success: true,
    summary: {
      totalAll: totalAll,
      todayCount: todayCount,
      todayLoginCount: todayLoginCount,
      memberChangeCount: memberChangeCount
    },
    retention: {
      days: Math.max(7, Math.min(365, toNum_(settings.LOG_AKTIVITAS_RETENTION_DAYS) || 90)),
      maxRows: Math.max(200, Math.min(10000, toNum_(settings.LOG_AKTIVITAS_MAX_ROWS) || 2000))
    },
    memberChoices: memberChoices,
    data: paginate_(filtered, params.page, params.limit || 15)
  };
}

function saveActivityRetentionConfig(auth, payload) {
  ensureDatabaseReady_();
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var admin = verifyUser_(auth, true);
    payload = payload || {};
    var days = Math.max(7, Math.min(365, Math.floor(toNum_(payload.days) || 90)));
    var maxRows = Math.max(200, Math.min(10000, Math.floor(toNum_(payload.maxRows) || 2000)));

    upsertSettingKey_('LOG_AKTIVITAS_RETENTION_DAYS', String(days));
    upsertSettingKey_('LOG_AKTIVITAS_MAX_ROWS', String(maxRows));

    var pruned = autoCleanupActivityLogs_();
    writeSecurityLog_(admin.id, admin.nama, 'CONFIG_LOG_RETENTION', 'INFO', 'Atur Auto-Delete LogAktivitas: ' + days + ' hari / maks ' + maxRows + ' baris' + (pruned > 0 ? (' (langsung bersihkan ' + pruned + ' baris lama).') : '.'));

    return {
      success: true,
      pruned: pruned,
      message: 'Pengaturan Auto-Delete Log tersimpan (' + days + ' hari / maks ' + maxRows + ' baris).' + (pruned > 0 ? (' ' + pruned + ' log lama langsung dibersihkan.') : '')
    };
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}

function cleanupActivityLogs(auth, mode, adminPin) {
  ensureDatabaseReady_();
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var admin = verifyUser_(auth, true);
    verifyAdminPinStrict_(admin, adminPin);

    var m = cleanStr_(mode);
    var sheet = getSheet_(SHEETS.LOG_AKTIVITAS);
    var lastRow = sheet.getLastRow();
    if (lastRow <= 1) {
      return { success: true, removed: 0, message: 'Log aktivitas saat ini sudah kosong.' };
    }

    var rows = sheet.getRange(2, 1, lastRow - 1, 9).getDisplayValues();
    var kept = [];
    var labelMode = '';

    if (m === 'all') {
      labelMode = 'Hapus Seluruh Log Aktivitas';
      kept = [];
    } else {
      var days = parseInt(m, 10);
      if (isNaN(days) || days < 1) {
        throw new Error('Pilihan rentang pembersihan log tidak valid.');
      }
      labelMode = 'Hapus Log Lebih Lama dari ' + days + ' Hari';
      var cutoffDate = new Date(new Date().getTime() - (days * 24 * 60 * 60 * 1000));
      var cutoffStr = Utilities.formatDate(cutoffDate, 'Asia/Jakarta', 'yyyy-MM-dd HH:mm:ss');
      for (var i = 0; i < rows.length; i++) {
        var w = cleanStr_(rows[i][COL.LOG_AKTIVITAS.WAKTU]);
        if (!w || w >= cutoffStr) {
          kept.push(rows[i]);
        }
      }
    }

    var removed = rows.length - kept.length;
    if (removed > 0) {
      sheet.getRange(2, 1, lastRow - 1, 9).clearContent();
      if (kept.length > 0) {
        sheet.getRange(2, 1, kept.length, 9).setValues(kept);
      }
    }

    writeSecurityLog_(admin.id, admin.nama, 'CLEANUP_ACTIVITY_LOG', 'WARNING', labelMode + ' — ' + removed + ' baris dihapus oleh Admin ' + admin.nama + '.');
    return {
      success: true,
      removed: removed,
      message: removed > 0
        ? ('Pembersihan selesai! ' + removed + ' baris log aktivitas berhasil dihapus (' + labelMode + ').')
        : 'Tidak ada log yang lebih lama dari batas yang dipilih.'
    };
  } finally {
    try { SpreadsheetApp.flush(); } catch (eF) {}
    lock.releaseLock();
  }
}


