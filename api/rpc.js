const ALLOWED_FNS = new Set([
  'getPublicBranding', 'loginMember', 'logoutMember', 'registerNewMember',
  'getInitialAppData', 'getDashboardSummary', 'pinDashboardItem',
  'getEvents', 'saveEvent', 'deleteEvent', 'registerEvent', 'attendEvent',
  'getProdukUsaha', 'getUsahaMasterChoices', 'saveProdukUsaha', 'deleteProdukUsaha',
  'getTransaksiUsaha', 'submitTransaksiUsaha', 'deleteTransaksiUsaha', 'verifyTransaksiUsaha',
  'getLeaderboardData',
  'getIdeKegiatan', 'submitIde', 'voteIde', 'saveIde', 'deleteIde', 'promoteIdeToEvent', 'updateIdeStatus',
  'getKasOrganisasi', 'saveKas',
  'getAnggotaList', 'verifyMemberRegistration', 'updateMyProfilePhoto', 'updateMyProfile',
  'saveAnggota', 'deleteAnggota', 'adjustMemberPoints', 'resetAllMemberPoints', 'savePengaturan',
  'getArisanList', 'saveArisanEntry', 'toggleArisanBayar', 'drawArisanWinner',
  'getSetorKonten', 'submitSetorKonten', 'verifySetorKonten',
  'getTugasList', 'saveTugas', 'submitTugas', 'verifySerahTugas',
  'getMyPointLogs', 'getReportData', 'generateReportPdf',
  'getMasterCustomer', 'saveMasterCustomer', 'deleteMasterCustomer',
  'getMasterSupplier', 'saveMasterSupplier', 'deleteMasterSupplier',
  'getBackupStatusAndList', 'configureAutoBackup', 'runManualBackupNow',
  'downloadBackupJson', 'deleteBackupFile', 'restoreFromDriveBackup', 'restoreFromUploadedJson',
  'getActivityLogs', 'saveActivityRetentionConfig', 'cleanupActivityLogs'
]);

module.exports = async function handler(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method tidak diizinkan.' });
  }

  const gasUrl = (process.env.GAS_WEBAPP_URL || '').trim();
  if (!gasUrl || !gasUrl.startsWith('https://script.google.com/')) {
    return res.status(503).json({
      ok: false,
      code: 'GAS_NOT_CONFIGURED',
      error: 'Backend Google Apps Script (GAS_WEBAPP_URL) belum dihubungkan di Vercel. Tambahkan URL Web App (/exec) Anda pada Environment Variables Vercel.'
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const fn = String(body.fn || '').trim();
    const args = Array.isArray(body.args) ? body.args : [];

    if (!fn || !ALLOWED_FNS.has(fn)) {
      return res.status(403).json({ ok: false, error: 'Fungsi API tidak diizinkan.' });
    }

    const upstream = await fetch(gasUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ fn, args }),
      redirect: 'follow'
    });

    const text = await upstream.text();
    let parsed = null;
    try {
      parsed = JSON.parse(text);
    } catch (e) {
      return res.status(502).json({
        ok: false,
        error: 'Respons Google Apps Script bukan JSON. Pastikan code.gs terbaru (dengan doPost) sudah di-deploy ulang dan akses Web App diset "Siapa saja (Anyone)".'
      });
    }

    return res.status(200).json(parsed);
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: (err && err.message) ? err.message : 'Gagal menghubungi server Google Apps Script.'
    });
  }
};
