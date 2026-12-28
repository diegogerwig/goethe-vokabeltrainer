/* ==========================================================================
   Goethe-Zertifikat Vokabeltrainer (A1 · A2 · B1)
   Sincronización en la nube (Supabase) + Registro por sesiones sin pérdida
   ========================================================================== */

const DB_KEY = 'goethe_vokabeltrainer_db_v2';
const SESSIONS_KEY = 'goethe_vokabeltrainer_sessions_v1';
const LEGACY_STATS_KEY = 'goethe_vokabeltrainer_stats_v1';
const CLOUD_CFG_KEY = 'goethe_vokabeltrainer_cloud_cfg_v1';
const DEVICE_KEY = 'goethe_vokabeltrainer_device_v1';

// ===== Helpers =====
function generateUUID() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function deterministicUUID(seedStr) {
  // Deterministic RFC4122-ish UUID v4-formatted ID for migrating legacy daily records
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57, h3 = 0x9e3779b9, h4 = 0x85ebca6b;
  for (let i = 0; i < seedStr.length; i++) {
    const ch = seedStr.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
    h3 = Math.imul(h3 ^ ch, 2246822519);
    h4 = Math.imul(h4 ^ ch, 3266489917);
  }
  const hex = n => (n >>> 0).toString(16).padStart(8, '0');
  const raw = hex(h1) + hex(h2) + hex(h3) + hex(h4);
  return `${raw.slice(0, 8)}-${raw.slice(8, 12)}-4${raw.slice(13, 16)}-a${raw.slice(17, 20)}-${raw.slice(20, 32)}`;
}

function getDeviceLabel() {
  let label = localStorage.getItem(DEVICE_KEY);
  if (!label) {
    const ua = navigator.userAgent || '';
    let os = 'Web';
    if (/Windows/i.test(ua)) os = 'Windows';
    else if (/Macintosh|Mac OS/i.test(ua)) os = 'Mac';
    else if (/iPhone|iPad/i.test(ua)) os = 'iOS';
    else if (/Android/i.test(ua)) os = 'Android';
    else if (/Linux/i.test(ua)) os = 'Linux';
    const br = /Edg\//i.test(ua) ? 'Edge'
      : /Chrome\//i.test(ua) ? 'Chrome'
      : /Firefox\//i.test(ua) ? 'Firefox'
      : /Safari\//i.test(ua) ? 'Safari' : 'Navegador';
    label = `${os} · ${br}`;
    try { localStorage.setItem(DEVICE_KEY, label); } catch (e) {}
  }
  return label;
}

function todayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const MAX_SECONDS_PER_WORD = 15;
const MAX_CORRECT_FEEDBACK_SECONDS = 15;
const MAX_ERROR_REVIEW_SECONDS = 30;
const MASTERED_BOX = 3; // Box 3/5 (2x richtig in Folge) = beherrscht / dominada
const ALL_LEVELS = ['A0', 'A0+', 'A1', 'A2', 'B1'];
const MASTER_EMAIL = 'diegogerwig@gmail.com';
const USER_PROFILES_META = {
  'diegogerwig@gmail.com': { name: 'Diego', track: ['A1', 'A2', 'B1'] },
  'lgerwigbordera@gmail.com': { name: 'Laura', track: ['A0', 'A0+', 'A1', 'A2', 'B1'] }
};

function getUserMetaByEmail(email) {
  const e = String(email || '').toLowerCase();
  return USER_PROFILES_META[e] || { name: e ? e.split('@')[0] : 'Diego', track: ['A1', 'A2', 'B1'] };
}

function getCurrentUserMeta() {
  const email = (sbUser && sbUser.email) ? sbUser.email.toLowerCase() : '';
  return getUserMetaByEmail(email);
}

function getProgressiveTrack(email = null) {
  return email ? getUserMetaByEmail(email).track : getCurrentUserMeta().track;
}

function isLevelReadyForNext(lvl, wordDb = db) {
  const lvlWords = WORDS.filter(w => w.level === lvl);
  if (lvlWords.length === 0) return true;
  let seen = 0, mastered = 0, ok = 0, tot = 0;
  for (const w of lvlWords) {
    const s = wordDb[w.id];
    if (!s || !s.seen) continue;
    seen++;
    if (s.box >= MASTERED_BOX) mastered++;
    ok += s.ok || 0;
    tot += (s.ok || 0) + (s.wrong || 0);
  }
  const masterThreshold = Math.min(25, Math.ceil(lvlWords.length * 0.30));
  const seenThreshold = Math.min(40, Math.ceil(lvlWords.length * 0.45));
  const acc = tot > 0 ? (ok / tot) : 0;
  return mastered >= masterThreshold || (seen >= seenThreshold && acc >= 0.70);
}

function getUnlockedProgressiveLevels(wordDb = db, email = null) {
  const track = getProgressiveTrack(email);
  const unlocked = [track[0]];
  for (let i = 0; i < track.length - 1; i++) {
    if (isLevelReadyForNext(track[i], wordDb)) {
      unlocked.push(track[i + 1]);
    } else {
      break;
    }
  }
  return unlocked;
}

function getCurrentLevelBadge(wordDb = db, email = null) {
  const unlocked = getUnlockedProgressiveLevels(wordDb, email);
  return unlocked[unlocked.length - 1];
}

function getUserDisplayTag() {
  const meta = getCurrentUserMeta();
  const lvl = getCurrentLevelBadge(db, sbUser ? sbUser.email : null);
  return `${meta.name} · ${lvl}`;
}

function updateProgressiveButtonLabel() {
  const btn = document.querySelector('#levelButtons button[data-level="ALL"]');
  if (!btn) return;
  const start = getProgressiveTrack()[0];
  btn.textContent = t('lvlAllTrack', { start });
  btn.title = t('lvlAllTitle', { start });
}

function lvlDomKey(lvl) {
  return lvl === 'A0+' ? 'A0p' : lvl;
}
function lvlFieldKey(lvl) {
  return lvl === 'A0+' ? 'a0p' : String(lvl || 'a1').toLowerCase();
}

// ===== State =====
let state = {
  level: 'ALL',
  wtype: 'ALL',
  mode: 'mc',         // mc | type | flash | verbs
  verbTense: 'ALL',   // ALL | pr | pf | pt | k2 | imp
  verbInput: 'mc',    // mc | type
  dir: 'de-es',
  smartRepeat: true,
  currentWord: null,
  currentVerbTask: null,
  currentDir: 'de-es',
  answered: false,
  retryQueue: [],
  recentIds: [],
  dbFilter: 'weak',
  chartMetric: 'mins',
  cardAccumulatedMs: 0,
  cardResumeTs: null,
  reviewMode: null, // null | 'correct' | 'error'
  reviewLevel: null,
  session: {
    A0: { ok: 0, total: 0 },
    'A0+': { ok: 0, total: 0 },
    A1: { ok: 0, total: 0 },
    A2: { ok: 0, total: 0 },
    B1: { ok: 0, total: 0 },
    streak: 0
  }
};

// ===== Local DB & Lossless Session Store (scoped per user_id so shared browsers never mix accounts) =====
function getScopedKey(baseKey, uid) {
  return uid ? `${baseKey}_${uid}` : baseKey;
}

function loadLocalDB(uid = null) {
  try {
    const raw = localStorage.getItem(getScopedKey(DB_KEY, uid));
    if (raw) return JSON.parse(raw);
    // Only migrate legacy unscoped localStorage for master account on first scoped load
    if (uid && isMasterAccount()) {
      const legacy = localStorage.getItem(DB_KEY);
      if (legacy) return JSON.parse(legacy);
    }
    return {};
  } catch (e) {
    return {};
  }
}

function loadLocalSessions(uid = null) {
  let map = {};
  try {
    const raw = localStorage.getItem(getScopedKey(SESSIONS_KEY, uid));
    if (raw) {
      map = JSON.parse(raw) || {};
    } else if (uid && isMasterAccount()) {
      const legacyScoped = localStorage.getItem(SESSIONS_KEY);
      if (legacyScoped) map = JSON.parse(legacyScoped) || {};
    }
  } catch (e) {
    map = {};
  }

  // Migrate any legacy v1 daily stats only for master account (or offline anonymous)
  if (!uid || isMasterAccount()) {
    try {
      const legacyRaw = localStorage.getItem(LEGACY_STATS_KEY);
      if (legacyRaw) {
        const legacy = JSON.parse(legacyRaw);
        if (legacy && legacy.daily && typeof legacy.daily === 'object') {
          for (const [dayStr, d] of Object.entries(legacy.daily)) {
            if (!d || ((d.seconds || 0) === 0 && (d.total || 0) === 0)) continue;
            const sid = deterministicUUID(`legacy-${dayStr}`);
            if (!map[sid]) {
              map[sid] = {
                session_id: sid,
                study_date: dayStr,
                device_label: 'Historial anterior',
                started_at: `${dayStr}T12:00:00.000Z`,
                ended_at: `${dayStr}T12:00:00.000Z`,
                seconds: d.seconds || 0,
                a1_sec: d.A1_sec || 0,
                a2_sec: d.A2_sec || 0,
                b1_sec: d.B1_sec || 0,
                ok: d.ok || 0,
                total: d.total || 0,
                a1_ok: d.A1_ok || 0,
                a1_tot: d.A1_tot || 0,
                a2_ok: d.A2_ok || 0,
                a2_tot: d.A2_tot || 0,
                b1_ok: d.B1_ok || 0,
                b1_tot: d.B1_tot || 0,
                updated_at: new Date().toISOString()
              };
            }
          }
        }
      }
    } catch (e) {}
  }

  return map;
}

function resetInMemoryProgressForUser(uid) {
  db = uid ? loadLocalDB(uid) : {};
  sessions = uid ? loadLocalSessions(uid) : {};
  currentSession = createFreshSession();
  dirtyWords.clear();
  sessionDirty = false;
  state.retryQueue = [];
  state.recentIds = [];
  state.session = {
    A0: { ok: 0, total: 0 },
    'A0+': { ok: 0, total: 0 },
    A1: { ok: 0, total: 0 },
    A2: { ok: 0, total: 0 },
    B1: { ok: 0, total: 0 },
    streak: 0
  };
}

function createFreshSession() {
  const nowIso = new Date().toISOString();
  return {
    session_id: generateUUID(),
    study_date: todayKey(),
    device_label: getDeviceLabel(),
    started_at: nowIso,
    ended_at: nowIso,
    seconds: 0,
    a0_sec: 0,
    a0p_sec: 0,
    a1_sec: 0,
    a2_sec: 0,
    b1_sec: 0,
    ok: 0,
    total: 0,
    a0_ok: 0,
    a0_tot: 0,
    a0p_ok: 0,
    a0p_tot: 0,
    a1_ok: 0,
    a1_tot: 0,
    a2_ok: 0,
    a2_tot: 0,
    b1_ok: 0,
    b1_tot: 0,
    updated_at: nowIso
  };
}

let db = {};
let sessions = {};
let currentSession = createFreshSession();
const dirtyWords = new Set();
let sessionDirty = false;
let activeAccountUid = null;

// Master read-only profile viewer state
let masterProfiles = [];
let viewingUser = null; // null = own profile; { user_id, email, display_name } = read-only view
let viewDb = {};
let viewSessions = {};

function isMasterAccount() {
  return !!(sbUser && sbUser.email && sbUser.email.toLowerCase() === MASTER_EMAIL);
}
function activeDb() {
  return viewingUser ? viewDb : db;
}
function activeSessionsMap() {
  return viewingUser ? viewSessions : sessions;
}

function persistLocal() {
  // Only store currentSession in sessions map once it has real activity
  if (currentSession.seconds > 0 || currentSession.total > 0) {
    sessions[currentSession.session_id] = { ...currentSession };
  }
  const uid = sbUser ? sbUser.id : null;
  try {
    localStorage.setItem(getScopedKey(DB_KEY, uid), JSON.stringify(db));
    localStorage.setItem(getScopedKey(SESSIONS_KEY, uid), JSON.stringify(sessions));
  } catch (e) {}
}

function mergeDBs(baseDb, incomingDb) {
  const merged = { ...baseDb };
  for (const [id, inc] of Object.entries(incomingDb || {})) {
    if (!inc || typeof inc !== 'object') continue;
    const cur = merged[id];
    const incSeen = inc.seen || 0;
    const curSeen = cur ? (cur.seen || 0) : -1;
    const incTs = inc.lastSeen || 0;
    const curTs = cur ? (cur.lastSeen || 0) : -1;
    if (!cur || incSeen > curSeen || (incSeen === curSeen && incTs > curTs)) {
      merged[id] = {
        seen: inc.seen || 0,
        ok: inc.ok || 0,
        wrong: inc.wrong || 0,
        streak: inc.streak || 0,
        box: Math.min(5, Math.max(1, inc.box || 1)),
        lastSeen: incTs
      };
    }
  }
  return merged;
}

function mergeSessions(baseMap, incomingMap) {
  const merged = { ...baseMap };
  for (const [sid, inc] of Object.entries(incomingMap || {})) {
    if (!inc || typeof inc !== 'object') continue;
    const cur = merged[sid];
    if (!cur) {
      merged[sid] = { ...inc, session_id: sid };
    } else {
      // Same session_id: take the more advanced snapshot
      const incSec = inc.seconds || 0;
      const curSec = cur.seconds || 0;
      const incTot = inc.total || 0;
      const curTot = cur.total || 0;
      if (incSec > curSec || incTot > curTot || (inc.ended_at || '') > (cur.ended_at || '')) {
        merged[sid] = {
          ...cur,
          ...inc,
          session_id: sid,
          seconds: Math.max(curSec, incSec),
          a1_sec: Math.max(cur.a1_sec || 0, inc.a1_sec || 0),
          a2_sec: Math.max(cur.a2_sec || 0, inc.a2_sec || 0),
          b1_sec: Math.max(cur.b1_sec || 0, inc.b1_sec || 0),
          ok: Math.max(cur.ok || 0, inc.ok || 0),
          total: Math.max(curTot, incTot),
          a1_ok: Math.max(cur.a1_ok || 0, inc.a1_ok || 0),
          a1_tot: Math.max(cur.a1_tot || 0, inc.a1_tot || 0),
          a2_ok: Math.max(cur.a2_ok || 0, inc.a2_ok || 0),
          a2_tot: Math.max(cur.a2_tot || 0, inc.a2_tot || 0),
          b1_ok: Math.max(cur.b1_ok || 0, inc.b1_ok || 0),
          b1_tot: Math.max(cur.b1_tot || 0, inc.b1_tot || 0)
        };
      }
    }
  }
  return merged;
}

function computeAggregatedStats() {
  const all = { ...activeSessionsMap() };
  if (!viewingUser && (currentSession.seconds > 0 || currentSession.total > 0)) {
    all[currentSession.session_id] = currentSession;
  }

  let totalSeconds = 0;
  const levelSeconds = { A0: 0, 'A0+': 0, A1: 0, A2: 0, B1: 0 };
  const daily = {};

  for (const s of Object.values(all)) {
    const sec = s.seconds || 0;
    const tot = s.total || 0;
    if (sec === 0 && tot === 0) continue;

    totalSeconds += sec;
    levelSeconds.A0 += s.a0_sec || 0;
    levelSeconds['A0+'] += s.a0p_sec || 0;
    levelSeconds.A1 += s.a1_sec || 0;
    levelSeconds.A2 += s.a2_sec || 0;
    levelSeconds.B1 += s.b1_sec || 0;

    const k = s.study_date || todayKey(new Date(s.started_at || Date.now()));
    if (!daily[k]) {
      daily[k] = { seconds: 0, ok: 0, total: 0, sessions: 0 };
    }
    daily[k].seconds += sec;
    daily[k].ok += s.ok || 0;
    daily[k].total += tot;
    daily[k].sessions += 1;
  }

  return { totalSeconds, levelSeconds, daily, allSessions: Object.values(all) };
}

// ===== Supabase Cloud Sync Engine =====
let sbClient = null;
let sbUser = null;
let sbAccessToken = null;
let isSyncing = false;
let syncTimer = null;

function getCloudConfig() {
  const fileCfg = window.GOETHE_CONFIG || {};
  let stored = {};
  try {
    stored = JSON.parse(localStorage.getItem(CLOUD_CFG_KEY) || '{}') || {};
  } catch (e) {}
  return {
    url: (fileCfg.SUPABASE_URL || stored.url || '').trim().replace(/\/+$/, ''),
    key: (fileCfg.SUPABASE_PUBLISHABLE_KEY || stored.key || '').trim(),
    webUrl: (fileCfg.WEB_APP_URL || stored.webUrl || '').trim()
  };
}

let lastSyncUI = { mode: 'idle', key: 'syncLoading', params: {} };

function setSyncUI(mode, keyOrHtml, params = null) {
  const bar = document.getElementById('syncBar');
  if (!bar) return;
  bar.classList.remove('connected', 'syncing', 'error');
  if (mode === 'connected') bar.classList.add('connected');
  else if (mode === 'syncing') bar.classList.add('syncing');
  else if (mode === 'error') bar.classList.add('error');
  if (params !== null) {
    lastSyncUI = { mode, key: keyOrHtml, params };
    document.getElementById('syncStatusText').innerHTML = t(keyOrHtml, params);
  } else {
    lastSyncUI = { mode, key: keyOrHtml, params: {} };
    document.getElementById('syncStatusText').innerHTML = t(keyOrHtml);
  }
}

function refreshSyncUI() {
  if (lastSyncUI) setSyncUI(lastSyncUI.mode, lastSyncUI.key, lastSyncUI.params);
}

function updateDbActionButtons() {
  const isLoggedIn = !!sbUser;
  const isMaster = isMasterAccount();
  const exp = document.getElementById('exportDbBtn');
  const imp = document.getElementById('importDbBtn');
  const rst = document.getElementById('resetDbBtn');
  if (exp) exp.style.display = (isLoggedIn && !viewingUser) ? 'inline-block' : 'none';
  if (imp) imp.style.display = (isLoggedIn && !viewingUser) ? 'inline-block' : 'none';
  if (rst) rst.style.display = isMaster ? 'inline-block' : 'none';
}

function updateCloudButtons() {
  const cfg = getCloudConfig();
  const hasCfg = !!(cfg.url && cfg.key);
  const loginBtn = document.getElementById('cloudLoginBtn');
  const syncNowBtn = document.getElementById('cloudSyncNowBtn');
  const logoutBtn = document.getElementById('cloudLogoutBtn');
  const cfgBtn = document.getElementById('cloudConfigBtn');
  const openWebBtn = document.getElementById('openWebAppBtn');

  if (openWebBtn) {
    if (cfg.webUrl && window.location.protocol === 'file:') {
      openWebBtn.style.display = 'inline-block';
      openWebBtn.href = cfg.webUrl;
    } else {
      openWebBtn.style.display = 'none';
    }
  }

  if (!hasCfg) {
    loginBtn.style.display = 'none';
    syncNowBtn.style.display = 'none';
    logoutBtn.style.display = 'none';
    cfgBtn.style.display = 'inline-block';
    setSyncUI('idle', 'syncLocalIdle', {});
    updateDbActionButtons();
    return;
  }

  cfgBtn.style.display = 'none';
  syncNowBtn.style.display = 'none';
  if (sbUser) {
    loginBtn.style.display = 'none';
    logoutBtn.style.display = 'inline-flex';
  } else {
    loginBtn.style.display = 'inline-flex';
    logoutBtn.style.display = 'none';
    setSyncUI('idle', 'syncReadyLogin', {});
  }
  updateDbActionButtons();
}

async function initSupabase() {
  const cfg = getCloudConfig();
  updateCloudButtons();
  if (!cfg.url || !cfg.key) return;
  if (!window.supabase || typeof window.supabase.createClient !== 'function') {
    setSyncUI('error', 'syncSdkError', {});
    return;
  }

  sbClient = window.supabase.createClient(cfg.url, cfg.key, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true
    }
  });

  sbClient.auth.onAuthStateChange((_event, session) => {
    const newUid = session && session.user ? session.user.id : null;
    sbUser = session ? session.user : null;
    sbAccessToken = session ? session.access_token : null;
    if (newUid !== activeAccountUid) {
      activeAccountUid = newUid;
      resetInMemoryProgressForUser(newUid);
      updateProgressiveButtonLabel();
      updateScoreboard();
      renderTemporalStats();
      renderSessionsHistory();
      renderDBTable();
      loadNextCard();
    }
    updateCloudButtons();
  });

  try {
    const { data, error } = await sbClient.auth.getSession();
    if (error) throw error;
    sbUser = data.session ? data.session.user : null;
    sbAccessToken = data.session ? data.session.access_token : null;
    activeAccountUid = sbUser ? sbUser.id : null;
    resetInMemoryProgressForUser(activeAccountUid);
    updateProgressiveButtonLabel();
    updateCloudButtons();
    if (sbUser) {
      await fullCloudSync();
    } else {
      updateScoreboard();
      renderTemporalStats();
      renderSessionsHistory();
      renderDBTable();
      loadNextCard();
    }
  } catch (err) {
    setSyncUI('error', 'syncErrorNet', { msg: escapeHtml(err.message || err) });
  }
}

function wordRowFromLocal(wordId, st) {
  return {
    user_id: sbUser.id,
    word_id: wordId,
    seen: st.seen || 0,
    ok: st.ok || 0,
    wrong: st.wrong || 0,
    streak: st.streak || 0,
    box: Math.min(5, Math.max(1, st.box || 1)),
    last_seen: new Date(st.lastSeen || Date.now()).toISOString(),
    updated_at: new Date().toISOString()
  };
}

function sessionRowFromLocal(s) {
  return {
    session_id: s.session_id,
    user_id: sbUser.id,
    study_date: s.study_date || todayKey(new Date(s.started_at || Date.now())),
    device_label: s.device_label || getDeviceLabel(),
    started_at: s.started_at || new Date().toISOString(),
    ended_at: s.ended_at || new Date().toISOString(),
    seconds: s.seconds || 0,
    a1_sec: s.a1_sec || 0,
    a2_sec: s.a2_sec || 0,
    b1_sec: s.b1_sec || 0,
    ok: s.ok || 0,
    total: s.total || 0,
    a1_ok: s.a1_ok || 0,
    a1_tot: s.a1_tot || 0,
    a2_ok: s.a2_ok || 0,
    a2_tot: s.a2_tot || 0,
    b1_ok: s.b1_ok || 0,
    b1_tot: s.b1_tot || 0,
    updated_at: new Date().toISOString()
  };
}

async function fullCloudSync() {
  if (!sbClient || !sbUser || isSyncing) return;
  isSyncing = true;
  setSyncUI('syncing', 'syncing', { email: escapeHtml(getUserDisplayTag()) });

  try {
    persistLocal();

    // 0. Register own profile in user_profiles (best-effort, ignores if upgrade SQL not run yet)
    try {
      const ownName = getCurrentUserMeta().name;
      await sbClient.from('user_profiles').upsert({
        user_id: sbUser.id,
        email: sbUser.email || '',
        display_name: ownName,
        updated_at: new Date().toISOString()
      }, { onConflict: 'user_id' });
      if (isMasterAccount()) {
        await loadMasterProfiles();
      }
    } catch (e) {}

    // 1. Pull remote words & sessions
    const [wordsRes, sessRes] = await Promise.all([
      sbClient.from('word_progress').select('*').eq('user_id', sbUser.id),
      sbClient.from('study_sessions').select('*').eq('user_id', sbUser.id).order('started_at', { ascending: false }).limit(500)
    ]);

    if (wordsRes.error) throw wordsRes.error;
    if (sessRes.error) throw sessRes.error;

    const remoteDb = {};
    for (const r of (wordsRes.data || [])) {
      remoteDb[r.word_id] = {
        seen: r.seen || 0,
        ok: r.ok || 0,
        wrong: r.wrong || 0,
        streak: r.streak || 0,
        box: r.box || 1,
        lastSeen: r.last_seen ? new Date(r.last_seen).getTime() : 0
      };
    }

    const remoteSessions = {};
    for (const r of (sessRes.data || [])) {
      remoteSessions[r.session_id] = {
        session_id: r.session_id,
        study_date: r.study_date,
        device_label: r.device_label || '',
        started_at: r.started_at,
        ended_at: r.ended_at,
        seconds: r.seconds || 0,
        a1_sec: r.a1_sec || 0,
        a2_sec: r.a2_sec || 0,
        b1_sec: r.b1_sec || 0,
        ok: r.ok || 0,
        total: r.total || 0,
        a1_ok: r.a1_ok || 0,
        a1_tot: r.a1_tot || 0,
        a2_ok: r.a2_ok || 0,
        a2_tot: r.a2_tot || 0,
        b1_ok: r.b1_ok || 0,
        b1_tot: r.b1_tot || 0,
        updated_at: r.updated_at
      };
    }

    // 2. Merge bidirectionally
    db = mergeDBs(db, remoteDb);
    sessions = mergeSessions(sessions, remoteSessions);

    // 3. Push any local words that are newer or missing remotely
    const wordsToPush = [];
    for (const [wid, st] of Object.entries(db)) {
      const rem = remoteDb[wid];
      if (!rem || st.seen > rem.seen || (st.seen === rem.seen && st.lastSeen > rem.lastSeen)) {
        wordsToPush.push(wordRowFromLocal(wid, st));
      }
    }
    if (wordsToPush.length > 0) {
      for (let i = 0; i < wordsToPush.length; i += 200) {
        const chunk = wordsToPush.slice(i, i + 200);
        const { error } = await sbClient.from('word_progress').upsert(chunk, { onConflict: 'user_id,word_id' });
        if (error) throw error;
      }
    }
    dirtyWords.clear();

    // 4. Push any local sessions that are newer or missing remotely
    const sessionsToPush = [];
    for (const [sid, s] of Object.entries(sessions)) {
      if ((s.seconds || 0) === 0 && (s.total || 0) === 0) continue;
      const rem = remoteSessions[sid];
      if (!rem || (s.seconds || 0) > (rem.seconds || 0) || (s.total || 0) > (rem.total || 0)) {
        sessionsToPush.push(sessionRowFromLocal(s));
      }
    }
    if (sessionsToPush.length > 0) {
      for (let i = 0; i < sessionsToPush.length; i += 100) {
        const chunk = sessionsToPush.slice(i, i + 100);
        const { error } = await sbClient.from('study_sessions').upsert(chunk, { onConflict: 'session_id' });
        if (error) throw error;
      }
    }
    sessionDirty = false;

    persistLocal();
    updateProgressiveButtonLabel();
    updateScoreboard();
    renderTemporalStats();
    renderSessionsHistory();
    renderDBTable();
    // If current word is outside this user's progressive track (e.g. just logged in as Laura or Diego), reload card
    if (state.level === 'ALL' && state.currentWord) {
      const unlocked = getUnlockedProgressiveLevels();
      if (!unlocked.includes(state.currentWord.level)) {
        loadNextCard();
      }
    }

    setSyncUI('connected', 'syncActive', { email: escapeHtml(getUserDisplayTag()), time: new Date().toLocaleTimeString() });
    if (viewingUser) {
      await loadViewedUserStats(viewingUser);
    }
  } catch (err) {
    setSyncUI('error', 'syncErrorNet', { msg: escapeHtml(err.message || 'network') });
  } finally {
    isSyncing = false;
  }
}

async function pushIncrementalCloud() {
  if (!sbClient || !sbUser || isSyncing) return;
  if (dirtyWords.size === 0 && !sessionDirty) return;

  try {
    if (dirtyWords.size > 0) {
      const ids = Array.from(dirtyWords);
      const rows = ids.filter(id => db[id]).map(id => wordRowFromLocal(id, db[id]));
      if (rows.length > 0) {
        const { error } = await sbClient.from('word_progress').upsert(rows, { onConflict: 'user_id,word_id' });
        if (error) throw error;
      }
      ids.forEach(id => dirtyWords.delete(id));
    }

    if (sessionDirty && (currentSession.seconds > 0 || currentSession.total > 0)) {
      const row = sessionRowFromLocal(currentSession);
      const { error } = await sbClient.from('study_sessions').upsert(row, { onConflict: 'session_id' });
      if (error) throw error;
      sessionDirty = false;
    }

    setSyncUI('connected', 'syncSaved', { email: escapeHtml(getUserDisplayTag()), time: new Date().toLocaleTimeString() });
  } catch (err) {
    setSyncUI('error', 'syncPending', {});
  }
}

function scheduleIncrementalSync() {
  if (!sbClient || !sbUser) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => { pushIncrementalCloud(); }, 600);
}

// Reliable flush when closing or hiding the tab (uses fetch keepalive so it completes even on tab close)
function flushSessionKeepalive() {
  creditErrorReviewTimeIfAny();
  persistLocal();
  if (!sbUser || !sbAccessToken) return;
  if (currentSession.seconds === 0 && currentSession.total === 0) return;

  const cfg = getCloudConfig();
  if (!cfg.url || !cfg.key) return;

  const row = sessionRowFromLocal(currentSession);
  try {
    fetch(`${cfg.url}/rest/v1/study_sessions?on_conflict=session_id`, {
      method: 'POST',
      keepalive: true,
      headers: {
        'Content-Type': 'application/json',
        'apikey': cfg.key,
        'Authorization': `Bearer ${sbAccessToken}`,
        'Prefer': 'resolution=merge-duplicates'
      },
      body: JSON.stringify(row)
    });
    sessionDirty = false;
  } catch (e) {}
}

// ===== Word Stats & Adaptive Spaced Repetition =====
function getWordStats(id) {
  if (!db[id]) {
    db[id] = { seen: 0, ok: 0, wrong: 0, streak: 0, box: 1, lastSeen: 0 };
  }
  return db[id];
}

function recordResult(word, outcome) {
  const st = getWordStats(word.id);
  st.seen += 1;
  st.lastSeen = Date.now();
  dirtyWords.add(word.id);

  // If the date rolled over past midnight during a long open tab, start a new session for the new day
  const tk = todayKey();
  if (currentSession.study_date !== tk) {
    flushSessionKeepalive();
    currentSession = createFreshSession();
  }

  const lvlStats = state.session[word.level] || (state.session[word.level] = { ok: 0, total: 0 });
  lvlStats.total += 1;

  // Compute effective time spent on this word (only while tab visible, capped at 15s max)
  const wordSeconds = consumeEffectiveCardSeconds();
  currentSession.seconds += wordSeconds;
  const lvlKey = lvlFieldKey(word.level);
  currentSession[`${lvlKey}_sec`] = (currentSession[`${lvlKey}_sec`] || 0) + wordSeconds;
  currentSession.total += 1;
  currentSession[`${lvlKey}_tot`] = (currentSession[`${lvlKey}_tot`] || 0) + 1;
  currentSession.ended_at = new Date().toISOString();
  currentSession.updated_at = currentSession.ended_at;
  sessionDirty = true;

  if (outcome === 'correct') {
    st.ok += 1;
    st.streak += 1;
    st.box = Math.min(5, st.box + 1);
    lvlStats.ok += 1;
    currentSession.ok += 1;
    currentSession[`${lvlKey}_ok`] = (currentSession[`${lvlKey}_ok`] || 0) + 1;
    state.session.streak += 1;
  } else if (outcome === 'hard') {
    st.wrong += 1;
    st.streak = 0;
    st.box = Math.max(1, st.box - 1);
    state.session.streak = 0;
    enqueueRetry(word.id, 4);
  } else {
    st.wrong += 1;
    st.streak = 0;
    st.box = 1;
    state.session.streak = 0;
    enqueueRetry(word.id, 3);
  }

  persistLocal();
  scheduleIncrementalSync();
  updateScoreboard();
  renderTemporalStats();
  renderSessionsHistory();
  renderDBTable();

  // Allow extra effective time to read the example sentence (+8s on correct, +20s on wrong)
  startFeedbackReviewTimer(word.level, outcome === 'correct' ? 'correct' : 'error');
}

function enqueueRetry(id, delay) {
  if (!state.retryQueue.some(item => item.id === id)) {
    state.retryQueue.push({ id, wait: delay });
  }
}

function getProgressiveBuckets(wordDb = db) {
  const unlocked = getUnlockedProgressiveLevels(wordDb);
  const curLvl = unlocked[unlocked.length - 1];
  const curAllIdx = ALL_LEVELS.indexOf(curLvl);
  const lower = curAllIdx > 0 ? ALL_LEVELS.slice(0, curAllIdx) : [];
  const nextLvl = (curAllIdx >= 0 && curAllIdx < ALL_LEVELS.length - 1) ? ALL_LEVELS[curAllIdx + 1] : null;
  const activeSet = [...lower, curLvl, ...(nextLvl ? [nextLvl] : [])];
  return { unlocked, curLvl, lower, nextLvl, activeSet };
}

function getPool() {
  let pool = WORDS;
  let buckets = null;
  if (state.level === 'HARD') {
    const hard = WORDS.filter(w => {
      const s = db[w.id];
      return s && (s.wrong > 0 && (s.box <= 2 || s.wrong >= s.ok));
    });
    pool = hard.length > 0 ? hard : WORDS;
  } else if (state.level === 'ALL') {
    buckets = getProgressiveBuckets();
    pool = pool.filter(w => buckets.activeSet.includes(w.level));
  } else {
    pool = pool.filter(w => w.level === state.level);
  }

  if (state.wtype !== 'ALL') {
    const typed = pool.filter(w => w.type === state.wtype);
    if (typed.length > 0) pool = typed;
  }

  const pill = document.getElementById('poolCountPill');
  if (buckets) {
    const uStr = buckets.nextLvl ? `${buckets.curLvl} (+${buckets.nextLvl})` : buckets.curLvl;
    pill.textContent = t('poolCountProg', { unlocked: uStr, n: pool.length });
    pill.title = t('poolCountProgTitle', { unlocked: buckets.activeSet.join(' · '), n: pool.length });
  } else {
    pill.textContent = t('poolCount', { n: pool.length });
    pill.title = t('poolCountTitle');
  }
  return pool;
}

function pickNextWord() {
  const pool = getPool();
  const poolIds = new Set(pool.map(w => w.id));

  state.retryQueue.forEach(item => { if (item.wait > 0) item.wait -= 1; });

  if (state.smartRepeat) {
    const readyIdx = state.retryQueue.findIndex(item => item.wait <= 0 && poolIds.has(item.id) && (!state.currentWord || item.id !== state.currentWord.id));
    if (readyIdx !== -1) {
      const [item] = state.retryQueue.splice(readyIdx, 1);
      const found = WORDS.find(w => w.id === item.id);
      if (found) return { word: found, isRetry: true };
    }
  }

  let candidates = pool.filter(w => !state.recentIds.includes(w.id));
  if (candidates.length === 0) candidates = pool;

  // Ordered progressive mode (ALL):
  // Majority (~72%) from current level, ~15% lower-level review/reinforcement, ~13% next-level preview
  if (state.level === 'ALL') {
    const { curLvl, lower, nextLvl } = getProgressiveBuckets();
    const hasLower = lower.length > 0 && candidates.some(w => lower.includes(w.level));
    const hasNext = !!nextLvl && candidates.some(w => w.level === nextLvl);

    let chosenLevels = [curLvl];
    const roll = Math.random();
    if (hasLower && hasNext) {
      if (roll < 0.15) {
        const availLower = lower.filter(l => candidates.some(w => w.level === l));
        chosenLevels = [availLower[Math.floor(Math.random() * availLower.length)]];
      } else if (roll < 0.28) {
        chosenLevels = [nextLvl];
      }
    } else if (hasNext) {
      if (roll < 0.15) chosenLevels = [nextLvl];
    } else if (hasLower) {
      if (roll < 0.20) {
        const availLower = lower.filter(l => candidates.some(w => w.level === l));
        chosenLevels = [availLower[Math.floor(Math.random() * availLower.length)]];
      }
    }

    const lvlCands = candidates.filter(w => chosenLevels.includes(w.level));
    if (lvlCands.length > 0) candidates = lvlCands;

    // Limit unseen candidates to the next 6 ordered words so the learner progresses in sequence
    const seenCands = candidates.filter(w => db[w.id] && db[w.id].seen > 0);
    const unseenOrdered = candidates.filter(w => !db[w.id] || db[w.id].seen === 0).slice(0, 6);
    if (unseenOrdered.length > 0) {
      candidates = [...seenCands, ...unseenOrdered];
    }
  }

  if (!state.smartRepeat) {
    const w = candidates[Math.floor(Math.random() * candidates.length)];
    return { word: w, isRetry: false };
  }

  let totalWeight = 0;
  const weights = candidates.map(w => {
    const s = db[w.id];
    let wt;
    if (!s || s.seen === 0) {
      wt = 5.0;
    } else {
      const failRate = s.wrong / Math.max(1, s.seen);
      const boxFactor = (6 - s.box);
      wt = (boxFactor * 1.8) + (s.wrong * 2.8) + (failRate * 6.0);
      if (s.box >= MASTERED_BOX && s.streak >= 2) wt = 0.5;
    }
    totalWeight += wt;
    return wt;
  });

  let r = Math.random() * totalWeight;
  for (let i = 0; i < candidates.length; i++) {
    r -= weights[i];
    if (r <= 0) {
      const w = candidates[i];
      const s = db[w.id];
      const isDue = !!(s && s.wrong > 0 && s.box <= 2);
      return { word: w, isRetry: isDue };
    }
  }
  return { word: candidates[candidates.length - 1], isRetry: false };
}

function normalizeAnswer(str) {
  return str
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .replace(/,\s*[¨\-a-z]+$/g, '')
    .replace(/^(der\/die|der\/das|die\/das|der|die|das|el|la|los|las|un|una)\s+/i, '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[¡!¿?.,;:]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function checkTypedAnswer(input, expectedRaw) {
  const userNorm = normalizeAnswer(input);
  if (!userNorm) return false;
  const alts = expectedRaw.split(/[\/,]/).map(s => normalizeAnswer(s)).filter(Boolean);
  alts.push(normalizeAnswer(expectedRaw));
  const expandDe = s => s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
  const userExp = expandDe(userNorm);
  return alts.some(a => a === userNorm || expandDe(a) === userExp);
}

function speakGerman(text, queue = false) {
  if (!('speechSynthesis' in window) || !text) return;
  const clean = text.replace(/\([^)]*\)/g, '').replace(/,\s*[¨\-a-z]+/g, '').trim();
  if (!clean) return;
  if (!queue) window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = 'de-DE';
  u.rate = 0.92;
  if (queue) {
    try { window.speechSynthesis.speak(u); } catch (e) {}
  } else {
    setTimeout(() => {
      try { window.speechSynthesis.speak(u); } catch (e) {}
    }, 60);
  }
}

function formatGrade(ok, total) {
  if (total === 0) return { label: '—', cls: '' };
  const pct = (ok / total) * 100;
  const es10 = (pct / 10).toFixed(1);
  let deNote;
  if (pct >= 90) deNote = '1 (Sehr gut)';
  else if (pct >= 80) deNote = '2 (Gut)';
  else if (pct >= 67) deNote = '3 (Befried.)';
  else if (pct >= 50) deNote = '4 (Ausreich.)';
  else deNote = '5 (Mangelh.)';

  const cls = pct >= 75 ? 'good' : (pct >= 50 ? 'mid' : 'low');
  return { label: `${es10}/10 · ${deNote}`, cls };
}

function updateScoreboard() {
  const curDb = activeDb();
  let gOk = 0, gTot = 0;
  ALL_LEVELS.forEach(lvl => {
    const dom = lvlDomKey(lvl);
    const s = viewingUser ? { ok: 0, total: 0 } : (state.session[lvl] || { ok: 0, total: 0 });
    gOk += s.ok;
    gTot += s.total;

    const lvlWords = WORDS.filter(w => w.level === lvl && (state.wtype === 'ALL' || w.type === state.wtype));
    const seenCount = lvlWords.filter(w => curDb[w.id] && curDb[w.id].seen > 0).length;
    const mastered = lvlWords.filter(w => curDb[w.id] && curDb[w.id].box >= MASTERED_BOX).length;
    const pct = s.total > 0 ? Math.round((s.ok / s.total) * 100) : null;
    const g = formatGrade(s.ok, s.total);

    const box = document.querySelector(`.score-box[data-box="${lvl}"]`);
    if (box) {
      box.title = t('scoreBoxTitle', { box: MASTERED_BOX });
      const titleEl = box.querySelector('.score-title');
      if (titleEl) titleEl.textContent = t('scoreLevel', { lvl });
    }

    document.getElementById(`pct-${dom}`).textContent = pct !== null ? `${pct}%` : '—';
    document.getElementById(`sub-${dom}`).textContent = t('scoreSub', {
      ok: s.ok,
      tot: s.total,
      seen: seenCount,
      mastered,
      total: lvlWords.length
    });
    const gEl = document.getElementById(`grade-${dom}`);
    gEl.textContent = g.label;
    gEl.className = `score-grade ${g.cls}`;

    const bar = document.getElementById(`bar-${dom}`);
    const pctMaster = lvlWords.length ? Math.round((mastered / lvlWords.length) * 100) : 0;
    bar.style.width = pct !== null ? `${pct}%` : `${pctMaster}%`;
    bar.className = `bar-fill ${pct !== null ? (pct >= 75 ? 'good' : pct >= 50 ? 'warn' : 'low') : ''}`;

    if (box) {
      const unlocked = state.level === 'ALL' ? getUnlockedProgressiveLevels(curDb) : null;
      const isSelected = state.level === lvl || (unlocked && unlocked.includes(lvl));
      box.classList.toggle('selected-level', isSelected);
    }
  });

  const gPct = gTot > 0 ? Math.round((gOk / gTot) * 100) : 0;
  const gg = formatGrade(gOk, gTot);
  const gBox = document.querySelector('.score-box[data-box="GLOBAL"]');
  if (gBox) {
    gBox.title = t('scoreGlobalTitle');
    const gTitleEl = gBox.querySelector('.score-title');
    if (gTitleEl) gTitleEl.textContent = t('scoreGlobal');
  }
  document.getElementById('pct-GLOBAL').textContent = `${gPct}%`;
  document.getElementById('sub-GLOBAL').textContent = t('scoreGlobalSub', { ok: gOk, tot: gTot, streak: state.session.streak });
  const ggEl = document.getElementById('grade-GLOBAL');
  ggEl.textContent = gg.label;
  ggEl.className = `score-grade ${gg.cls}`;
  const gBar = document.getElementById('bar-GLOBAL');
  gBar.style.width = `${gPct}%`;
  gBar.className = `bar-fill ${gTot > 0 ? (gPct >= 75 ? 'good' : gPct >= 50 ? 'warn' : 'low') : ''}`;

  const banner = document.getElementById('estimateBanner');
  if (state.level === 'ALL' && gTot >= 6) {
    const pA1 = state.session.A1.total ? (state.session.A1.ok / state.session.A1.total) * 100 : null;
    const pA2 = state.session.A2.total ? (state.session.A2.ok / state.session.A2.total) * 100 : null;
    const pB1 = state.session.B1.total ? (state.session.B1.ok / state.session.B1.total) * 100 : null;
    let est = t('estA1Prog');
    if (pB1 !== null && pB1 >= 75 && (pA2 === null || pA2 >= 75)) est = t('estB1Done');
    else if (pA2 !== null && pA2 >= 75 && (pA1 === null || pA1 >= 75)) est = t('estA2Done');
    else if (pA1 !== null && pA1 >= 75) est = t('estA1Done');

    document.getElementById('estimateText').innerHTML = `<strong>${escapeHtml(t('estPrefix'))}</strong> ${escapeHtml(est)}`;
    document.getElementById('estimateNote').textContent = t('estNote', { n: gTot });
    banner.classList.add('visible');
  } else {
    banner.classList.remove('visible');
  }
}

function loadNextCard() {
  creditErrorReviewTimeIfAny();
  if (state.mode === 'verbs' && typeof VERBS_TENSES !== 'undefined' && VERBS_TENSES.length > 0) {
    loadNextVerbCard();
    return;
  }
  state.currentVerbTask = null;
  const { word, isRetry } = pickNextWord();
  state.currentWord = word;
  state.answered = false;
  resetCardTimer();
  state.recentIds.push(word.id);
  if (state.recentIds.length > 10) state.recentIds.shift();

  state.currentDir = state.dir === 'mix'
    ? (Math.random() < 0.5 ? 'de-es' : 'es-de')
    : state.dir;

  const st = getWordStats(word.id);

  const lvlBadge = document.getElementById('cardLevelBadge');
  lvlBadge.textContent = word.level;
  lvlBadge.className = `badge badge-${lvlDomKey(word.level)}`;

  const typeEl = document.getElementById('cardTypeBadge');
  typeEl.textContent = localizeWordType(word.type);
  const boxEl = document.getElementById('cardBoxBadge');
  boxEl.textContent = t('boxBadge', { box: st.box });
  boxEl.title = t('boxBadgeTitle');
  const dueEl = document.getElementById('cardDueBadge');
  dueEl.style.display = isRetry ? 'inline-block' : 'none';
  dueEl.textContent = t('dueBadge');
  dueEl.title = t('dueBadgeTitle');
  document.getElementById('cardHistoryMeta').textContent = st.seen === 0
    ? t('cardNew')
    : t('cardHistory', { seen: st.seen, ok: st.ok, wrong: st.wrong });

  const isDeToEs = state.currentDir === 'de-es';
  document.getElementById('promptDir').textContent = isDeToEs ? t('dirLabelDeEs') : t('dirLabelEsDe');
  document.getElementById('promptWord').textContent = isDeToEs ? word.de : word.es;
  const ipaEl = document.getElementById('promptIpa');
  if (ipaEl) {
    const ipaText = (isDeToEs && typeof getGermanIPA === 'function') ? getGermanIPA(word.de) : '';
    ipaEl.textContent = ipaText;
    ipaEl.style.display = ipaText ? 'block' : 'none';
    ipaEl.title = ipaText ? t('ipaTitle') : '';
  }
  document.getElementById('speakBtn').style.display = isDeToEs ? 'inline-block' : 'none';

  const hintBtn = document.getElementById('hintBtn');
  const hintBox = document.getElementById('hintBox');
  const exampleText = getWordExample(word);
  if (exampleText) {
    hintBtn.style.display = 'inline-block';
    hintBox.textContent = exampleText;
  } else {
    hintBtn.style.display = 'none';
    hintBox.textContent = '';
  }
  hintBox.classList.remove('visible');

  const fb = document.getElementById('feedbackBox');
  fb.className = 'feedback';

  document.getElementById('mcArea').style.display = state.mode === 'mc' ? 'grid' : 'none';
  document.getElementById('typeArea').style.display = state.mode === 'type' ? 'flex' : 'none';
  document.getElementById('flashArea').style.display = state.mode === 'flash' ? 'flex' : 'none';

  if (state.mode === 'mc') renderMultipleChoice(word, isDeToEs);
  else if (state.mode === 'type') renderTypingMode(isDeToEs);
  else renderFlashcardMode();

  // Auto-pronounce German word on load when German is the prompt (DE -> ES)
  if (isDeToEs) {
    speakGerman(word.de);
  }
}

function renderMultipleChoice(word, isDeToEs) {
  const area = document.getElementById('mcArea');
  area.innerHTML = '';

  let distPool = WORDS.filter(w => w.id !== word.id && w.level === word.level && w.type === word.type && w.es.toLowerCase() !== word.es.toLowerCase());
  if (distPool.length < 3) distPool = WORDS.filter(w => w.id !== word.id && w.type === word.type && w.es.toLowerCase() !== word.es.toLowerCase());
  if (distPool.length < 3) distPool = WORDS.filter(w => w.id !== word.id && w.es.toLowerCase() !== word.es.toLowerCase());
  distPool = distPool.sort(() => Math.random() - 0.5).slice(0, 3);

  const choices = [word, ...distPool].sort(() => Math.random() - 0.5);

  choices.forEach((choice, idx) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.dataset.id = choice.id;
    const text = isDeToEs ? choice.es : choice.de;
    btn.innerHTML = `<span class="opt-key">${idx + 1}</span><span>${escapeHtml(text)}</span>`;
    btn.addEventListener('click', () => handleMCAnswer(btn, choice.id === word.id, choice));
    area.appendChild(btn);
  });
}

function handleMCAnswer(clickedBtn, isCorrect, chosenWord) {
  if (state.answered) return;
  state.answered = true;

  const buttons = document.querySelectorAll('#mcArea .option-btn');
  buttons.forEach(b => {
    b.disabled = true;
    if (b.dataset.id === state.currentWord.id) b.classList.add('correct');
  });
  if (!isCorrect) clickedBtn.classList.add('wrong');

  recordResult(state.currentWord, isCorrect ? 'correct' : 'wrong');
  showFeedback(isCorrect ? 'ok' : 'ko', isCorrect, true, { chosenWord });
}

function renderTypingMode(isDeToEs) {
  const inp = document.getElementById('typeInput');
  inp.value = '';
  inp.disabled = false;
  inp.placeholder = isDeToEs ? t('typePlaceholderDeEs') : t('typePlaceholderEsDe');
  document.getElementById('checkTypeBtn').disabled = false;
  document.getElementById('umlautBar').style.display = isDeToEs ? 'none' : 'flex';
  setTimeout(() => inp.focus(), 20);
}

function handleTypeSubmit() {
  if (state.answered) {
    loadNextCard();
    return;
  }
  if (state.mode === 'verbs' && state.currentVerbTask) {
    handleVerbTypeSubmit();
    return;
  }
  const inp = document.getElementById('typeInput');
  const expected = state.currentDir === 'de-es' ? state.currentWord.es : state.currentWord.de;
  const isCorrect = checkTypedAnswer(inp.value, expected);

  state.answered = true;
  inp.disabled = true;
  document.getElementById('checkTypeBtn').disabled = true;

  recordResult(state.currentWord, isCorrect ? 'correct' : 'wrong');
  showFeedback(isCorrect ? 'ok' : 'ko', isCorrect, true, { typedValue: inp.value.trim() });
}

function renderFlashcardMode() {
  document.getElementById('revealBtn').style.display = 'inline-block';
  document.getElementById('flashGradeBtns').style.display = 'none';
}

function revealFlashcard() {
  if (state.answered) return;
  document.getElementById('revealBtn').style.display = 'none';
  document.getElementById('flashGradeBtns').style.display = 'flex';
  document.getElementById('speakBtn').style.display = 'inline-block';
  showFeedback('info', null, false);
}

function handleFlashGrade(outcome) {
  if (state.answered) return;
  state.answered = true;
  recordResult(state.currentWord, outcome);
  loadNextCard();
}

function buildErrorExplanation(w, extra = {}) {
  const parts = [];
  const isDeToEs = state.currentDir === 'de-es';

  if (extra.chosenWord && extra.chosenWord.id !== w.id) {
    const cw = extra.chosenWord;
    parts.push(t(isDeToEs ? 'errChoseDeEs' : 'errChoseEsDe', {
      rightDe: escapeHtml(w.de),
      rightEs: escapeHtml(w.es),
      wrongDe: escapeHtml(cw.de),
      wrongEs: escapeHtml(cw.es)
    }));
  } else if (typeof extra.typedValue === 'string') {
    if (!extra.typedValue) {
      parts.push(t('errBlank', { expected: escapeHtml(isDeToEs ? w.es : w.de) }));
    } else {
      const expected = isDeToEs ? w.es : w.de;
      let tip = '';
      if (!isDeToEs) {
        const expArt = (w.de.match(/^(der|die|das)\s+/i) || [])[1];
        const usrArt = (extra.typedValue.match(/^(der|die|das)\s+/i) || [])[1];
        if (expArt && usrArt && expArt.toLowerCase() !== usrArt.toLowerCase()) {
          tip = t('tipArticle', { exp: escapeHtml(expArt), usr: escapeHtml(usrArt) });
        } else if (/[äöüß]/i.test(w.de) && !/[äöüß]/i.test(extra.typedValue)) {
          tip = t('tipUmlaut');
        }
      }
      parts.push(t('errTyped', { typed: escapeHtml(extra.typedValue), expected: escapeHtml(expected), tip }));
    }
  }

  const chips = [];
  if (w.type === 'Nomen') {
    if (/^der\s+/i.test(w.de)) chips.push(t('chipMasc'));
    else if (/^die\s+.*\(Pl\.?\)/i.test(w.de)) chips.push(t('chipPluralOnly'));
    else if (/^die\s+/i.test(w.de)) chips.push(t('chipFem'));
    else if (/^das\s+/i.test(w.de)) chips.push(t('chipNeut'));
    else chips.push(t('chipNoun'));
    const plMatch = w.de.match(/,\s*([¨\-a-z]+)$/);
    if (plMatch) chips.push(t('chipPlural', { pl: plMatch[1] }));
  } else if (w.type === 'Verb') {
    const cleanV = w.de.toLowerCase();
    const isRefl = cleanV.includes('sich');
    const isSep = /^(ab|an|auf|aus|ein|fest|her|hin|los|mit|nach|vor|weg|zu|zurück)[a-zäöüß]{3,}/.test(cleanV.replace(/^sich\s+/, ''));
    if (isRefl) chips.push(t('chipRefl'));
    if (isSep) chips.push(t('chipSep'));
    if (!isRefl && !isSep) chips.push(t('chipVerb'));
  } else {
    chips.push(localizeWordType(w.type));
  }
  chips.push(`Goethe ${w.level}`);

  const chipHtml = chips.map(c => `<span class="grammar-chip">${escapeHtml(c)}</span>`).join('');
  parts.push(`${chipHtml} ${t('errBoxDrop')}`);

  return parts.join('<br/>');
}

function getWordExample(w) {
  if (!w) return '';
  return (w.ex && w.ex.trim()) ? w.ex.trim() : '';
}

function showFeedback(type, isCorrect, showNext = true, extra = {}) {
  const w = state.currentWord;
  const fb = document.getElementById('feedbackBox');
  fb.className = `feedback visible ${type}`;

  const prefix = isCorrect === true ? t('fbCorrectPrefix') : (isCorrect === false ? t('fbWrongPrefix') : '');
  const ipaStr = typeof getGermanIPA === 'function' ? getGermanIPA(w.de) : '';
  const ipaSpan = ipaStr ? `<span class="fb-ipa" title="${escapeHtml(t('ipaTitle'))}">${escapeHtml(ipaStr)}</span>` : '';
  document.getElementById('fbAnswer').innerHTML = `${escapeHtml(prefix)}${escapeHtml(w.de)}${ipaSpan}  =  ${escapeHtml(w.es)}`;

  const explainEl = document.getElementById('fbExplain');
  if (isCorrect === false) {
    explainEl.innerHTML = buildErrorExplanation(w, extra);
    explainEl.style.display = 'block';
  } else {
    explainEl.innerHTML = '';
    explainEl.style.display = 'none';
  }

  const exEl = document.getElementById('fbExample');
  const exText = getWordExample(w);
  if (exText) {
    const labelPrefix = uiLang === 'es' ? 'Ejemplo:' : 'Beispiel:';
    const gramLabel = uiLang === 'es' ? 'Gramática:' : 'Grammatik:';
    const meta = (typeof EXAMPLES_META !== 'undefined' && EXAMPLES_META[w.id]) ? EXAMPLES_META[w.id] : null;
    const esHtml = (meta && meta.es)
      ? `<div class="fb-example-es">↳ ${escapeHtml(meta.es)}</div>`
      : '';
    const gramHtml = (meta && meta.g)
      ? `<div class="fb-example-gram"><strong>📘 ${gramLabel}</strong> ${escapeHtml(meta.g)}</div>`
      : '';
    const relParts = [];
    if (meta && Array.isArray(meta.syn) && meta.syn.length > 0) {
      const synLbl = uiLang === 'es' ? 'Sinónimos:' : 'Synonyme:';
      relParts.push(`<span class="fb-rel-syn"><strong>≈ ${synLbl}</strong> ${escapeHtml(meta.syn.join(', '))}</span>`);
    }
    if (meta && Array.isArray(meta.ant) && meta.ant.length > 0) {
      const antLbl = uiLang === 'es' ? 'Antónimo:' : 'Gegenteil:';
      relParts.push(`<span class="fb-rel-ant"><strong>≠ ${antLbl}</strong> ${escapeHtml(meta.ant.join(', '))}</span>`);
    }
    const relHtml = relParts.length > 0
      ? `<div class="fb-example-rel">${relParts.join('')}</div>`
      : '';
    exEl.innerHTML = `<div class="fb-example-row"><span class="fb-example-text"><strong>💬 ${labelPrefix}</strong> ${escapeHtml(exText)}</span><button type="button" class="btn-mini" id="speakExBtn" style="flex-shrink:0;" title="${escapeHtml(t('btnSpeakExampleTitle'))}">🔊</button></div>${esHtml}${gramHtml}${relHtml}`;
    exEl.style.display = 'flex';
    const exBtn = document.getElementById('speakExBtn');
    if (exBtn) exBtn.addEventListener('click', () => speakGerman(exText));
  } else {
    exEl.textContent = '';
    exEl.style.display = 'none';
  }
  document.getElementById('nextBtn').style.display = showNext ? 'inline-block' : 'none';
  document.getElementById('speakBtn').style.display = 'inline-block';

  // Auto-play German example sentence audio (in ES -> DE, speak the German word first, then queue the example)
  if (state.currentDir === 'es-de') {
    speakGerman(w.de, false);
    if (exText) setTimeout(() => speakGerman(exText, true), 120);
  } else if (exText) {
    speakGerman(exText, false);
  }
}

function renderDBTable() {
  const curDb = activeDb();
  const tbody = document.getElementById('dbTableBody');
  const q = document.getElementById('dbSearch').value.trim().toLowerCase();

  let list = WORDS.map(w => ({ ...w, st: curDb[w.id] || { seen: 0, ok: 0, wrong: 0, streak: 0, box: 1 } }));

  if (state.wtype !== 'ALL') {
    list = list.filter(x => x.type === state.wtype);
  }

  if (state.dbFilter === 'weak') {
    list = list.filter(x => x.st.wrong > 0).sort((a, b) => (b.st.wrong - a.st.wrong) || (a.st.box - b.st.box));
  } else if (state.dbFilter === 'mastered') {
    list = list.filter(x => x.st.box >= MASTERED_BOX).sort((a, b) => b.st.ok - a.st.ok);
  } else if (ALL_LEVELS.includes(state.dbFilter)) {
    list = list.filter(x => x.level === state.dbFilter);
  }

  if (q) {
    list = list.filter(x => x.de.toLowerCase().includes(q) || x.es.toLowerCase().includes(q));
  }

  const limit = q ? 150 : 80;
  const shown = list.slice(0, limit);

  if (shown.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="muted" style="text-align:center; padding:14px;">
      ${escapeHtml(state.dbFilter === 'weak' ? t('dbEmptyWeak') : t('dbEmptyFilter'))}
    </td></tr>`;
  } else {
    tbody.innerHTML = shown.map(w => {
      const s = w.st;
      let statusHtml = `<span class="muted">${escapeHtml(t('statusUnseen'))}</span>`;
      if (s.seen > 0) {
        if (s.box >= MASTERED_BOX) statusHtml = `<span class="ok-text">${escapeHtml(t('statusMastered'))}</span>`;
        else if (s.wrong > 0 && s.box <= 2) statusHtml = `<span class="highlight">${escapeHtml(t('statusWeak'))}</span>`;
        else statusHtml = escapeHtml(t('statusProgress'));
      }
      const ipaDb = typeof getGermanIPA === 'function' ? getGermanIPA(w.de) : '';
      return `<tr>
        <td><span class="badge badge-${lvlDomKey(w.level)}">${w.level}</span></td>
        <td class="muted">${escapeHtml(localizeWordType(w.type))}</td>
        <td><strong>${escapeHtml(w.de)}</strong>${ipaDb ? `<span class="db-ipa">${escapeHtml(ipaDb)}</span>` : ''}</td>
        <td>${escapeHtml(w.es)}</td>
        <td><span class="ok-text">${s.ok}✓</span> / <span class="${s.wrong > 0 ? 'highlight' : 'muted'}">${s.wrong}✗</span></td>
        <td>${s.box}/5</td>
        <td>${statusHtml}</td>
      </tr>`;
    }).join('');
  }

  const totalSeen = Object.values(curDb).filter(x => x.seen > 0).length;
  const totalMastered = Object.values(curDb).filter(x => x.box >= MASTERED_BOX).length;
  const totalWeak = Object.values(curDb).filter(x => x.wrong > 0 && x.box <= 2).length;
  document.getElementById('dbTableFooter').textContent = t('dbFooter', {
    shown: shown.length,
    filtered: list.length,
    total: WORDS.length,
    seen: totalSeen,
    mastered: totalMastered,
    weak: totalWeak
  });
}

// ===== Verb Conjugation & Tenses Engine =====
const TENSE_LABELS = {
  pr: 'Präsens',
  pf: 'Perfekt',
  pt: 'Präteritum',
  k2: 'Konjunktiv II',
  imp: 'Imperativ'
};

function getVerbPool() {
  let pool = typeof VERBS_TENSES !== 'undefined' ? VERBS_TENSES : [];
  if (state.level === 'HARD') {
    const hard = pool.filter(v => db[v.id] && db[v.id].wrong > 0 && db[v.id].box <= 2);
    if (hard.length > 0) pool = hard;
  } else if (state.level === 'ALL') {
    const buckets = getProgressiveBuckets();
    const filtered = pool.filter(v => buckets.activeSet.includes(v.level));
    if (filtered.length > 0) pool = filtered;
  } else {
    const filtered = pool.filter(v => v.level === state.level);
    if (filtered.length > 0) pool = filtered;
  }

  if (state.verbTense !== 'ALL') {
    const key = `s_${state.verbTense}`;
    const hasTense = pool.filter(v => v[key] && v[key].q && v[key].a);
    if (hasTense.length > 0) pool = hasTense;
  }

  const pill = document.getElementById('poolCountPill');
  if (pill) {
    pill.textContent = t('verbPoolCount', { n: pool.length });
    pill.title = t('poolCountTitle');
  }
  return pool;
}

function buildVerbFullSentence(task) {
  if (task.item.full) return task.item.full;
  const parts = String(task.item.a).split(/\s*\.\.\.\s*/);
  let idx = 0;
  return String(task.item.q).replace(/___/g, () => parts[idx++] || parts[0] || '');
}

function buildVerbDistractors(v, tense, item) {
  const correct = item.a.trim();
  const cands = new Set();
  const add = s => {
    if (!s) return;
    const cl = String(s).trim();
    if (cl && cl.toLowerCase() !== correct.toLowerCase()) cands.add(cl);
  };

  const prVals = Object.values(v.pr || {});
  const ptVals = Object.values(v.pt || {});
  const stem = v.inf.replace(/^sich\s+/, '').replace(/en$|n$/, '');

  if (tense === 'pr') {
    prVals.forEach(add);
    if (item.p === 'du') add(stem + 'st');
    if (item.p === 'er') add(stem + 't');
    ptVals.forEach(add);
    add(v.pp);
  } else if (tense === 'pf') {
    // Classic trap: swap haben <-> sein auxiliary!
    const parts = correct.split(/\s*\.\.\.\s*/);
    const auxForm = parts[0] || '';
    const ppForm = parts[1] || v.pp;
    const altAuxMap = {
      'habe': 'bin', 'hast': 'bist', 'hat': 'ist', 'haben': 'sind', 'habt': 'seid',
      'bin': 'habe', 'bist': 'hast', 'ist': 'hat', 'sind': 'haben', 'seid': 'habt'
    };
    const swapAux = altAuxMap[auxForm.toLowerCase()];
    if (swapAux) add(`${swapAux} ... ${ppForm}`);
    // Trap: regularized Partizip II (ge + stem + t)
    add(`${auxForm} ... ge${stem}t`);
    // Trap: infinitive instead of Partizip II
    add(`${auxForm} ... ${v.inf.replace(/^sich\s+/, '')}`);
    // Trap: Präteritum instead of Partizip II
    if (v.pt && v.pt.ich) add(`${auxForm} ... ${v.pt.ich}`);
  } else if (tense === 'pt') {
    add(stem + 'te');
    add(stem + 'ten');
    ptVals.forEach(add);
    prVals.forEach(add);
    add(v.pp);
  } else if (tense === 'k2') {
    const isWuerde = correct.includes('...');
    if (isWuerde) {
      const infClean = v.inf.replace(/^sich\s+/, '');
      add(`werde ... ${infClean}`);
      add(`habe ... ${v.pp}`);
      add(`war ... ${infClean}`);
      if (v.pt && v.pt.ich) add(v.pt.ich);
    } else {
      ptVals.forEach(add);
      prVals.forEach(add);
      add(`würde ${v.inf.replace(/^sich\s+/, '')}`);
    }
  } else if (tense === 'imp') {
    const cleanImp = s => String(s || '').replace(/!+$/, '').trim();
    Object.values(v.imp || {}).forEach(x => add(cleanImp(x)));
    prVals.forEach(x => add(x.charAt(0).toUpperCase() + x.slice(1)));
    add(v.inf.charAt(0).toUpperCase() + v.inf.slice(1));
  }

  // Fallback from other verbs in same tense if still < 3 distractors
  const out = Array.from(cands).sort(() => Math.random() - 0.5).slice(0, 3);
  if (out.length < 3 && typeof VERBS_TENSES !== 'undefined') {
    const others = VERBS_TENSES
      .filter(o => o.id !== v.id && o[`s_${tense}`] && o[`s_${tense}`].a)
      .sort(() => Math.random() - 0.5);
    for (const o of others) {
      if (out.length >= 3) break;
      const cand = o[`s_${tense}`].a.trim();
      if (cand.toLowerCase() !== correct.toLowerCase() && !out.includes(cand)) out.push(cand);
    }
  }
  return out;
}

function pickNextVerbTask() {
  const pool = getVerbPool();
  let candidates = pool.filter(v => !state.recentIds.includes(v.id));
  if (candidates.length === 0) candidates = pool;

  // Weighted selection (Leitner)
  let totalW = 0;
  const weights = candidates.map(v => {
    const s = db[v.id];
    let wt = (!s || s.seen === 0) ? 5.0 : ((6 - s.box) * 1.8 + s.wrong * 2.8 + (s.wrong / Math.max(1, s.seen)) * 6.0);
    if (s && s.box >= MASTERED_BOX && s.streak >= 2) wt = 0.6;
    totalW += wt;
    return wt;
  });
  let r = Math.random() * totalW;
  let chosen = candidates[candidates.length - 1];
  for (let i = 0; i < candidates.length; i++) {
    r -= weights[i];
    if (r <= 0) { chosen = candidates[i]; break; }
  }

  let tense = state.verbTense;
  if (tense === 'ALL') {
    const allowed = (chosen.level === 'A0')
      ? ['pr', 'pf', 'imp']
      : (chosen.level === 'A0+' || chosen.level === 'A1')
        ? ['pr', 'pf', 'pt', 'imp']
        : ['pr', 'pf', 'pt', 'k2', 'imp'];
    const avail = allowed.filter(tk => chosen[`s_${tk}`] && chosen[`s_${tk}`].q && chosen[`s_${tk}`].a);
    tense = avail[Math.floor(Math.random() * avail.length)] || 'pr';
  }
  const item = chosen[`s_${tense}`] || chosen.s_pr;
  const isDue = !!(db[chosen.id] && db[chosen.id].wrong > 0 && db[chosen.id].box <= 2);
  return { verb: chosen, tense, item, isRetry: isDue };
}

function loadNextVerbCard() {
  const task = pickNextVerbTask();
  state.currentVerbTask = task;
  state.currentWord = { id: task.verb.id, level: task.verb.level, type: 'Verb', de: task.verb.inf, es: task.verb.es };
  state.answered = false;
  resetCardTimer();
  state.recentIds.push(task.verb.id);
  if (state.recentIds.length > 10) state.recentIds.shift();

  const v = task.verb;
  const st = getWordStats(v.id);

  const lvlBadge = document.getElementById('cardLevelBadge');
  lvlBadge.textContent = v.level;
  lvlBadge.className = `badge badge-${lvlDomKey(v.level)}`;

  document.getElementById('cardTypeBadge').textContent = TENSE_LABELS[task.tense] || 'Verb';
  const boxEl = document.getElementById('cardBoxBadge');
  boxEl.textContent = t('boxBadge', { box: st.box });
  boxEl.title = t('boxBadgeTitle');
  const dueEl = document.getElementById('cardDueBadge');
  dueEl.style.display = task.isRetry ? 'inline-block' : 'none';
  dueEl.textContent = t('dueBadge');
  document.getElementById('cardHistoryMeta').textContent = st.seen === 0
    ? t('cardNew')
    : t('cardHistory', { seen: st.seen, ok: st.ok, wrong: st.wrong });

  const personTag = task.item.p ? ` · ${task.item.p}` : '';
  document.getElementById('promptDir').textContent = `${TENSE_LABELS[task.tense]}${personTag} · ${v.inf} (${v.es})`;

  const qHtml = escapeHtml(task.item.q).replace(/___/g, '<span class="verb-blank">___</span>');
  document.getElementById('promptWord').innerHTML = qHtml;

  const ipaEl = document.getElementById('promptIpa');
  if (ipaEl) {
    const ipaText = typeof getGermanIPA === 'function' ? getGermanIPA(v.inf) : '';
    ipaEl.textContent = ipaText;
    ipaEl.style.display = ipaText ? 'block' : 'none';
    ipaEl.title = ipaText ? t('ipaTitle') : '';
  }

  document.getElementById('speakBtn').style.display = 'inline-block';
  const hintBtn = document.getElementById('hintBtn');
  const hintBox = document.getElementById('hintBox');
  hintBtn.style.display = 'inline-block';
  hintBox.textContent = `${v.inf} (${v.es}) — ${task.item.es}`;
  hintBox.classList.remove('visible');

  document.getElementById('feedbackBox').className = 'feedback';
  document.getElementById('flashArea').style.display = 'none';

  if (state.verbInput === 'mc') {
    document.getElementById('mcArea').style.display = 'grid';
    document.getElementById('typeArea').style.display = 'none';
    renderVerbMultipleChoice(task);
  } else {
    document.getElementById('mcArea').style.display = 'none';
    document.getElementById('typeArea').style.display = 'flex';
    const inp = document.getElementById('typeInput');
    inp.value = '';
    inp.disabled = false;
    inp.placeholder = t('verbTypePlaceholder');
    document.getElementById('checkTypeBtn').disabled = false;
    document.getElementById('umlautBar').style.display = 'flex';
    setTimeout(() => inp.focus(), 20);
  }
}

function renderVerbMultipleChoice(task) {
  const area = document.getElementById('mcArea');
  area.innerHTML = '';
  const correct = task.item.a.trim();
  const distractors = buildVerbDistractors(task.verb, task.tense, task.item);
  const choices = [correct, ...distractors].sort(() => Math.random() - 0.5);

  choices.forEach((choice, idx) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.dataset.val = choice;
    btn.innerHTML = `<span class="opt-key">${idx + 1}</span><span>${escapeHtml(choice)}</span>`;
    btn.addEventListener('click', () => handleVerbMCAnswer(btn, choice === correct, choice));
    area.appendChild(btn);
  });
}

function handleVerbMCAnswer(clickedBtn, isCorrect, chosenVal) {
  if (state.answered) return;
  state.answered = true;
  const correct = state.currentVerbTask.item.a.trim();
  document.querySelectorAll('#mcArea .option-btn').forEach(b => {
    b.disabled = true;
    if (b.dataset.val === correct) b.classList.add('correct');
  });
  if (!isCorrect) clickedBtn.classList.add('wrong');

  recordResult(state.currentWord, isCorrect ? 'correct' : 'wrong');
  showVerbFeedback(isCorrect, { chosenVal });
}

function normalizeVerbAnswer(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/\.\.\./g, ' ')
    .replace(/[,;!?.]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function handleVerbTypeSubmit() {
  const inp = document.getElementById('typeInput');
  const raw = inp.value.trim();
  const expected = state.currentVerbTask.item.a.trim();
  const expandDe = s => s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
  const uNorm = normalizeVerbAnswer(raw);
  const eNorm = normalizeVerbAnswer(expected);
  const isCorrect = !!uNorm && (uNorm === eNorm || expandDe(uNorm) === expandDe(eNorm));

  state.answered = true;
  inp.disabled = true;
  document.getElementById('checkTypeBtn').disabled = true;

  recordResult(state.currentWord, isCorrect ? 'correct' : 'wrong');
  showVerbFeedback(isCorrect, { typedValue: raw });
}

function showVerbFeedback(isCorrect, extra = {}) {
  const task = state.currentVerbTask;
  const v = task.verb;
  const fullSent = buildVerbFullSentence(task);
  const fb = document.getElementById('feedbackBox');
  fb.className = `feedback visible ${isCorrect ? 'ok' : 'ko'}`;

  const prefix = isCorrect ? t('fbCorrectPrefix') : t('fbWrongPrefix');
  const ipaStr = typeof getGermanIPA === 'function' ? getGermanIPA(v.inf) : '';
  const ipaSpan = ipaStr ? `<span class="fb-ipa">${escapeHtml(ipaStr)}</span>` : '';
  document.getElementById('fbAnswer').innerHTML = `${escapeHtml(prefix)}${escapeHtml(v.inf)}${ipaSpan} (${escapeHtml(v.es)}) → <strong>${escapeHtml(task.item.a)}</strong>`;

  const explainEl = document.getElementById('fbExplain');
  if (!isCorrect) {
    const errLine = typeof extra.typedValue === 'string'
      ? t('verbWrongTyped', { right: escapeHtml(task.item.a), typed: escapeHtml(extra.typedValue || '—') })
      : t('verbWrongChoice', { right: escapeHtml(task.item.a), chosen: escapeHtml(extra.chosenVal || '') });
    explainEl.innerHTML = `${errLine}<br/><span class="grammar-chip">${escapeHtml(TENSE_LABELS[task.tense])}</span><span class="grammar-chip">Goethe ${v.level}</span> ${t('errBoxDrop')}`;
    explainEl.style.display = 'block';
  } else {
    explainEl.innerHTML = '';
    explainEl.style.display = 'none';
  }

  const labelPrefix = uiLang === 'es' ? 'Ejemplo:' : 'Beispiel:';
  const gramLabel = uiLang === 'es' ? 'Gramática:' : 'Grammatik:';
  const aux3 = v.aux === 'sein' ? 'ist' : 'hat';
  const stammHtml = `<div class="verb-stammformen">
    <span class="verb-stamm-chip"><strong>Präsens:</strong> ${escapeHtml(v.pr.er || '')}</span>
    <span class="verb-stamm-chip"><strong>Prät.:</strong> ${escapeHtml(v.pt.ich || '')}</span>
    <span class="verb-stamm-chip"><strong>Perfekt:</strong> ${escapeHtml(`${aux3} ${v.pp}`)}</span>
    ${v.k2 ? `<span class="verb-stamm-chip"><strong>Konj. II:</strong> ${escapeHtml(v.k2)}</span>` : ''}
    ${v.imp && v.imp.du ? `<span class="verb-stamm-chip"><strong>Imp.:</strong> ${escapeHtml(v.imp.du)}</span>` : ''}
  </div>`;

  const exEl = document.getElementById('fbExample');
  exEl.innerHTML = `
    <div class="fb-example-row">
      <span class="fb-example-text"><strong>💬 ${labelPrefix}</strong> ${escapeHtml(fullSent)}</span>
      <button type="button" class="btn-mini" id="speakExBtn" style="flex-shrink:0;" title="${escapeHtml(t('btnSpeakExampleTitle'))}">🔊</button>
    </div>
    <div class="fb-example-es">↳ ${escapeHtml(task.item.es)}</div>
    <div class="fb-example-gram"><strong>📘 ${gramLabel}</strong> ${escapeHtml(v.note)}</div>
    ${stammHtml}`;
  exEl.style.display = 'flex';
  const exBtn = document.getElementById('speakExBtn');
  if (exBtn) exBtn.addEventListener('click', () => speakGerman(fullSent));

  document.getElementById('nextBtn').style.display = 'inline-block';
  speakGerman(fullSent, false);
}

// ===== Temporal Stats, Active Study Timer, Sessions History & SVG Chart =====
function fmtDuration(sec) {
  sec = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function fmtShortMin(sec) {
  return fmtDuration(sec);
}

function computeDayStreak(daily) {
  const activeDays = new Set(
    Object.entries(daily)
      .filter(([, d]) => (d.total || 0) > 0 || (d.seconds || 0) >= 15)
      .map(([k]) => k)
  );
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 365; i++) {
    const k = todayKey(cursor);
    if (activeDays.has(k)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else if (i === 0) {
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return { totalDays: activeDays.size, streak };
}

function renderTemporalStats() {
  const agg = computeAggregatedStats();
  const today = agg.daily[todayKey()] || { seconds: 0 };

  document.getElementById('statTotalTime').textContent = fmtDuration(agg.totalSeconds);
  document.getElementById('statTodayTime').textContent = t('statTodaySession', {
    today: fmtDuration(today.seconds),
    session: fmtDuration(viewingUser ? 0 : currentSession.seconds)
  });

  const sA0 = agg.levelSeconds.A0 || 0;
  const sA0p = agg.levelSeconds['A0+'] || 0;
  const sA1 = agg.levelSeconds.A1 || 0;
  const sA2 = agg.levelSeconds.A2 || 0;
  const sB1 = agg.levelSeconds.B1 || 0;
  const maxLvl = Math.max(1, sA0, sA0p, sA1, sA2, sB1);
  const lvlVals = { A0: sA0, A0p: sA0p, A1: sA1, A2: sA2, B1: sB1 };
  for (const [k, v] of Object.entries(lvlVals)) {
    const valEl = document.getElementById(`tval-${k}`);
    const barEl = document.getElementById(`tbar-${k}`);
    if (valEl) valEl.textContent = fmtShortMin(v);
    if (barEl) barEl.style.width = `${Math.round((v / maxLvl) * 100)}%`;
  }

  const { totalDays, streak } = computeDayStreak(agg.daily);
  document.getElementById('statDaysCount').textContent = `${totalDays} ${totalDays === 1 ? t('daySingular') : t('dayPlural')}`;
  document.getElementById('statDayStreak').textContent = t('statDayStreak', {
    n: streak,
    unit: streak === 1 ? t('daySingular') : t('dayPlural')
  });

  let histOk = 0, histTot = 0;
  for (const d of Object.values(agg.daily)) {
    histOk += d.ok || 0;
    histTot += d.total || 0;
  }
  if (histTot === 0) {
    for (const w of Object.values(activeDb())) {
      histOk += w.ok || 0;
      histTot += (w.ok || 0) + (w.wrong || 0);
    }
  }
  document.getElementById('statHistAcc').textContent = histTot > 0 ? `${Math.round((histOk / histTot) * 100)}%` : '—';
  document.getElementById('statHistTotal').textContent = t('statHistTotal', { ok: histOk, tot: histTot });

  renderEvolutionChart(agg.daily);
}

function renderSessionsHistory() {
  const tbody = document.getElementById('sessionsTableBody');
  if (!tbody) return;

  const agg = computeAggregatedStats();
  const list = agg.allSessions
    .filter(s => (s.seconds || 0) > 0 || (s.total || 0) > 0)
    .sort((a, b) => new Date(b.started_at || 0) - new Date(a.started_at || 0));

  const countEl = document.getElementById('sessionsCountLabel');
  if (countEl) {
    countEl.textContent = `${list.length} ${list.length === 1 ? t('sessionSingular') : t('sessionPlural')}`;
  }

  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="muted" style="text-align:center; padding:12px;">${escapeHtml(t('sessionsEmpty'))}</td></tr>`;
    return;
  }

  tbody.innerHTML = list.slice(0, 20).map(s => {
    const isCurrent = !viewingUser && (s.session_id === currentSession.session_id);
    const dt = new Date(s.started_at || `${s.study_date}T12:00:00Z`);
    const dateFmt = isNaN(dt)
      ? s.study_date
      : `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}/${dt.getFullYear()} ${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`;
    const acc = s.total > 0 ? `${Math.round((s.ok / s.total) * 100)}%` : '—';
    return `<tr>
      <td><strong>${escapeHtml(dateFmt)}</strong>${isCurrent ? `<span class="session-live-badge">${escapeHtml(t('sessionLive'))}</span>` : ''}</td>
      <td>${fmtDuration(s.seconds)}</td>
      <td>${s.ok}/${s.total}</td>
      <td><strong>${acc}</strong></td>
      <td class="muted">${escapeHtml(s.device_label || 'Web')}</td>
    </tr>`;
  }).join('');
}

const ROMAN_MONTHS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

function renderEvolutionChart(dailyMap) {
  const wrap = document.getElementById('evolutionChartWrap');
  const d = new Date();

  // Build 23-day series (9 extra lookback days so MA10 is accurate even on day 1 of the 14-day view)
  const fullSeries = [];
  for (let i = 22; i >= 0; i--) {
    const dt = new Date(d.getFullYear(), d.getMonth(), d.getDate() - i);
    const key = todayKey(dt);
    const label = `${dt.getDate()}/${ROMAN_MONTHS[dt.getMonth()]}`;
    const rec = dailyMap[key] || { seconds: 0, ok: 0, total: 0 };
    const val = state.chartMetric === 'acc'
      ? (rec.total > 0 ? Math.round((rec.ok / rec.total) * 100) : null)
      : state.chartMetric === 'mins'
        ? Math.round(((rec.seconds || 0) / 60) * 10) / 10
        : (rec.total || 0);
    fullSeries.push({ key, label, rec, val });
  }

  function calcMA(endIdx, win) {
    let sum = 0, cnt = 0;
    for (let k = Math.max(0, endIdx - win + 1); k <= endIdx; k++) {
      const v = fullSeries[k].val;
      if (state.chartMetric === 'acc') {
        if (v !== null) { sum += v; cnt++; }
      } else {
        sum += (v || 0);
        cnt++;
      }
    }
    return cnt > 0 ? (sum / cnt) : null;
  }

  const days = [];
  for (let idx = 9; idx < fullSeries.length; idx++) {
    days.push({
      ...fullSeries[idx],
      ma3: calcMA(idx, 3),
      ma10: calcMA(idx, 10)
    });
  }

  const W = 860, H = 168, padL = 38, padR = 14, padT = 28, padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxVal = state.chartMetric === 'acc'
    ? 100
    : Math.max(5, ...days.map(x => Math.max(x.val || 0, x.ma3 || 0, x.ma10 || 0)));

  const stepX = plotW / days.length;
  const barW = Math.min(34, stepX * 0.56);

  const fmtMetricVal = v => {
    if (v === null || v === undefined) return '';
    if (state.chartMetric === 'mins') return Number(v).toFixed(1).replace('.', ',');
    if (state.chartMetric === 'acc') return `${Math.round(v)}%`;
    return String(Math.round(v * 10) / 10).replace('.', ',');
  };

  let gridSvg = '';
  const ticks = state.chartMetric === 'acc' ? [0, 50, 100] : [0, Math.round(maxVal / 2), Math.ceil(maxVal)];
  ticks.forEach(tk => {
    const y = padT + plotH - (tk / maxVal) * plotH;
    const lbl = state.chartMetric === 'acc' ? `${tk}%` : (state.chartMetric === 'mins' ? Number(tk).toFixed(1).replace('.', ',') : `${tk}`);
    gridSvg += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#374152" stroke-width="1"/>`;
    gridSvg += `<text x="${padL - 6}" y="${y + 3}" text-anchor="end" font-size="9.5" fill="#a4b2c4">${lbl}</text>`;
  });

  let barsSvg = '';
  let barLabelsSvg = '';
  const ma3Pts = [];
  const ma10Pts = [];
  let maDotsSvg = '';

  const unit = state.chartMetric === 'acc' ? '%' : (state.chartMetric === 'mins' ? t('chartUnitMin') : t('chartUnitCount'));

  days.forEach((day, idx) => {
    const cx = padL + idx * stepX + stepX / 2;
    const x = cx - barW / 2;
    const v = day.val;
    const valDisp = v !== null
      ? (state.chartMetric === 'mins' ? v.toFixed(1).replace('.', ',') : String(v))
      : null;
    const tip = `${day.label}: ${valDisp !== null ? valDisp + unit : t('chartNoActivity')} (${fmtShortMin(day.rec.seconds)}, ${day.rec.ok}/${day.rec.total})`;

    if (v !== null && v > 0) {
      const h = Math.max(3, (v / maxVal) * plotH);
      const y = padT + plotH - h;
      const fill = state.chartMetric === 'acc'
        ? (v >= 75 ? '#63c995' : v >= 50 ? '#e5c46a' : '#eb8686')
        : '#64a8e0';
      barsSvg += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${h.toFixed(1)}" rx="2.5" fill="${fill}" opacity="0.88"><title>${tip}</title></rect>`;
      barLabelsSvg += `<text x="${cx.toFixed(1)}" y="${(y - 4).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="600" fill="#f0f5fa" paint-order="stroke" stroke="#2c3340" stroke-width="3.5" stroke-linejoin="round">${valDisp}${state.chartMetric === 'acc' ? '%' : ''}</text>`;
    } else {
      barsSvg += `<rect x="${x.toFixed(1)}" y="${(padT + plotH - 2).toFixed(1)}" width="${barW.toFixed(1)}" height="2" fill="#3a4454"><title>${tip}</title></rect>`;
    }

    if (day.ma3 !== null) {
      const y3 = padT + plotH - (day.ma3 / maxVal) * plotH;
      ma3Pts.push(`${cx.toFixed(1)},${y3.toFixed(1)}`);
      maDotsSvg += `<circle cx="${cx.toFixed(1)}" cy="${y3.toFixed(1)}" r="2.6" fill="#f0c05a"><title>${day.label} · ${t('chartMa3')}: ${fmtMetricVal(day.ma3)}${state.chartMetric === 'acc' ? '' : unit}</title></circle>`;
    }
    if (day.ma10 !== null) {
      const y10 = padT + plotH - (day.ma10 / maxVal) * plotH;
      ma10Pts.push(`${cx.toFixed(1)},${y10.toFixed(1)}`);
      maDotsSvg += `<circle cx="${cx.toFixed(1)}" cy="${y10.toFixed(1)}" r="2.3" fill="#e887a3"><title>${day.label} · ${t('chartMa10')}: ${fmtMetricVal(day.ma10)}${state.chartMetric === 'acc' ? '' : unit}</title></circle>`;
    }

    barsSvg += `<text x="${cx.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="9.5" fill="${idx === days.length - 1 ? '#8cc4f0' : '#a4b2c4'}" font-weight="${idx === days.length - 1 ? '700' : '400'}">${day.label}</text>`;
  });

  const ma10Svg = ma10Pts.length >= 2
    ? `<polyline fill="none" stroke="#e887a3" stroke-width="1.9" stroke-dasharray="5,3" points="${ma10Pts.join(' ')}"/>`
    : '';
  const ma3Svg = ma3Pts.length >= 2
    ? `<polyline fill="none" stroke="#f0c05a" stroke-width="2" points="${ma3Pts.join(' ')}"/>`
    : '';

  // Compact legend at top-right
  const legendX1 = W - 210;
  const legendX2 = W - 102;
  const legendSvg = `
    <g font-size="9.5" fill="#cbd7e6">
      <line x1="${legendX1}" y1="10" x2="${legendX1 + 16}" y2="10" stroke="#f0c05a" stroke-width="2"/>
      <text x="${legendX1 + 21}" y="13">${escapeHtml(t('chartMa3'))}</text>
      <line x1="${legendX2}" y1="10" x2="${legendX2 + 16}" y2="10" stroke="#e887a3" stroke-width="1.9" stroke-dasharray="5,3"/>
      <text x="${legendX2 + 21}" y="13">${escapeHtml(t('chartMa10'))}</text>
    </g>`;

  wrap.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" style="display:block;min-width:520px;">${gridSvg}${legendSvg}${barsSvg}${ma10Svg}${ma3Svg}${maDotsSvg}${barLabelsSvg}</svg>`;
}

// ===== Effective Per-Word Study Timer (15s/word + 8s example / 20s error analysis) =====
function getReviewCapSeconds() {
  if (state.reviewMode === 'error') return MAX_ERROR_REVIEW_SECONDS;
  if (state.reviewMode === 'correct') return MAX_CORRECT_FEEDBACK_SECONDS;
  return MAX_SECONDS_PER_WORD;
}

function resetCardTimer() {
  state.reviewMode = null;
  state.reviewLevel = null;
  state.cardAccumulatedMs = 0;
  state.cardResumeTs = document.hidden ? null : Date.now();
  updateTimerPill();
}

function startFeedbackReviewTimer(lvl, mode) {
  state.reviewMode = mode; // 'correct' | 'error'
  state.reviewLevel = lvl;
  state.cardAccumulatedMs = 0;
  state.cardResumeTs = document.hidden ? null : Date.now();
  updateTimerPill();
}

function pauseCardTimer() {
  if (state.cardResumeTs !== null) {
    state.cardAccumulatedMs += Math.max(0, Date.now() - state.cardResumeTs);
    state.cardResumeTs = null;
  }
  updateTimerPill();
}

function resumeCardTimer() {
  if ((!state.answered || state.reviewMode) && !document.hidden && state.cardResumeTs === null) {
    state.cardResumeTs = Date.now();
  }
  updateTimerPill();
}

function getCurrentCardElapsedMs() {
  const capMs = getReviewCapSeconds() * 1000;
  let ms = state.cardAccumulatedMs;
  if (state.cardResumeTs !== null) {
    ms += Math.max(0, Date.now() - state.cardResumeTs);
  }
  return Math.min(capMs, ms);
}

function consumeEffectiveCardSeconds() {
  const ms = getCurrentCardElapsedMs();
  state.cardAccumulatedMs = 0;
  state.cardResumeTs = null;
  state.reviewMode = null;
  state.reviewLevel = null;
  updateTimerPill();
  return Math.min(MAX_SECONDS_PER_WORD, Math.max(1, Math.round(ms / 1000)));
}

function creditErrorReviewTimeIfAny() {
  if (!state.reviewMode) return;
  const maxSec = getReviewCapSeconds();
  const ms = getCurrentCardElapsedMs();
  const extraSec = Math.min(maxSec, Math.floor(ms / 1000));
  const lvl = state.reviewLevel || 'A1';
  state.reviewMode = null;
  state.reviewLevel = null;
  state.cardAccumulatedMs = 0;
  state.cardResumeTs = null;
  if (extraSec > 0) {
    currentSession.seconds += extraSec;
    const lvlKey = lvlFieldKey(lvl);
    currentSession[`${lvlKey}_sec`] = (currentSession[`${lvlKey}_sec`] || 0) + extraSec;
    currentSession.ended_at = new Date().toISOString();
    currentSession.updated_at = currentSession.ended_at;
    sessionDirty = true;
    persistLocal();
    scheduleIncrementalSync();
    renderTemporalStats();
    renderSessionsHistory();
  }
}

function updateTimerPill() {
  const pill = document.getElementById('timerStatePill');
  if (!pill) return;
  pill.title = t('timerPillTitle');
  if (document.hidden) {
    pill.textContent = t('timerPause');
    pill.classList.add('paused');
    return;
  }
  if (state.reviewMode) {
    const maxSec = getReviewCapSeconds();
    const sec = Math.min(maxSec, Math.floor(getCurrentCardElapsedMs() / 1000));
    if (sec >= maxSec) {
      pill.textContent = t('timerCap', { max: maxSec });
      pill.classList.add('paused');
    } else {
      const key = state.reviewMode === 'error' ? 'timerErrorReview' : 'timerExampleReview';
      pill.textContent = t(key, { sec, max: maxSec });
      pill.classList.remove('paused');
    }
    return;
  }
  if (state.answered) {
    pill.textContent = t('timerWaitNext');
    pill.classList.add('paused');
    return;
  }
  const sec = Math.min(MAX_SECONDS_PER_WORD, Math.floor(getCurrentCardElapsedMs() / 1000));
  if (sec >= MAX_SECONDS_PER_WORD) {
    pill.textContent = t('timerCap', { max: MAX_SECONDS_PER_WORD });
    pill.classList.add('paused');
  } else {
    pill.textContent = t('timerWord', { sec, max: MAX_SECONDS_PER_WORD });
    pill.classList.remove('paused');
  }
}

// Refresh live card indicator every 1s (never adds time until the word is answered)
let syncTickCounter = 0;
setInterval(() => {
  updateTimerPill();
  syncTickCounter++;
  if (syncTickCounter % 60 === 0 && !document.hidden && sbClient && sbUser) {
    fullCloudSync();
  }
}, 1000);

// Pause card timer & flush on hide/close; resume & pull fresh cloud data when returning
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    pauseCardTimer();
    flushSessionKeepalive();
  } else {
    resumeCardTimer();
    if (sbClient && sbUser) fullCloudSync();
  }
});
window.addEventListener('pagehide', flushSessionKeepalive);
window.addEventListener('beforeunload', flushSessionKeepalive);

// ===== Modals (Auth & Supabase Config) =====
function openModal(id) {
  document.getElementById(id).classList.add('open');
}
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}
function showModalMsg(elId, type, text) {
  const el = document.getElementById(elId);
  el.className = `modal-msg ${type}`;
  el.textContent = text;
}

document.getElementById('cloudLoginBtn').addEventListener('click', () => {
  document.getElementById('authMsg').className = 'modal-msg';
  openModal('authModal');
});
document.getElementById('authCloseBtn').addEventListener('click', () => closeModal('authModal'));

document.getElementById('authSignInBtn').addEventListener('click', async () => {
  if (!sbClient) return;
  const email = document.getElementById('authEmail').value.trim();
  const password = document.getElementById('authPassword').value;
  if (!email || !password) {
    showModalMsg('authMsg', 'err', t('authMissing'));
    return;
  }
  showModalMsg('authMsg', 'ok', t('authSigningIn'));
  const { error } = await sbClient.auth.signInWithPassword({ email, password });
  if (error) {
    showModalMsg('authMsg', 'err', error.message);
    return;
  }
  closeModal('authModal');
  await fullCloudSync();
});

document.getElementById('authSignUpBtn').addEventListener('click', async () => {
  if (!sbClient) return;
  const email = document.getElementById('authEmail').value.trim();
  const password = document.getElementById('authPassword').value;
  if (!email || password.length < 6) {
    showModalMsg('authMsg', 'err', t('authShortPass'));
    return;
  }
  showModalMsg('authMsg', 'ok', t('authCreating'));
  const { data, error } = await sbClient.auth.signUp({ email, password });
  if (error) {
    showModalMsg('authMsg', 'err', error.message);
    return;
  }
  if (data.session) {
    closeModal('authModal');
    await fullCloudSync();
  } else {
    showModalMsg('authMsg', 'ok', t('authCheckEmail'));
  }
});

document.getElementById('cloudSyncNowBtn').addEventListener('click', () => fullCloudSync());
document.getElementById('cloudLogoutBtn').addEventListener('click', async () => {
  if (!sbClient) return;
  flushSessionKeepalive();
  await sbClient.auth.signOut();
  sbUser = null;
  sbAccessToken = null;
  activeAccountUid = null;
  masterProfiles = [];
  resetInMemoryProgressForUser(null);
  exitMasterView();
  renderMasterProfileSelector();
  updateProgressiveButtonLabel();
  updateCloudButtons();
  loadNextCard();
});

document.getElementById('cloudConfigBtn').addEventListener('click', () => {
  const cfg = getCloudConfig();
  document.getElementById('cfgUrl').value = cfg.url;
  document.getElementById('cfgKey').value = cfg.key;
  document.getElementById('cfgMsg').className = 'modal-msg';
  openModal('configModal');
});
document.getElementById('cfgCloseBtn').addEventListener('click', () => closeModal('configModal'));
document.getElementById('cfgSaveBtn').addEventListener('click', async () => {
  const url = document.getElementById('cfgUrl').value.trim().replace(/\/+$/, '');
  const key = document.getElementById('cfgKey').value.trim();
  if (!url || !key) {
    showModalMsg('cfgMsg', 'err', t('cfgMissing'));
    return;
  }
  localStorage.setItem(CLOUD_CFG_KEY, JSON.stringify({ url, key }));
  closeModal('configModal');
  await initSupabase();
});

// ===== Trainer Event Listeners =====
document.querySelectorAll('#chartMetricButtons button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#chartMetricButtons button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.chartMetric = btn.dataset.metric;
    renderTemporalStats();
  });
});

document.querySelectorAll('#levelButtons button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#levelButtons button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.level = btn.dataset.level;
    updateScoreboard();
    loadNextCard();
  });
});

document.querySelectorAll('#typeButtons button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#typeButtons button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.wtype = btn.dataset.wtype;
    updateScoreboard();
    renderDBTable();
    loadNextCard();
  });
});

document.querySelectorAll('#modeButtons button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#modeButtons button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.mode = btn.dataset.mode;
    const verbRow = document.getElementById('verbTenseRow');
    if (verbRow) verbRow.style.display = state.mode === 'verbs' ? 'flex' : 'none';
    loadNextCard();
  });
});

document.querySelectorAll('#tenseButtons button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#tenseButtons button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.verbTense = btn.dataset.tense;
    loadNextCard();
  });
});

document.querySelectorAll('#verbInputButtons button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#verbInputButtons button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.verbInput = btn.dataset.vinput;
    loadNextCard();
  });
});

document.querySelectorAll('#dirButtons button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#dirButtons button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.dir = btn.dataset.dir;
    loadNextCard();
  });
});

document.getElementById('smartRepeat').addEventListener('change', e => {
  state.smartRepeat = e.target.checked;
});

document.getElementById('resetSessionBtn').addEventListener('click', () => {
  flushSessionKeepalive();
  currentSession = createFreshSession();
  state.session = { A0: { ok: 0, total: 0 }, 'A0+': { ok: 0, total: 0 }, A1: { ok: 0, total: 0 }, A2: { ok: 0, total: 0 }, B1: { ok: 0, total: 0 }, streak: 0 };
  updateScoreboard();
  renderTemporalStats();
  renderSessionsHistory();
  loadNextCard();
});

document.getElementById('speakBtn').addEventListener('click', () => {
  if (state.currentWord) speakGerman(state.currentWord.de);
});

document.getElementById('hintBtn').addEventListener('click', () => {
  document.getElementById('hintBox').classList.toggle('visible');
});

document.getElementById('nextBtn').addEventListener('click', loadNextCard);
document.getElementById('checkTypeBtn').addEventListener('click', handleTypeSubmit);
document.getElementById('typeInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); handleTypeSubmit(); }
});

document.querySelectorAll('.umlaut-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const inp = document.getElementById('typeInput');
    if (inp.disabled) return;
    const pos = inp.selectionStart || inp.value.length;
    inp.value = inp.value.slice(0, pos) + btn.dataset.char + inp.value.slice(pos);
    inp.focus();
    inp.setSelectionRange(pos + 1, pos + 1);
  });
});

document.getElementById('revealBtn').addEventListener('click', revealFlashcard);
document.querySelectorAll('#flashGradeBtns button').forEach(btn => {
  btn.addEventListener('click', () => handleFlashGrade(btn.dataset.flash));
});

document.querySelectorAll('#dbFilterButtons button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#dbFilterButtons button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.dbFilter = btn.dataset.dbfilter;
    renderDBTable();
  });
});

document.getElementById('dbSearch').addEventListener('input', renderDBTable);

document.getElementById('exportDbBtn').addEventListener('click', () => {
  persistLocal();
  const payload = {
    version: 4,
    updatedAt: new Date().toISOString(),
    words: db,
    sessions: sessions
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'goethe_vokabeltrainer_db.json';
  a.click();
});

document.getElementById('importDbBtn').addEventListener('click', () => {
  document.getElementById('importFileInput').click();
});

document.getElementById('importFileInput').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async ev => {
    try {
      const parsed = JSON.parse(ev.target.result);
      const incomingWords = parsed.words && typeof parsed.words === 'object' ? parsed.words : parsed;
      db = mergeDBs(db, incomingWords);

      if (parsed.sessions && typeof parsed.sessions === 'object') {
        sessions = mergeSessions(sessions, parsed.sessions);
      } else if (parsed.stats && parsed.stats.daily) {
        const migrated = {};
        for (const [dayStr, d] of Object.entries(parsed.stats.daily)) {
          const sid = deterministicUUID(`import-${dayStr}`);
          migrated[sid] = {
            session_id: sid,
            study_date: dayStr,
            device_label: 'Importado JSON',
            started_at: `${dayStr}T12:00:00.000Z`,
            ended_at: `${dayStr}T12:00:00.000Z`,
            seconds: d.seconds || 0,
            a1_sec: d.A1_sec || 0,
            a2_sec: d.A2_sec || 0,
            b1_sec: d.B1_sec || 0,
            ok: d.ok || 0,
            total: d.total || 0,
            a1_ok: d.A1_ok || 0,
            a1_tot: d.A1_tot || 0,
            a2_ok: d.A2_ok || 0,
            a2_tot: d.A2_tot || 0,
            b1_ok: d.B1_ok || 0,
            b1_tot: d.B1_tot || 0,
            updated_at: new Date().toISOString()
          };
        }
        sessions = mergeSessions(sessions, migrated);
      }

      persistLocal();
      updateScoreboard();
      renderTemporalStats();
      renderSessionsHistory();
      renderDBTable();
      if (sbClient && sbUser) await fullCloudSync();
      alert(t('importOk'));
    } catch (err) {
      alert(t('importErr'));
    }
  };
  reader.readAsText(file);
  e.target.value = '';
});

async function executeDatabaseReset(targetUid) {
  // Only the master account (Diego) is allowed to reset any database
  if (!isMasterAccount()) return false;
  // targetUid: 'ALL' | specific user_id
  const resetOwn = !targetUid || targetUid === 'ALL' || (sbUser && targetUid === sbUser.id);
  const resetOtherIds = [];
  if (targetUid === 'ALL') {
    masterProfiles.forEach(p => { if (!sbUser || p.user_id !== sbUser.id) resetOtherIds.push(p.user_id); });
  } else if (targetUid && (!sbUser || targetUid !== sbUser.id)) {
    resetOtherIds.push(targetUid);
  }

  if (sbClient && sbUser) {
    try {
      if (targetUid === 'ALL') {
        const allIds = masterProfiles.map(p => p.user_id);
        if (!allIds.includes(sbUser.id)) allIds.push(sbUser.id);
        const [r1, r2] = await Promise.all([
          sbClient.from('word_progress').delete().in('user_id', allIds),
          sbClient.from('study_sessions').delete().in('user_id', allIds)
        ]);
        if (r1.error) throw r1.error;
        if (r2.error) throw r2.error;
      } else {
        const uid = targetUid || sbUser.id;
        const [r1, r2] = await Promise.all([
          sbClient.from('word_progress').delete().eq('user_id', uid),
          sbClient.from('study_sessions').delete().eq('user_id', uid)
        ]);
        if (r1.error) throw r1.error;
        if (r2.error) throw r2.error;
      }
    } catch (err) {
      alert(err.message || String(err));
      return false;
    }
  }

  // Clear localStorage for affected user(s)
  if (resetOwn) {
    const uid = sbUser ? sbUser.id : null;
    try {
      localStorage.removeItem(getScopedKey(DB_KEY, uid));
      localStorage.removeItem(getScopedKey(SESSIONS_KEY, uid));
      if (!uid || isMasterAccount()) {
        localStorage.removeItem(DB_KEY);
        localStorage.removeItem(SESSIONS_KEY);
        localStorage.removeItem(LEGACY_STATS_KEY);
      }
    } catch (e) {}
    resetInMemoryProgressForUser(uid);
  }
  for (const oid of resetOtherIds) {
    try {
      localStorage.removeItem(getScopedKey(DB_KEY, oid));
      localStorage.removeItem(getScopedKey(SESSIONS_KEY, oid));
    } catch (e) {}
    if (viewingUser && viewingUser.user_id === oid) {
      viewDb = {};
      viewSessions = {};
    }
  }

  if (isMasterAccount()) {
    await loadMasterProfiles();
  }
  updateProgressiveButtonLabel();
  updateScoreboard();
  renderTemporalStats();
  renderSessionsHistory();
  renderDBTable();
  if (!viewingUser) loadNextCard();
  return true;
}

document.getElementById('resetDbBtn').addEventListener('click', async () => {
  if (!isMasterAccount()) return;
  if (masterProfiles.length > 1) {
    const sel = document.getElementById('resetTargetSelect');
    const defaultVal = viewingUser ? viewingUser.user_id : sbUser.id;
    sel.innerHTML = masterProfiles.map(p => {
      const name = p.friendly_name || p.display_name || p.email;
      const lvl = p.current_level || getProgressiveTrack(p.email)[0];
      return `<option value="${escapeHtml(p.user_id)}"${p.user_id === defaultVal ? ' selected' : ''}>${escapeHtml(`${name} · ${lvl} (${p.email})`)}</option>`;
    }).join('') + `<option value="ALL">${escapeHtml(t('resetOptionAll'))}</option>`;
    document.getElementById('resetMsg').className = 'modal-msg';
    openModal('resetDbModal');
    return;
  }

  if (!confirm(t('confirmResetDb'))) return;
  await executeDatabaseReset(sbUser ? sbUser.id : null);
});

const resetCloseBtn = document.getElementById('resetCloseBtn');
if (resetCloseBtn) resetCloseBtn.addEventListener('click', () => closeModal('resetDbModal'));
const resetCancelBtn = document.getElementById('resetCancelBtn');
if (resetCancelBtn) resetCancelBtn.addEventListener('click', () => closeModal('resetDbModal'));
const resetConfirmBtn = document.getElementById('resetConfirmBtn');
if (resetConfirmBtn) {
  resetConfirmBtn.addEventListener('click', async () => {
    const targetUid = document.getElementById('resetTargetSelect').value;
    const ok = await executeDatabaseReset(targetUid);
    if (ok) {
      closeModal('resetDbModal');
    }
  });
}

document.addEventListener('keydown', e => {
  if (document.activeElement && (document.activeElement.tagName === 'INPUT')) return;
  if (document.querySelector('.modal-backdrop.open')) {
    if (e.key === 'Escape') {
      closeModal('authModal');
      closeModal('configModal');
      closeModal('resetDbModal');
    }
    return;
  }
  if (e.key === 'h' || e.key === 'H') {
    if (state.currentWord && state.currentWord.ex) {
      document.getElementById('hintBox').classList.toggle('visible');
    }
  } else if (e.key === 'r' || e.key === 'R') {
    if (state.currentWord) speakGerman(state.currentWord.de);
  } else if (e.key === 'Enter' && state.answered) {
    loadNextCard();
  } else if ((state.mode === 'mc' || (state.mode === 'verbs' && state.verbInput === 'mc')) && !state.answered && ['1', '2', '3', '4'].includes(e.key)) {
    const btns = document.querySelectorAll('#mcArea .option-btn');
    const target = btns[parseInt(e.key, 10) - 1];
    if (target) target.click();
  } else if (state.mode === 'flash') {
    const revealed = document.getElementById('flashGradeBtns').style.display !== 'none';
    if (!revealed && e.code === 'Space') {
      e.preventDefault();
      revealFlashcard();
    } else if (revealed && e.key === '1') {
      handleFlashGrade('wrong');
    } else if (revealed && e.key === '2') {
      handleFlashGrade('hard');
    } else if (revealed && e.key === '3') {
      handleFlashGrade('correct');
    }
  }
});

// ===== Master Profile Switcher (Read-Only View of Family Profiles) =====
async function loadMasterProfiles() {
  if (!sbClient || !isMasterAccount()) return;
  try {
    const [profRes, progRes] = await Promise.all([
      sbClient.from('user_profiles').select('user_id, email, display_name').order('email'),
      sbClient.from('word_progress').select('user_id, word_id, seen, ok, wrong, box')
    ]);
    if (profRes.error || !profRes.data) return;

    const byUser = {};
    for (const r of (progRes.data || [])) {
      if (!byUser[r.user_id]) byUser[r.user_id] = {};
      byUser[r.user_id][r.word_id] = {
        seen: r.seen || 0,
        ok: r.ok || 0,
        wrong: r.wrong || 0,
        box: r.box || 1
      };
    }

    masterProfiles = profRes.data.map(p => {
      const meta = getUserMetaByEmail(p.email);
      const uDb = p.user_id === sbUser.id ? db : (byUser[p.user_id] || {});
      return {
        ...p,
        friendly_name: meta.name || p.display_name || p.email,
        current_level: getCurrentLevelBadge(uDb, p.email)
      };
    });
    renderMasterProfileSelector();
  } catch (e) {}
}

function renderMasterProfileSelector() {
  const sel = document.getElementById('masterUserSelect');
  if (!sel) return;
  if (!isMasterAccount() || masterProfiles.length <= 1) {
    sel.style.display = 'none';
    return;
  }
  sel.style.display = 'inline-block';
  sel.title = t('masterSelectTitle');
  const currentVal = viewingUser ? viewingUser.user_id : sbUser.id;
  sel.innerHTML = masterProfiles.map(p => {
    const isSelf = p.user_id === sbUser.id;
    const name = p.friendly_name || p.display_name || p.email;
    const level = isSelf ? getCurrentLevelBadge(db, p.email) : (p.current_level || getProgressiveTrack(p.email)[0]);
    const label = isSelf
      ? t('masterOwnProfile', { name, level })
      : t('masterOtherProfile', { name, level });
    return `<option value="${escapeHtml(p.user_id)}"${p.user_id === currentVal ? ' selected' : ''}>${escapeHtml(label)}</option>`;
  }).join('');
}

async function loadViewedUserStats(profile) {
  if (!sbClient || !profile) return;
  try {
    const [wordsRes, sessRes] = await Promise.all([
      sbClient.from('word_progress').select('*').eq('user_id', profile.user_id),
      sbClient.from('study_sessions').select('*').eq('user_id', profile.user_id).order('started_at', { ascending: false }).limit(500)
    ]);
    if (wordsRes.error) throw wordsRes.error;
    if (sessRes.error) throw sessRes.error;

    const rDb = {};
    for (const r of (wordsRes.data || [])) {
      rDb[r.word_id] = {
        seen: r.seen || 0,
        ok: r.ok || 0,
        wrong: r.wrong || 0,
        streak: r.streak || 0,
        box: r.box || 1,
        lastSeen: r.last_seen ? new Date(r.last_seen).getTime() : 0
      };
    }
    const rSess = {};
    for (const r of (sessRes.data || [])) {
      rSess[r.session_id] = {
        session_id: r.session_id,
        study_date: r.study_date,
        device_label: r.device_label || '',
        started_at: r.started_at,
        ended_at: r.ended_at,
        seconds: r.seconds || 0,
        a1_sec: r.a1_sec || 0,
        a2_sec: r.a2_sec || 0,
        b1_sec: r.b1_sec || 0,
        ok: r.ok || 0,
        total: r.total || 0,
        a1_ok: r.a1_ok || 0,
        a1_tot: r.a1_tot || 0,
        a2_ok: r.a2_ok || 0,
        a2_tot: r.a2_tot || 0,
        b1_ok: r.b1_ok || 0,
        b1_tot: r.b1_tot || 0,
        updated_at: r.updated_at
      };
    }
    viewDb = rDb;
    viewSessions = rSess;
    updateMasterViewUI();
    updateScoreboard();
    renderTemporalStats();
    renderSessionsHistory();
    renderDBTable();
  } catch (e) {}
}

function updateMasterViewUI() {
  const banner = document.getElementById('masterViewBanner');
  const textEl = document.getElementById('masterViewText');
  const controls = document.querySelector('.controls-card');
  const trainer = document.querySelector('.trainer-card');

  if (viewingUser) {
    pauseCardTimer();
    if (banner) banner.classList.add('visible');
    if (textEl) textEl.innerHTML = t('masterViewingBanner', { name: escapeHtml(`${viewingUser.friendly_name || viewingUser.display_name || viewingUser.email} · ${viewingUser.current_level || ''}`) });
    if (controls) controls.style.display = 'none';
    if (trainer) trainer.style.display = 'none';
  } else {
    if (banner) banner.classList.remove('visible');
    if (controls) controls.style.display = '';
    if (trainer) trainer.style.display = '';
    resumeCardTimer();
  }
  updateDbActionButtons();
}

function exitMasterView() {
  viewingUser = null;
  viewDb = {};
  viewSessions = {};
  updateMasterViewUI();
  renderMasterProfileSelector();
  updateScoreboard();
  renderTemporalStats();
  renderSessionsHistory();
  renderDBTable();
}

const masterSelectEl = document.getElementById('masterUserSelect');
if (masterSelectEl) {
  masterSelectEl.addEventListener('change', async e => {
    const uid = e.target.value;
    if (!sbUser || uid === sbUser.id) {
      exitMasterView();
      return;
    }
    const found = masterProfiles.find(p => p.user_id === uid);
    if (!found) return;
    viewingUser = found;
    updateMasterViewUI();
    await loadViewedUserStats(found);
  });
}
const masterBackBtnEl = document.getElementById('masterBackBtn');
if (masterBackBtnEl) {
  masterBackBtnEl.addEventListener('click', exitMasterView);
}

// ===== Language Switcher (DE default | ES) =====
function setUiLang(lang) {
  if (lang !== 'de' && lang !== 'es') return;
  uiLang = lang;
  try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
  applyStaticTranslations();
  updateProgressiveButtonLabel();
  refreshSyncUI();
  renderMasterProfileSelector();
  updateMasterViewUI();
  getPool();
  updateScoreboard();
  renderTemporalStats();
  renderSessionsHistory();
  renderDBTable();
  updateTimerPill();
  if (state.currentWord) {
    const st = getWordStats(state.currentWord.id);
    document.getElementById('cardTypeBadge').textContent = localizeWordType(state.currentWord.type);
    const boxEl = document.getElementById('cardBoxBadge');
    boxEl.textContent = t('boxBadge', { box: st.box });
    boxEl.title = t('boxBadgeTitle');
    const dueEl = document.getElementById('cardDueBadge');
    dueEl.textContent = t('dueBadge');
    dueEl.title = t('dueBadgeTitle');
    document.getElementById('cardHistoryMeta').textContent = st.seen === 0
      ? t('cardNew')
      : t('cardHistory', { seen: st.seen, ok: st.ok, wrong: st.wrong });
    const isDeToEs = state.currentDir === 'de-es';
    document.getElementById('promptDir').textContent = isDeToEs ? t('dirLabelDeEs') : t('dirLabelEsDe');
    const inp = document.getElementById('typeInput');
    if (inp) inp.placeholder = isDeToEs ? t('typePlaceholderDeEs') : t('typePlaceholderEsDe');
  }
}

document.querySelectorAll('#langSwitch button').forEach(btn => {
  btn.addEventListener('click', () => setUiLang(btn.dataset.lang));
});

// ===== Init =====
applyStaticTranslations();
updateProgressiveButtonLabel();
updateScoreboard();
renderTemporalStats();
renderSessionsHistory();
renderDBTable();
loadNextCard();
initSupabase();
