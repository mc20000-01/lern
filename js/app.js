/* lern - app logic.
   Loaded after data.js, which defines `langs`. */

const lessonLength = 10;
const maxHearts = 5;
const placementUnits = 10;

const logo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-label="lern"><path d="M6 4v15a1 1 0 0 0 1 1h11"/><g transform="translate(12 12) scale(0.588) translate(-12 -12)"><path d="m5 8 6 6"/><path d="m4 14 6-6 2-3"/><path d="M2 5h12"/><path d="M7 2h1"/><path d="m22 22-5-10-5 10"/><path d="M14 18h6"/></g></svg>`;

function defaults() {
  return {
    xp: 0, practiced: 0, traced: 0, proof: '', streak: 0, lastDay: '', lang: 'ja',
    progress: {}, settingsAt: 0, weekStart: '', weekXp: 0, weekTraced: 0, days: {},
    settings: { showPron: true, voiceOn: true, autoPlay: false, listening: true, rate: 1, publish: true }
  };
}

function normalize(saved) {
  const base = defaults();
  const merged = {
    ...base, ...(saved || {}),
    settings: { ...base.settings, ...((saved && saved.settings) || {}) },
    progress: (saved && saved.progress) || {}
  };
  if (!langs[merged.lang]) merged.lang = 'ja';
  // Lesson count for the save validator. Older saves predate it, so infer the
  // smallest number that can account for their XP rather than blocking them.
  if (!Number.isFinite(merged.practiced)) {
    merged.practiced = Math.max(0, Math.ceil((Number(merged.xp) || 0) / 100));
  }
  merged.practiced = Math.max(0, Math.floor(merged.practiced));
  merged.traced = Math.max(0, Math.floor(Number(merged.traced) || 0));
  merged.weekTraced = Math.max(0, Math.floor(Number(merged.weekTraced) || 0));
  merged.proof = typeof merged.proof === 'string' ? merged.proof : '';
  return merged;
}

/* Progress is kept per Rotur account, so two people sharing a browser never
   see each other's course. Saves from before accounts existed are adopted once. */
function loadStore(id) {
  try {
    const own = localStorage.getItem('lern:' + id);
    if (own) return normalize(JSON.parse(own));
    const legacy = localStorage.getItem('lern') || localStorage.getItem('langlab');
    if (legacy) {
      localStorage.removeItem('lern');
      localStorage.removeItem('langlab');
      return normalize(JSON.parse(legacy));
    }
    return defaults();
  } catch (e) {
    return defaults();
  }
}

let store = defaults();
let view = 'login';
let lesson = null;
let info = {};
let resetArm = false;
let startError = '';
let starting = false;

/* ---- Rotur account ------------------------------------------------------
   The app ID is public. The app's secret belongs on a server only: nothing in
   this repo may contain it. Progress is stored on the person's Rotur account
   in one storage bag, so it follows them to any device. */

const APP_ID = 'app_9662fd6f1061e44d';
const BAG = 'lern-progress';
const CLOUD_KEY = 'save';
const SITE = 'https://lern.sdisk.us';
/* Set window.LERN_BADGE_API in index.html to the deployed badge function, for
   example https://lern-badges.example.workers.dev/badges. Empty means off. */
const BADGE_API = (typeof window !== 'undefined' && window.LERN_BADGE_API) || '';
/* Same worker, seal/open endpoints. The encryption key lives there, never here. */
const SAVE_API = (typeof window !== 'undefined' && window.LERN_SAVE_API) || '';

let rotur = null;
let user = null;
let signingIn = false;
let authError = '';
let saveState = 'idle';
let cloudTimer = null;
/* The last blob the worker sealed for this account. A save made before XP
   proofs existed can migrate once by presenting it. */
let lastSealed = '';

function userKey(u) { return String((u && (u.id || u.user_id)) || ''); }

/* Highest count wins per unit, so an older device cannot erase newer progress
   and the other way round. Device preferences stay local. */
function mergeStores(a, b) {
  const out = { ...defaults(), ...(a || {}) };
  out.xp = Math.max(a.xp || 0, b.xp || 0);
  // Finished lessons are a lifetime count, so they never shrink on a reset.
  out.practiced = Math.max(a.practiced || 0, b.practiced || 0);
  // The proof and the traced count must come from the same side; taking the
  // highest of each could pair a proof with a count it did not sign.
  const winner = (b.xp || 0) > (a.xp || 0) ? b
    : (a.xp || 0) > (b.xp || 0) ? a
      : (b.traced || 0) >= (a.traced || 0) ? b : a;
  out.proof = (winner.proof && (winner.xp || 0) === out.xp) ? winner.proof : '';
  out.traced = winner.traced || 0;
  out.streak = Math.max(a.streak || 0, b.streak || 0);
  out.lastDay = (a.lastDay || '') > (b.lastDay || '') ? a.lastDay : b.lastDay;
  // Weekly XP belongs to one week; keep the numbers from the newer week.
  const aWeek = a.weekStart || '';
  const bWeek = b.weekStart || '';
  if (aWeek === bWeek) {
    out.weekStart = aWeek;
    out.weekXp = Math.max(a.weekXp || 0, b.weekXp || 0);
    out.weekTraced = Math.max(a.weekTraced || 0, b.weekTraced || 0);
  } else if (aWeek > bWeek) {
    out.weekStart = aWeek;
    out.weekXp = a.weekXp || 0;
    out.weekTraced = a.weekTraced || 0;
  } else {
    out.weekStart = bWeek;
    out.weekXp = b.weekXp || 0;
    out.weekTraced = b.weekTraced || 0;
  }
  // daily history: highest for each day across devices
  out.days = {};
  [a.days || {}, b.days || {}].forEach(src => {
    Object.keys(src).forEach(d => { out.days[d] = Math.max(out.days[d] || 0, src[d] || 0); });
  });
  // Settings follow the account: whichever device changed them last wins.
  const localAt = a.settingsAt || 0;
  const remoteAt = b.settingsAt || 0;
  if (remoteAt > localAt) {
    out.settings = { ...defaults().settings, ...(b.settings || {}) };
    out.settingsAt = remoteAt;
  } else {
    out.settings = { ...defaults().settings, ...(a.settings || {}) };
    out.settingsAt = localAt;
  }
  out.progress = {};
  const left = a.progress || {};
  const right = b.progress || {};
  new Set([...Object.keys(left), ...Object.keys(right)]).forEach(lang => {
    const l = left[lang] || {};
    const r = right[lang] || {};
    const ldone = l.done || {};
    const rdone = r.done || {};
    const done = {};
    new Set([...Object.keys(ldone), ...Object.keys(rdone)]).forEach(id => {
      done[id] = Math.max(ldone[id] || 0, rdone[id] || 0);
    });
    out.progress[lang] = { done, placed: !!(l.placed || r.placed) };
  });
  return out;
}

/* Compact save: unit completions as "<lang>-<unit>.<count>" joined by |,
   then a # and the small JSON blob for everything that is not per-unit.
   Example: 0-0.2|0-3.1|1-r.4#{"v":2,"xp":120,...}   (r = mixed review) */
function serializeSave() {
  const keys = Object.keys(langs);
  const parts = [];
  keys.forEach((k, li) => {
    const p = store.progress[k];
    if (!p || !p.done) return;
    langs[k].units.forEach((u, ui) => {
      const n = p.done[u.id] || 0;
      if (n > 0) parts.push(`${li}-${ui}.${n}`);
    });
    if ((p.done.__review || 0) > 0) parts.push(`${li}-r.${p.done.__review}`);
  });
  const meta = {
    v: 2,
    xp: store.xp, practiced: store.practiced || 0, traced: store.traced || 0,
    ...(store.proof ? { proof: store.proof } : {}),
    streak: store.streak, lastDay: store.lastDay,
    weekStart: store.weekStart || '', weekXp: store.weekXp || 0,
    weekTraced: store.weekTraced || 0, days: store.days || {},
    lang: store.lang, settingsAt: store.settingsAt || 0, settings: store.settings,
    placed: keys.map((k, i) => (store.progress[k] && store.progress[k].placed ? i : -1)).filter(i => i >= 0),
    ...(lessonSnapshot() ? { lesson: lessonSnapshot() } : {}),   // reload picks the lesson back up
    order: keys   // keeps the indices meaningful if courses are reordered later
  };
  return parts.join('|') + '#' + JSON.stringify(meta);
}

function parseSave(raw) {
  if (typeof raw !== 'string' || !raw) return null;
  const cut = raw.indexOf('#');
  const progressPart = cut < 0 ? raw : raw.slice(0, cut);
  const metaPart = cut < 0 ? '{}' : raw.slice(cut + 1);
  let meta;
  try { meta = JSON.parse(metaPart); } catch (e) { return null; }
  const out = defaults();
  ['xp', 'practiced', 'traced', 'proof', 'streak', 'lastDay', 'weekStart', 'weekXp', 'weekTraced', 'settingsAt', 'lang'].forEach(f => {
    if (meta[f] !== undefined) out[f] = meta[f];
  });
  out.traced = Math.max(0, Math.floor(Number(out.traced) || 0));
  out.weekTraced = Math.max(0, Math.floor(Number(out.weekTraced) || 0));
  out.proof = typeof out.proof === 'string' ? out.proof : '';
  if (!Number.isFinite(out.practiced)) {
    out.practiced = Math.max(0, Math.ceil((Number(out.xp) || 0) / 100));
  }
  out.practiced = Math.max(0, Math.floor(out.practiced));
  out.days = meta.days && typeof meta.days === 'object' ? meta.days : {};
  out.settings = { ...defaults().settings, ...(meta.settings || {}) };
  out.progress = {};
  const keys = (Array.isArray(meta.order) ? meta.order : Object.keys(langs))
    .map(k => (langs[k] ? k : null));
  (meta.placed || []).forEach(i => {
    if (keys[i]) out.progress[keys[i]] = { done: {}, placed: true };
  });
  progressPart.split('|').forEach(tok => {
    const m = /^(\d+)-(\d+|r)\.(\d+)$/.exec(tok);
    if (!m) return;
    const k = keys[Number(m[1])];
    if (!k) return;
    const id = m[2] === 'r' ? '__review' : (langs[k].units[Number(m[2])] || {}).id;
    if (!id) return;
    const p = out.progress[k] || (out.progress[k] = { done: {}, placed: false });
    p.done[id] = Number(m[3]);
  });
  if (!langs[out.lang]) out.lang = 'ja';
  if (meta.lesson) out.lesson = meta.lesson;
  return out;
}

/* ---- Sealing ------------------------------------------------------------
   With worker deployed the save is AES-GCM sealed there, so the key never
   reaches the browser. Without it, saves are compact but not encrypted. */

function saveApi(path) { return SAVE_API.replace(/\/$/, '') + path; }

/* A 422 means the worker read the progress and refused it. That must not fall
   back to an unencrypted save, which would put the invalid numbers on the
   account anyway. */
function saveError(res, body, fallback) {
  const err = new Error((body && body.error) || fallback);
  err.rejected = !!(res && (res.status === 422 || (body && body.code === 'invalid_progress')));
  return err;
}

async function sealSave(plain) {
  const payload = { data: plain };
  if (!store.proof && lastSealed) payload.legacySealed = lastSealed;
  const res = await rotur.fetch(saveApi('/seal'), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const body = res && typeof res.json === 'function' ? await res.json() : null;
  if (!body || typeof body.sealed !== 'string') throw saveError(res, body, 'could not seal save');
  return body;
}

async function openSave(sealed) {
  const res = await rotur.fetch(saveApi('/open'), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ sealed })
  });
  const body = res && typeof res.json === 'function' ? await res.json() : null;
  if (!body || typeof body.data !== 'string') throw saveError(res, body, 'could not open save');
  return body.data;
}

/* Accepts the current sealed/compact format and the older JSON object. */
async function readRemote(raw) {
  if (!raw) return null;
  // With sealing enabled, anything but a sealed blob could be written straight
  // into Rotur storage by hand. Refuse it rather than showing unproven XP.
  const unsealed = () => {
    if (SAVE_API) throw new Error('stored progress is not sealed');
  };
  if (typeof raw === 'string') { unsealed(); return parseSave(raw); }
  if (typeof raw !== 'object') return null;
  if (typeof raw.sealed === 'string') {
    if (!SAVE_API) throw new Error('save is encrypted but no save API is configured');
    const plain = await openSave(raw.sealed);
    const parsed = plain ? parseSave(plain) : null;
    if (parsed) lastSealed = raw.sealed;
    return parsed;
  }
  if (typeof raw.data === 'string') { unsealed(); return parseSave(raw.data); }
  if ('xp' in raw || 'progress' in raw) { unsealed(); return normalize(raw); }
  return null;
}

function scheduleCloudSave() {
  if (!rotur || !user) return;
  // Keep a blocked-save notice visible until the replacement save lands.
  if (saveState !== 'rejected') saveState = 'saving';
  clearTimeout(cloudTimer);
  cloudTimer = setTimeout(pushCloud, 600);
}

async function pushCloud() {
  cloudTimer = null;
  if (!rotur || !user) return;
  const plain = serializeSave();
  let value = null;
  let encrypted = false;
  if (SAVE_API && typeof rotur.fetch === 'function') {
    try {
      const sealed = await sealSave(plain);
      if (sealed.proof) {
        store.proof = sealed.proof;
        persistLocal();
      }
      lastSealed = sealed.sealed;
      value = { v: 2, sealed: sealed.sealed, at: Date.now() };
      encrypted = true;
    } catch (e) {
      if (e && e.rejected) {
        // Keep the lesson playable and the local copy, but never upload a save
        // the worker has already refused.
        saveState = 'rejected';
        if (view === 'settings' || view === 'home') render();
        return;
      }
      value = null;   // network trouble: fall back below and show "Unencrypted"
    }
  }
  if (!value) value = { v: 2, data: plain, at: Date.now() };
  try {
    await rotur.storage.set(BAG, CLOUD_KEY, value);
    saveState = encrypted ? 'saved' : 'plain';
    pushActivity();   // the card's XP and streak follow the save
    if (encrypted) syncBadges(value.sealed);   // plaintext saves cannot claim a badge
  } catch (e) {
    saveState = 'error';
  }
  if (view === 'settings' || view === 'home') render();
}

/* ---- Rotur profile activity --------------------------------------------
   An activity card on the person's Rotur profile is the only way a static
   site can publish progress: app badges need the app secret on a server.
   Activities live on the socket, so they show while lern is open. */

let presence = 'off';   // off | connecting | live | error
let lessonStartedAt = 0;
let pendingResume = null;   // unfinished lesson restored from the account save

function unitLink(id) { return `${SITE}/#/${store.lang}/${id}`; }

/* Monday of the current week, UTC, matching how Rotur counts weeks. */
function weekKey() {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

function dayKey(offset = 0) {
  return new Date(Date.now() - offset * 864e5).toISOString().slice(0, 10);
}

function pruneDays() {
  const keep = new Set();
  for (let i = 0; i < 7; i++) keep.add(dayKey(i));
  Object.keys(store.days || {}).forEach(d => { if (!keep.has(d)) delete store.days[d]; });
}

/* Monday to Sunday XP for the current week, for the friends chart. */
function weekSeries() {
  const out = [];
  const base = Date.parse(weekKey() + 'T00:00:00Z');
  for (let i = 0; i < 7; i++) {
    const key = new Date(base + i * 864e5).toISOString().slice(0, 10);
    out.push((store.days && store.days[key]) || 0);
  }
  return out;
}

/* The last seven UTC days, newest last, for the home card. */
function last7() {
  const names = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const key = dayKey(i);
    out.push({
      key,
      label: names[new Date(key + 'T00:00:00Z').getUTCDay()],
      xp: (store.days && store.days[key]) || 0
    });
  }
  return out;
}

/* Weekly XP and traced characters reset together on Monday. */
function rollWeek() {
  const wk = weekKey();
  if (store.weekStart !== wk) {
    store.weekStart = wk;
    store.weekXp = 0;
    store.weekTraced = 0;
  }
}

/* Week and daily history only; used after the worker sets the XP total. */
function recordXp(n) {
  if (!n) return;
  rollWeek();
  store.weekXp = (store.weekXp || 0) + n;
  const day = dayKey();
  store.days = store.days || {};
  store.days[day] = (store.days[day] || 0) + n;
  pruneDays();
}

function addXp(n) {
  store.xp += n;
  recordXp(n);
}

/* Traced characters for this week's comparison; the lifetime total stays in
   `traced` for the header chip and the account badge. */
function recordTraced(n) {
  if (!n) return;
  rollWeek();
  store.weekTraced = (store.weekTraced || 0) + n;
}

/* The card names the unit being practised and links straight to it; otherwise
   it summarises the language and links to the course. */
function activityPayload() {
  const label = langs[store.lang].label;
  const stats = langStats(store.lang);
  const payload = {
    id: 'lern',
    title: 'lern',
    details: `${label} - ${stats.complete}/${stats.total} units`,
    status: `${store.weekXp || 0} XP this week - ${store.streak} day streak`
      + (store.weekTraced ? ` - ${store.weekTraced} traced this week` : ''),
    url: `${SITE}/#/${store.lang}`,
    // kept as-is by Rotur, so friends can read exact numbers
    lern: {
      xp: store.xp, practiced: store.practiced || 0, traced: store.traced || 0,
      week: store.weekXp || 0, week_traced: store.weekTraced || 0, streak: store.streak,
      week_start: store.weekStart || '', days: weekSeries()
    }
  };
  const unit = view === 'lesson' && lesson && lesson.mode === 'lesson'
    ? courseUnits()[lesson.unitIndex]
    : null;
  if (unit) {
    payload.title = `Practicing ${label}`;
    payload.details = unit.title;
    payload.url = unitLink(unit.id);
    payload.start_time = lessonStartedAt || Date.now();
  }
  return payload;
}

function socketCall(fn) {
  try {
    const r = fn();
    if (r && typeof r.catch === 'function') r.catch(() => { presence = 'error'; });
  } catch (e) {
    presence = 'error';
  }
}

function pushActivity() {
  if (presence !== 'live' || !rotur || !rotur.socket || !store.settings.publish) return;
  socketCall(() => rotur.socket.addActivity(activityPayload()));
}

async function startPresence() {
  if (!rotur || !user || !store.settings.publish) return;
  if (presence === 'live') { pushActivity(); return; }
  if (presence === 'connecting' || typeof rotur.connectSocket !== 'function') return;
  presence = 'connecting';
  try {
    await rotur.connectSocket();
    if (!store.settings.publish) { stopPresence(); return; }
    presence = 'live';
    pushActivity();
  } catch (e) {
    presence = 'error';
  }
  if (view === 'settings') render();
}

function stopPresence() {
  presence = 'off';
  if (!rotur || !rotur.socket) return;
  try {
    const r = rotur.socket.removeActivity('lern');
    if (r && typeof r.catch === 'function') r.catch(() => {});   // "activity not found" is fine
  } catch (e) {}
  try {
    const d = rotur.socket.disconnect();
    if (d && typeof d.catch === 'function') d.catch(() => {});
  } catch (e) {}
}

function presenceText() {
  if (!store.settings.publish) return 'Not shown on your Rotur profile';
  return {
    off: 'Profile card idle',
    connecting: 'Connecting to Rotur...',
    live: 'XP and streak are on your Rotur profile',
    error: 'Could not publish to your Rotur profile'
  }[presence] || '';
}

/* Badges are granted by the serverless function in worker/, which is the only
   place the app secret exists. It reads the XP out of the sealed save, so a
   badge is only claimed for progress the worker has already checked. */
let badgeSyncedXp = -1;

async function syncBadges(sealed) {
  if (!BADGE_API || !sealed || !rotur || !user) return;
  if (typeof rotur.fetch !== 'function') return;
  if (store.xp < 100 || badgeSyncedXp === store.xp) return;
  const xp = store.xp;
  try {
    const res = await rotur.fetch(BADGE_API, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ sealed })
    });
    if (!res || res.ok !== false) badgeSyncedXp = xp;   // retry on a rejected response
  } catch (e) {
    // badges are a bonus: a failure never affects lessons or saves
  }
}

function saveStatusText() {
  return {
    idle: 'Progress will be saved to this account',
    loading: 'Loading saved progress...',
    saving: 'Saving...',
    saved: 'Saved to your Rotur account',
    plain: 'Saved, not encrypted: set window.LERN_SAVE_API to seal saves on the worker',
    rejected: 'The save failed the server check, so it was not uploaded. This device keeps its own copy.',
    error: 'Not saved. Allow storage access for lern, then save again.'
  }[saveState] || '';
}

async function hydrate() {
  if (!rotur || !user) return;
  saveState = 'loading';
  if (view === 'settings') render();
  try {
    const remote = await readRemote(await rotur.storage.getKey(BAG, CLOUD_KEY));
    if (remote) {
      if (remote.lesson) pendingResume = remote.lesson;
      const before = serializeSave();
      store = mergeStores(store, remote);
      pruneDays();
      persistLocal();
      saveState = 'saved';
      // the merged result may be newer than what the account held
      if (serializeSave() !== before) scheduleCloudSave();
    } else {
      saveState = 'idle';
      scheduleCloudSave();
    }
  } catch (e) {
    if (e && e.rejected) {
      // The account's blob failed validation. Do not merge it; replace it with
      // this device's copy on the next autosave.
      saveState = 'rejected';
      scheduleCloudSave();
    } else {
      saveState = 'error';
    }
  }
  if (view === 'home' || view === 'settings') render();
}

async function signInChanged(next) {
  if (!next) {
    user = null;
    signingIn = false;
    authError = '';
    store = defaults();
    lesson = null;
    lastSealed = '';
    saveState = 'idle';
    clearTimeout(cloudTimer);
    cloudTimer = null;
    presence = 'off';
    view = 'login';
    render();
    return;
  }
  const key = userKey(next);
  if (user && userKey(user) === key) { user = next; return; }
  if (user) stopPresence();   // a different account is taking over this tab
  user = { ...next, id: key };
  store = loadStore(key);
  lesson = null;
  lastSealed = '';   // a previous account's blob cannot migrate this one
  resetArm = false;
  authError = '';
  saveState = 'idle';
  view = 'home';
  render();
  await hydrate();
  startPresence();
  const opened = applyDeepLink();
  if (!opened && pendingResume) resumeLesson(pendingResume);
  pendingResume = null;
}

async function doSignIn() {
  if (!rotur || signingIn) return;
  signingIn = true;
  authError = '';
  render();
  let signed = null;
  try {
    signed = await rotur.signIn();
  } catch (e) {
    signingIn = false;
    authError = e && e.code === 'access_denied'
      ? 'Rotur sign-in was cancelled.'
      : e && e.code === 'popup_blocked'
        ? 'Your browser blocked the sign-in window. Allow popups for this site and try again.'
        : 'Sign-in did not finish. Please try again.';
    render();
    return;
  }
  signingIn = false;
  if (signed && !user) await signInChanged(signed);
  else if (view === 'login') render();
}

async function doSignOut() {
  stopPresence();
  try {
    if (rotur) await rotur.signOut();
  } catch (e) {}
  if (user) signInChanged(null);
}

function persistLocal() {
  try {
    if (user) localStorage.setItem('lern:' + userKey(user), JSON.stringify(store));
  } catch (e) {}
}

function persist() {
  persistLocal();
  scheduleCloudSave();
}

/* A lesson finished just before the tab closes should still reach the account. */
function flushCloud() {
  if (!cloudTimer) return;
  clearTimeout(cloudTimer);
  pushCloud();
}

if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('pagehide', flushCloud);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushCloud();
  });
}

function isCode() { return langs[store.lang].kind === 'code'; }

function prog() {
  if (!store.progress[store.lang]) store.progress[store.lang] = { done: {}, placed: false };
  return store.progress[store.lang];
}

function units() { return langs[store.lang].units; }
function today() { return new Date().toISOString().slice(0, 10); }

/* Words from units already finished, without repeats. */
function reviewWords() {
  const done = prog().done;
  const seen = new Set();
  const pool = [];
  units().forEach(u => {
    if (!(done[u.id] > 0)) return;
    u.words.forEach(w => {
      if (seen.has(w.t)) return;
      seen.add(w.t);
      pool.push(w);
    });
  });
  return pool;
}

/* A practice unit built on the fly from finished units. Needs at least
   four words so choice questions can offer three distractors. */
function reviewUnit() {
  const pool = reviewWords();
  if (pool.length < 4) return null;
  return {
    id: '__review', review: true,
    title: 'Mixed review',
    desc: isCode() ? 'Random items from units you finished' : 'Random words from units you finished',
    words: pick(pool, Math.min(pool.length, 12))
  };
}

/* Review sits first on the path so it is reachable without scrolling. */
function courseUnits() {
  const r = reviewUnit();
  return r ? [r, ...units()] : units();
}

function isOpen(i) {
  const list = courseUnits();
  const u = list[i];
  if (!u) return false;
  if (u.review) return true;
  const prev = list.slice(0, i).filter(x => !x.review).pop();
  return !prev || (prog().done[prev.id] || 0) > 0;
}

const ttsOk = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
let voices = [];

function loadVoices() { if (ttsOk) voices = speechSynthesis.getVoices(); }

function findVoice() {
  if (isCode()) return undefined;
  const code = langs[store.lang].voice.toLowerCase();
  return voices.find(v => v.lang.replace('_', '-').toLowerCase() === code)
    || voices.find(v => v.lang.toLowerCase().startsWith(code.slice(0, 2)));
}

function speak(text, slow) {
  if (!ttsOk || isCode()) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = langs[store.lang].voice;
  const v = findVoice();
  if (v) u.voice = v;
  u.rate = store.settings.rate * (slow ? 0.6 : 1);
  speechSynthesis.speak(u);
}

if (ttsOk) {
  loadVoices();
  speechSynthesis.onvoiceschanged = () => { loadVoices(); if (view === 'settings') render(); };
}

function esc(s) {
  return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function shuffle(a) {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pick(a, n) { return shuffle(a).slice(0, n); }
function icon(name) { return `<i data-lucide="${name}"></i>`; }

const strip = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss');
const clean = s => s.toLowerCase().trim().replace(/[.,!?¿¡]/g, '').replace(/\s+/g, ' ');
const deExpand = s => s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
const codeNorm = s => s.trim().replace(/\s+/g, ' ').replace(/'/g, '"').replace(/\(\)$/, '');

function matches(given, accept) {
  if (isCode()) return accept.some(a => codeNorm(a) === codeNorm(given));
  const g = clean(given);
  const gs = [g, strip(g)];
  const ok = new Set();
  accept.forEach(a => {
    const c = clean(a);
    ok.add(c);
    ok.add(strip(c));
    ok.add(deExpand(c));
  });
  return gs.some(x => ok.has(x));
}

function audioOn() { return ttsOk && !isCode() && store.settings.voiceOn && store.settings.listening; }
function isChoice(q) { return ['tr2en', 'hear', 'en2tr'].includes(q.kind); }
function cur() { return lesson.qs[lesson.i]; }

function makeQuestion(kind, w, pool) {
  if (kind === 'trace') return { kind, word: w, prompt: 'Trace the character' };
  const group = shuffle([w, ...pick(pool.filter(x => x !== w), 3)]);
  const label = langs[store.lang].label;
  const roman = !!langs[store.lang].roman;   // ja, zh, ko: type a romanisation
  const romanName = { ja: 'romaji', zh: 'pinyin', ko: 'romanisation' }[store.lang] || 'reading';
  const code = isCode();
  if (kind === 'tr2en') return { kind, word: w, prompt: code ? 'What does this do?' : 'What does this mean?', opts: group.map(x => ({ value: x.en })), answer: w.en };
  if (kind === 'hear') return { kind, word: w, prompt: 'What did you hear?', opts: group.map(x => ({ value: x.en })), answer: w.en };
  // English is the course's own language, so it names the term rather than
  // asking for a translation.
  const self = store.lang === 'en';
  if (kind === 'en2tr') return { kind, word: w, prompt: code ? 'Pick the code:' : self ? 'Pick the term:' : `Pick the ${label}:`, opts: group.map(x => ({ value: x.t, sub: x.kana || x.p })), answer: w.t };
  if (kind === 'type') {
    const accept = code ? [w.t] : roman ? [w.p, w.kana].filter(Boolean) : [w.t];
    const prompt = code ? 'Type the code:'
      : store.lang === 'ja' && w.kana ? 'Type the reading:'
        : self ? 'Type the term:'
          : roman ? `Type the ${romanName}:`
            : `Type it in ${label}:`;
    return { kind, word: w, accept, prompt };
  }
  return { kind, word: w, prompt: 'Type what you hear:', accept: roman ? [w.t, w.p, w.kana].filter(Boolean) : [w.t] };
}

function buildLesson(unit) {
  const kinds = ['tr2en', 'hear', 'en2tr', 'listen', 'type'].filter(k => audioOn() || !['hear', 'listen'].includes(k));
  const ws = shuffle(unit.words);
  const qs = [];
  for (let i = 0; i < lessonLength; i++) {
    const w = ws[i % ws.length];
    const trace = i % 5 === 4 && canAnimate(w);
    const kind = trace ? 'trace' : kinds[(i + Math.floor(i / ws.length)) % kinds.length];
    qs.push(makeQuestion(kind, w, unit.words));
  }
  return qs;
}

/* Sample a few units spread over the course so a long course still
   produces a placement test of a reasonable length. */
function buildPlacement() {
  const list = units();
  const count = Math.min(list.length, placementUnits);
  const idx = [];
  for (let k = 0; k < count; k++) {
    idx.push(count === 1 ? 0 : Math.round(k * (list.length - 1) / (count - 1)));
  }
  const qs = [];
  [...new Set(idx)].forEach(ui => {
    const u = list[ui];
    pick(u.words, 2).forEach((w, j) => {
      const q = makeQuestion(j === 0 ? 'tr2en' : 'en2tr', w, u.words);
      q.unitIndex = ui;
      qs.push(q);
    });
  });
  return qs;
}

function newLesson(mode, qs, unitIndex, token, words) {
  lesson = {
    mode, qs, unitIndex, token: token || '', unitWords: words || null, first: {},
    i: 0, picked: null, typed: '', checked: false, correct: false,
    right: 0, wrong: 0, traces: 0, hearts: maxHearts, requeued: 0, spoken: -1, results: {}, hint: false,
    trace: false, traceDone: false, tracedExtra: 0, finishing: false
  };
  view = 'lesson';
  render();
}

/* ---- Links --------------------------------------------------------------
   #/<lang> opens a language and #/<lang>/<unit> opens that unit, so an activity
   card can point straight at the lesson someone was practising. */

function setHash(path) {
  const next = '#' + path;
  try {
    if (location.hash === next) return;
    if (typeof history !== 'undefined' && history && typeof history.replaceState === 'function') {
      history.replaceState(null, '', next);
    } else {
      location.hash = next;
    }
  } catch (e) {}
}

function applyDeepLink() {
  const raw = String((typeof location !== 'undefined' && location.hash) || '');
  const m = /^#\/([a-z]{2})(?:\/([A-Za-z0-9_-]+))?$/.exec(raw);
  if (!m || !langs[m[1]]) return false;
  if (store.lang !== m[1]) { store.lang = m[1]; persistLocal(); }
  const id = m[2];
  if (!id) { view = 'home'; setHash('/' + store.lang); render(); return true; }
  const idx = courseUnits().findIndex(u => u.id === id);
  if (idx < 0 || !isOpen(idx)) { view = 'home'; setHash('/' + store.lang); render(); return true; }
  startLesson(idx);
  return true;
}

/* Review words are chosen in the browser, but the worker validates each
   reference and still grades the answers, so the list only picks practice. */
function reviewRefs(unit) {
  const out = [];
  for (const w of unit.words) {
    let found = null;
    for (const u of units()) {
      const wi = u.words.indexOf(w);
      if (wi >= 0) { found = [u.id, wi]; break; }
    }
    if (!found) return null;
    out.push(found);
  }
  return out;
}

async function postLesson(path, payload) {
  const res = await rotur.fetch(saveApi(path), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const body = res && typeof res.json === 'function' ? await res.json() : null;
  if (!res || res.ok === false) {
    const err = new Error((body && body.error) || 'the lesson service did not answer');
    err.code = body && body.code;
    err.status = res && res.status;
    throw err;
  }
  return body || {};
}

async function startLesson(i) {
  if (!user || starting) return;
  const unit = courseUnits()[i];
  if (!unit) return;
  startError = '';
  if (!SAVE_API || !rotur || typeof rotur.fetch !== 'function') {
    // No worker configured: the local-only app still works, without checked XP.
    lessonStartedAt = Date.now();
    newLesson('lesson', buildLesson(unit), i, '', unit.words);
    setHash('/' + store.lang + '/' + unit.id);
    pushActivity();
    return;
  }
  starting = true;
  try {
    const payload = { lang: store.lang, unit: unit.id, audio: audioOn() };
    if (unit.review) {
      const refs = reviewRefs(unit);
      if (!refs) throw new Error('could not prepare this review');
      payload.refs = refs;
    }
    if (store.proof) payload.proof = store.proof;
    else if (lastSealed) payload.legacySealed = lastSealed;
    const body = await postLesson('/lesson/start', payload);
    const qs = (Array.isArray(body.q) ? body.q : []).map(([kind, wi]) => {
      const w = unit.words[wi];
      return w ? makeQuestion(kind, w, unit.words) : null;
    });
    if (typeof body.token !== 'string' || !body.token || qs.length !== 10 || qs.some(q => !q)) {
      throw new Error('the lesson service sent an incomplete lesson');
    }
    lessonStartedAt = Date.now();
    newLesson('lesson', qs, i, body.token, unit.words);
    setHash('/' + store.lang + '/' + unit.id);
    pushActivity();
  } catch (e) {
    view = 'home';
    startError = e && e.code === 'invalid_proof'
      ? 'Your saved XP could not be verified. Save once in Settings, then try again.'
      : 'Could not start a checked lesson. Check your connection and try again.';
    render();
  } finally {
    starting = false;
  }
}

/* Snapshot of the running lesson: question kind plus the word's position in
   the unit, so a reload rebuilds the same questions. */
function lessonSnapshot() {
  if (view !== 'lesson' || !lesson) return null;
  if (lesson.mode === 'placement') {
    const list = units();
    const qs = lesson.qs.map(q => {
      const ui = q.unitIndex;
      const unit = list[ui];
      const wi = unit ? unit.words.indexOf(q.word) : -1;
      return wi < 0 ? '' : `${q.kind}:${ui}:${wi}`;
    }).filter(Boolean);
    if (!qs.length) return null;
    const res = Object.keys(lesson.results || {}).map(k => [Number(k), lesson.results[k].c, lesson.results[k].t]);
    return { m: 'p', i: lesson.i, r: lesson.right, w: lesson.wrong, q: qs, res };
  }
  if (lesson.mode !== 'lesson') return null;
  const unit = courseUnits()[lesson.unitIndex];
  const words = lesson.unitWords || (unit && unit.words);
  if (!unit || !words) return null;
  const qs = lesson.qs.map(q => {
    const wi = words.indexOf(q.word);
    return wi < 0 ? '' : `${q.kind}:${wi}`;
  }).filter(Boolean);
  if (!qs.length) return null;
  const snap = {
    m: 'l', l: store.lang, u: unit.id, i: lesson.i,
    h: lesson.hearts, r: lesson.right, w: lesson.wrong, q: qs,
    ...(lesson.token ? { t: lesson.token } : {}),
    ...(lesson.traces ? { tr: lesson.traces } : {}),
    ...(lesson.tracedExtra ? { tx: lesson.tracedExtra } : {}),
    a: Object.keys(lesson.first || {}).map(k => [Number(k), String(lesson.first[k]).slice(0, 300)])
  };
  if (unit.review) {
    const refs = reviewRefs({ words });
    if (!refs) return null;
    snap.rw = refs;
  }
  return snap;
}

function resumeLesson(snap) {
  if (!snap) return false;
  if (snap.m === 'p') return resumePlacement(snap);
  if (!snap.u) return false;
  // A checked lesson needs its worker ticket; an old snapshot cannot pay out.
  if (SAVE_API && !snap.t) return false;
  const key = snap.l && langs[snap.l] ? snap.l : store.lang;
  store.lang = key;
  const list = courseUnits();
  const idx = list.findIndex(u => u.id === snap.u);
  if (idx < 0 || !isOpen(idx)) return false;
  let unit = list[idx];
  if (unit.review) {
    // Review pools are random; rebuild the exact words the ticket was issued for.
    const refs = Array.isArray(snap.rw) ? snap.rw : [];
    const all = units();
    const words = refs.map(ref => {
      if (!Array.isArray(ref) || ref.length !== 2) return null;
      const u = all.find(x => x.id === ref[0]);
      return u && u.words[ref[1]] ? u.words[ref[1]] : null;
    }).filter(Boolean);
    if (words.length < 4) return false;
    unit = { ...unit, words };
  }
  const qs = (Array.isArray(snap.q) ? snap.q : [])
    .map(tok => {
      const m = /^(tr2en|hear|en2tr|listen|type|trace):(\d+)$/.exec(String(tok));
      const w = m ? unit.words[Number(m[2])] : null;
      return w ? makeQuestion(m[1], w, unit.words) : null;
    })
    .filter(Boolean);
  if (qs.length < 4) return false;
  lessonStartedAt = Date.now();
  newLesson('lesson', qs, idx, snap.t, unit.words);
  lesson.i = Math.min(Math.max(0, Number(snap.i) || 0), qs.length - 1);
  lesson.hearts = Math.max(1, Math.min(maxHearts, Number(snap.h) || maxHearts));
  lesson.right = Number(snap.r) || 0;
  lesson.wrong = Number(snap.w) || 0;
  lesson.traces = Math.max(0, Math.min(10, Number(snap.tr) || 0));
  lesson.tracedExtra = Math.max(0, Math.min(200, Number(snap.tx) || 0));
  (Array.isArray(snap.a) ? snap.a : []).forEach(row => {
    if (Array.isArray(row) && row.length === 2) lesson.first[row[0]] = String(row[1]).slice(0, 300);
  });
  lesson.picked = null;
  lesson.typed = '';
  lesson.checked = false;
  setHash('/' + key + '/' + unit.id);
  render();
  return true;
}
function startPlacement() {
  if (!user) return;
  newLesson('placement', buildPlacement(), -1);
}

function resumePlacement(snap) {
  if (!user) return false;
  const list = units();
  const qs = (Array.isArray(snap.q) ? snap.q : [])
    .map(tok => {
      const m = /^(tr2en|hear|en2tr|listen|type):(\d+):(\d+)$/.exec(String(tok));
      if (!m) return null;
      const unit = list[Number(m[2])];
      const w = unit && unit.words[Number(m[3])];
      if (!w) return null;
      const q = makeQuestion(m[1], w, unit.words);
      q.unitIndex = Number(m[2]);
      return q;
    })
    .filter(Boolean);
  if (qs.length < 4) return false;
  newLesson('placement', qs, -1);
  lesson.i = Math.min(Math.max(0, Number(snap.i) || 0), qs.length - 1);
  lesson.right = Number(snap.r) || 0;
  lesson.wrong = Number(snap.w) || 0;
  (Array.isArray(snap.res) ? snap.res : []).forEach(r => {
    if (!Array.isArray(r)) return;
    lesson.results[Number(r[0])] = { c: Number(r[1]) || 0, t: Number(r[2]) || 0 };
  });
  render();
  return true;
}

function check() {
  const q = cur();
  if (q.kind === 'trace') return;   // drawing is submitted by the quiz
  const retry = !!q.retry;
  let ok;
  if (isChoice(q)) {
    if (lesson.picked === null) return;
    ok = lesson.picked === q.answer;
  } else {
    if (!lesson.typed.trim()) return;
    ok = matches(lesson.typed, q.accept);
  }
  if (!retry && lesson.first[lesson.i] === undefined) {
    lesson.first[lesson.i] = isChoice(q) ? lesson.picked : lesson.typed;
  }
  lesson.checked = true;
  lesson.correct = ok;
  if (retry) {
    // A retried question still gives feedback, but only the first answer can
    // pay XP, and it does not cost another heart.
  } else if (ok) lesson.right++;
  else {
    lesson.wrong++;
    if (lesson.mode === 'lesson') {
      lesson.hearts--;
      if (lesson.requeued < 4) { lesson.qs.push({ ...q, retry: true }); lesson.requeued++; }
    }
  }
  if (lesson.mode === 'placement') {
    const r = lesson.results[q.unitIndex] || (lesson.results[q.unitIndex] = { c: 0, t: 0 });
    r.t++;
    if (ok) r.c++;
  }
  const s = store.settings;
  if (s.autoPlay && s.voiceOn && !['listen', 'hear'].includes(q.kind)) speak(q.word.t);
  persist();   // autosave every answer, so a reload resumes here
  render();
}

/* The drawing quiz finished (or the player skipped it). A completed trace is
   worth its own small bonus; the worker records it when the lesson finishes. */
function answerTrace(done) {
  if (!lesson || view !== 'lesson' || lesson.checked) return;
  const q = cur();
  if (!q || q.kind !== 'trace') return;
  lesson.first[lesson.i] = done ? '1' : '0';
  if (done) lesson.traces = (lesson.traces || 0) + 1;
  lesson.checked = true;
  lesson.correct = !!done;
  persist();
  render();
}

function next() {
  if (lesson.mode === 'lesson' && lesson.hearts <= 0) { view = 'failed'; render(); pushActivity(); return; }
  lesson.i++;
  lesson.picked = null;
  lesson.typed = '';
  lesson.checked = false;
  lesson.hint = false;
  lesson.trace = false;
  lesson.traceDone = false;
  if (lesson.i >= lesson.qs.length) {
    if (lesson.mode === 'placement') finishPlacement(); else finishLesson();
    return;
  }
  persist();
  render();
}

async function finishLesson() {
  if (!lesson || lesson.finishing) return;
  const list = courseUnits();
  const u = list[lesson.unitIndex];
  const nx = list[lesson.unitIndex + 1];
  const p = prog();
  const was = p.done[u.id] || 0;
  let gained = 0;
  let right = lesson.right;

  if (lesson.token && SAVE_API && rotur && typeof rotur.fetch === 'function') {
    lesson.finishing = true;
    view = 'done';
    info = { pending: true, unlocked: '' };
    render();
    // Retried questions are appended for practice; only the ten issued ones
    // are graded, and only their first answers count.
    const answers = lesson.qs.slice(0, lessonLength)
      .map((q, i) => [i, lesson.first[i] === undefined ? '' : lesson.first[i]]);
    const payload = { token: lesson.token, answers, tracedExtra: lesson.tracedExtra || 0 };
    if (store.proof) payload.proof = store.proof;
    else if (lastSealed) payload.legacySealed = lastSealed;
    try {
      const body = await postLesson('/lesson/finish', payload);
      if (typeof body.proof !== 'string' || !Number.isFinite(body.xp)) {
        throw new Error('the lesson service did not return an XP proof');
      }
      store.proof = body.proof;
      store.xp = body.xp;
      const tracedBefore = store.traced || 0;
      store.traced = Math.max(0, Number(body.traced) || 0);
      recordTraced(Math.max(0, store.traced - tracedBefore));
      gained = Math.max(0, Number(body.gained) || 0);
      right = Math.max(0, Number(body.right) || 0);
      info.traces = Math.max(0, Number(body.traces) || 0);
      recordXp(gained);
    } catch (e) {
      lesson.finishing = false;
      info = {
        error: e && e.code === 'lesson_expired'
          ? 'This lesson ticket expired. Start the unit again to earn its XP.'
          : e && e.code === 'xp_changed'
            ? 'Your XP changed on another device, so this lesson could not be added. Start it again.'
            : 'The lesson could not record its XP. Retry now, or go back; your answers are still here.'
      };
      render();
      return;
    }
  } else {
    gained = lesson.right * 10 + (lesson.traces || 0) * 5;
    right = lesson.right;
    info.traces = lesson.traces || 0;
    const tracedAdded = (lesson.traces || 0) + Math.min(20, lesson.tracedExtra || 0);
    store.traced = (store.traced || 0) + tracedAdded;
    recordTraced(tracedAdded);
    addXp(gained);
  }

  store.practiced = (store.practiced || 0) + 1;
  p.done[u.id] = was + 1;
  if (store.lastDay !== today()) {
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    store.streak = store.lastDay === y ? store.streak + 1 : 1;
    store.lastDay = today();
  }
  persist();
  info = { gained, right, traces: info.traces || 0, unlocked: !was && nx && !u.review && !nx.review ? nx.title : '' };
  view = 'done';
  render();
  pushActivity();
}

function finishPlacement() {
  const list = units();
  let start = list.length;
  for (let i = 0; i < list.length; i++) {
    const r = lesson.results[i];
    if (r && r.c < r.t) { start = i; break; }
  }
  const p = prog();
  for (let i = 0; i < start; i++) p.done[list[i].id] = Math.max(p.done[list[i].id] || 0, 1);
  p.placed = true;
  persist();
  info = { score: lesson.right, total: lesson.qs.length, start };
  view = 'placed';
  render();
  pushActivity();
}

function go(v) {
  if (ttsOk) speechSynthesis.cancel();
  view = v;
  lesson = null;
  resetArm = false;
  startError = '';
  setHash('/' + store.lang);
  render();
  pushActivity();
}

function saveChip() {
  const map = {
    idle: ['cloud', 'Not saved yet'],
    loading: ['cloud', 'Loading'],
    saving: ['cloud', 'Saving'],
    saved: ['check', 'Saved'],
    plain: ['alert-triangle', 'Unencrypted'],
    rejected: ['shield-alert', 'Save blocked'],
    error: ['alert-triangle', 'Not saved']
  };
  const [ic, label] = map[saveState] || map.idle;
  return `<span class="sand-chip save-${esc(saveState)}">${icon(ic)} ${label}</span>`;
}

function chips() {
  return `<div class="row">
    <span class="sand-chip">${icon('flame')} ${store.streak}</span>
    <span class="sand-chip">${icon('zap')} ${store.xp} XP</span>
    <span class="sand-chip" title="${store.traced || 0} characters traced">${icon('pen-tool')} ${store.traced || 0} traced</span>
    ${saveChip()}
  </div>`;
}

function langStats(key) {
  const list = langs[key].units;
  const done = (store.progress[key] && store.progress[key].done) || {};
  const complete = list.filter(u => (done[u.id] || 0) > 0).length;
  return { complete, total: list.length, pct: Math.round((complete / list.length) * 100) };
}

function renderHome() {
  const p = prog();
  const list = courseUnits();
  const base = units();
  const stats = langStats(store.lang);
  const seg = Object.keys(langs).map(k => {
    const s = langStats(k);
    return `<button class="sand-segmented-item ${k === store.lang ? 'active' : ''}" data-act="lang" data-v="${k}">
      ${langs[k].name}
      <span class="tabbar"><span style="width:${s.pct}%"></span></span>
    </button>`;
  }).join('');
  const words = base.reduce((n, u) => n + u.words.length, 0);
  const days = last7();
  const dayMax = Math.max(1, ...days.map(d => d.xp));
  const dayTotal = days.reduce((n, d) => n + d.xp, 0);
  const todayKey = dayKey();
  const weekCard = `<div class="sand-card week">
    <div class="row">
      <p class="grow">Your last 7 days</p>
      <p class="muted">${dayTotal} XP</p>
    </div>
    <div class="week-bars">${days.map(d => `<div class="week-col ${d.key === todayKey ? 'today' : ''}" role="img" aria-label="${d.key}: ${d.xp} XP" title="${d.key}: ${d.xp} XP">
      <span class="week-val" aria-hidden="true">${d.xp || ''}</span>
      <span class="week-bar ${d.xp ? '' : 'off'}" aria-hidden="true" style="height:${Math.max(3, Math.round((d.xp / dayMax) * 44))}px"></span>
      <span class="week-day" aria-hidden="true">${d.label}</span>
    </div>`).join('')}</div>
  </div>`;
  const placement = p.placed
    ? ''
    : `<div class="sand-card unit">
        <div class="grow"><h3>Find your level</h3><p class="muted">A short test sets where you start.</p></div>
        <button class="sand-btn sand-btn--primary" data-act="placement">${icon('target')} Test</button>
      </div>`;
  const path = list.map((u, i) => {
    const open = isOpen(i);
    const n = p.done[u.id] || 0;
    const state = !open ? 'locked' : n ? 'done' : 'open';
    const num = list.slice(0, i + 1).filter(x => !x.review).length;
    const node = state === 'locked' ? icon('lock') : u.review ? icon('shuffle') : state === 'done' ? icon('check') : num;
    const noun = isCode() ? 'items' : 'words';
    const label = u.review ? 'Review' : n ? 'Practice' : 'Start';
    return `<div class="sand-card unit ${state}">
      <div class="node">${node}</div>
      <div class="grow"><h3>${esc(u.title)}</h3><p class="muted">${esc(u.desc)} - ${u.words.length} ${noun}${n ? ` - done ${n}x` : ''}</p></div>
      <button class="sand-btn ${state === 'open' ? 'sand-btn--primary' : ''}" data-act="start" data-v="${i}" ${open ? '' : 'disabled'}>${label}</button>
    </div>`;
  }).join('');
  return `
    <div class="top">
      <div class="brand">${logo}<h1 class="title">lern</h1></div>
      <div class="row">
        ${user ? `<button class="sand-btn avatar-btn" data-act="settings" aria-label="${esc(user.username ? '@' + user.username : 'Account')}">
          ${user.avatar ? `<img class="avatar" src="${esc(user.avatar)}" alt="">` : `<span class="avatar avatar-fb">${icon('user')}</span>`}
        </button>` : ''}
        <button class="sand-btn" data-act="settings" aria-label="Settings">${icon('settings')}</button>
      </div>
    </div>
    <div class="langs"><div class="sand-segmented">${seg}</div></div>
    ${chips()}
    ${startError ? `<div class="sand-alert sand-alert-error">${esc(startError)}</div>` : ''}
    <div class="sand-card progress">
      <div class="row">
        <p class="grow">${langs[store.lang].label} progress</p>
        <p class="muted">${stats.complete} / ${stats.total} units complete</p>
      </div>
      <div class="bar"><div style="width:${stats.pct}%"></div></div>
      <p class="muted">${base.length} units, ${words} ${isCode() ? 'items' : 'words'}</p>
    </div>
    ${weekCard}
    <div class="sand-card unit">
      <div class="grow">
        <h3>Friends this week</h3>
        <p class="muted">${store.weekXp || 0} XP and ${store.weekTraced || 0} traced this week - compare with your Rotur friends</p>
      </div>
      <button class="sand-btn" data-act="friends">${icon('users')} Open</button>
    </div>
    ${placement}
    <div class="grid">${path}</div>
    ${p.placed ? `<div class="push"><button class="sand-btn sand-btn--ghost sand-btn--sm" data-act="placement">${icon('target')} Retake placement</button></div>` : ''}`;
}

function speakRow(big) {
  if (!ttsOk || isCode() || !store.settings.voiceOn) return '';
  const size = big ? 'sand-btn--lg' : 'sand-btn--sm';
  return `<div class="audio">
    <button class="sand-btn sand-btn--primary ${size}" data-act="speak">${icon('volume-2')} Play</button>
    <button class="sand-btn ${size}" data-act="speakSlow">${icon('turtle')} Slow</button>
  </div>`;
}

function reveal(w) {
  const withPron = !isCode() && (langs[store.lang].roman || store.settings.showPron);
  const reading = w.kana || w.p;
  if (!withPron || !reading) return `${w.t} - ${w.en}`;
  return `${w.t} (${reading}) - ${w.en}`;
}

/* ---- Stroke order -------------------------------------------------------
   For a single Han character the hint is the real stroke order, drawn by
   Hanzi Writer from the Make Me a Hanzi data. The library and the per-
   character data load from jsDelivr, and only when a hint is opened. */

const STROKE_SRC = 'https://cdn.jsdelivr.net/npm/hanzi-writer@3.7.3/dist/hanzi-writer.min.js';
const HANZI = /^[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]$/;
let strokeLoad = null;
let strokeSeq = 0;

function canAnimate(w) { return !!w.hint && HANZI.test(w.t); }

function prefersReducedMotion() {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function loadStrokes() {
  if (typeof window !== 'undefined' && window.HanziWriter) return Promise.resolve(window.HanziWriter);
  if (strokeLoad) return strokeLoad;
  strokeLoad = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = STROKE_SRC;
    s.async = true;
    s.onload = () => (window.HanziWriter ? resolve(window.HanziWriter) : reject(new Error('no Hanzi Writer')));
    s.onerror = () => reject(new Error('stroke data did not load'));
    document.head.appendChild(s);
  });
  return strokeLoad;
}

async function mountStrokes() {
  if (view !== 'lesson' || !lesson) return;
  const q = cur();
  if (!lesson.hint && (!q || q.kind !== 'trace' || lesson.checked)) return;
  if (typeof document.querySelectorAll !== 'function') return;
  const boxes = Array.prototype.slice.call(document.querySelectorAll('[data-hanzi]'));
  if (!boxes.length) return;
  const seq = ++strokeSeq;
  let lib;
  try {
    lib = await loadStrokes();
  } catch (e) {
    if (seq === strokeSeq) {
      boxes.forEach(box => { box.innerHTML = '<p class="muted center">Stroke order needs a connection.</p>'; });
    }
    return;
  }
  if (seq !== strokeSeq) return;
  const drawing = cur();
  const traceQuestion = !!drawing && drawing.kind === 'trace' && !lesson.checked;
  const tracing = (traceQuestion || (!!lesson.trace && !traceQuestion)) && boxes.length === 1;
  boxes.forEach((box, n) => {
    const char = box.getAttribute('data-hanzi');
    if (!char) return;
    box.innerHTML = '';
    try {
      const writer = lib.create(box, char, {
        width: 132, height: 132, padding: 8, showOutline: true,
        strokeColor: '#efbcd5', radicalColor: '#9ad0c2',
        strokeAnimationSpeed: 0.9, delayBetweenStrokes: 130,
        drawingWidth: 5, drawingColor: '#efbcd5', drawingFadeDuration: 400
      });
      if (tracing && typeof writer.quiz === 'function') {
        traceCharacter(writer, traceQuestion ? () => answerTrace(true) : () => {
          if (lesson && lesson.mode === 'lesson') {
            lesson.tracedExtra = Math.min(200, (lesson.tracedExtra || 0) + 1);
            persist();
          }
        });
      } else if (prefersReducedMotion() && typeof writer.showCharacter === 'function') {
        writer.showCharacter();
      } else {
        setTimeout(() => writer.animateCharacter(), n * 400);
      }
    } catch (e) {
      box.innerHTML = '<p class="muted center">Stroke order is unavailable for this character.</p>';
    }
  });
}

/* Hands the character over to Hanzi Writer's quiz: draw each stroke in order,
   it checks where the stroke starts and ends. */
function traceCharacter(writer, onComplete) {
  const status = document.getElementById('trace-status');
  const say = msg => { if (status) status.textContent = msg; };
  try {
    writer.quiz({
      leniency: 1.2,
      showHintAfterMisses: 2,
      highlightOnComplete: true,
      onMistake: () => say('Not quite - that stroke starts somewhere else. Try again.'),
      onComplete: summary => {
        const misses = summary && Number(summary.totalMistakes) || 0;
        say(misses
          ? `Traced with ${misses} slip${misses === 1 ? '' : 's'}. Trace it again to polish it.`
          : 'Every stroke in the right order. Nice.');
        if (lesson) lesson.traceDone = true;
        if (onComplete) onComplete(summary);
      }
    });
  } catch (e) {
    say('Tracing is unavailable for this character; watch the animation instead.');
  }
}

function renderLesson() {
  const q = cur();
  const code = isCode();
  const showPron = store.settings.showPron && lesson.mode === 'lesson' && !code;
  const pct = Math.round((lesson.i / lesson.qs.length) * 100);
  const chip = lesson.mode === 'lesson'
    ? `<span class="sand-chip">${icon('heart')} ${lesson.hearts}</span>`
    : `<span class="sand-chip">Placement</span>`;
  const w = q.word;
  const bigCls = code ? 'big mono' : 'big';
  let head = '';
  if (q.kind === 'trace') head = `<div class="big">${esc(w.en)}</div>`;
  else if (q.kind === 'tr2en') head = `<div class="${bigCls}">${esc(w.t)}</div>${showPron && (w.kana || w.p) ? `<p class="muted center">${esc(w.kana || w.p)}</p>` : ''}${lesson.mode === 'lesson' ? speakRow(false) : ''}`;
  else if (q.kind === 'en2tr') head = `<div class="big">${esc(w.en)}</div>`;
  else if (q.kind === 'type') head = `<div class="big">${esc(langs[store.lang].roman ? w.t : w.en)}</div>`;
  else head = speakRow(true) || `<p class="muted center">Audio is off. Enable voice in settings.</p>`;

  let body = '';
  if (q.kind === 'trace') {
    body = lesson.checked
      ? `<div class="sand-card center"><div class="big">${esc(w.t)}</div><p class="muted">${lesson.correct ? 'Traced - +5 XP.' : 'Skipped - no trace bonus.'}</p></div>`
      : `<div class="sand-card strokes-card">
          <div class="strokes strokes--trace" data-hanzi="${esc(w.t)}" role="img" aria-label="Trace ${esc(w.t)}"><p class="muted center">Loading stroke order...</p></div>
          ${w.hint ? `<p class="muted center">${esc(w.hint)}</p>` : ''}
          <p class="muted center" id="trace-status">Draw each stroke in order, starting where it begins.</p>
        </div>`;
  } else if (isChoice(q)) {
    body = `<div class="grid">${q.opts.map(o => {
      let cls = 'sand-btn choice' + (code && q.kind === 'en2tr' ? ' mono' : '');
      if (lesson.checked) {
        if (o.value === q.answer) cls += ' ok';
        else if (o.value === lesson.picked) cls += ' bad';
      } else if (o.value === lesson.picked) cls += ' sel';
      const sub = showPron && o.sub ? `<span class="muted">${esc(o.sub)}</span>` : '';
      return `<button class="${cls}" data-act="pick" data-v="${esc(o.value)}"><span>${esc(o.value)}</span>${sub}</button>`;
    }).join('')}</div>`;
  } else {
    body = `<input class="sand-input ${code ? 'mono' : ''}" id="typed" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type here" value="${esc(lesson.typed)}" ${lesson.checked ? 'readonly' : ''}>`;
  }

  let feedback = '';
  if (lesson.checked) {
    if (q.kind === 'trace') {
      feedback = lesson.correct
        ? `<div class="sand-alert sand-alert-success">Traced ${esc(w.t)} - +5 XP</div>`
        : `<div class="sand-alert sand-alert-info">Skipped - no trace bonus for this one.</div>`;
    } else {
      feedback = lesson.correct
        ? `<div class="sand-alert sand-alert-success">Correct - ${esc(reveal(w))}</div>`
        : `<div class="sand-alert sand-alert-error">Answer: ${esc(reveal(w))}</div>`;
    }
  }

  return `
    <div class="top">
      <button class="sand-btn sand-btn--ghost sand-btn--sm" data-act="home" aria-label="Quit">${icon('x')}</button>
      <div class="bar"><div style="width:${pct}%"></div></div>
      ${chip}
    </div>
    <p class="muted">${esc(q.prompt)}</p>
    <div class="sand-card">${head}</div>
    ${w.hint && q.kind !== 'trace' ? (lesson.hint
      ? `<div class="sand-card strokes-card">
          ${canAnimate(w) ? `<div class="strokes ${lesson.trace ? 'strokes--trace' : ''}" data-hanzi="${esc(w.t)}" role="img" aria-label="${lesson.trace ? 'Trace' : 'Stroke order for'} ${esc(w.t)}"><p class="muted center">Loading stroke order...</p></div>` : ''}
          <p class="muted center">${esc(w.hint)}</p>
          ${canAnimate(w) ? (lesson.trace
            ? `<p class="muted center" id="trace-status">Draw each stroke in order, starting where it begins.</p>
               <button class="sand-btn sand-btn--ghost sand-btn--sm" data-act="hint">${icon('play')} Watch again</button>`
            : `<div class="strokes-actions">
                 <button class="sand-btn sand-btn--primary sand-btn--sm" data-act="trace">${icon('pencil')} Trace it</button>
                 <button class="sand-btn sand-btn--ghost sand-btn--sm" data-act="hint">${icon('rotate-ccw')} Play again</button>
               </div>`) : ''}
        </div>`
      : `<button class="sand-btn sand-btn--ghost sand-btn--sm" data-act="hint">${icon('pen-tool')} ${canAnimate(w) ? 'Show stroke order' : 'Show hint'}</button>`) : ''}
    ${body}
    ${feedback}
    <div class="push">
      ${lesson.checked
        ? `<button class="sand-btn sand-btn--primary sand-btn--full" data-act="next">Continue</button>`
        : q.kind === 'trace'
          ? `<button class="sand-btn sand-btn--ghost sand-btn--full" data-act="skipTrace">Skip tracing</button>`
          : `<button class="sand-btn sand-btn--primary sand-btn--full" data-act="check">Check</button>`}
    </div>`;
}

function renderDone() {
  if (info.pending) {
    return `
      <div class="top"><h2>Lesson complete</h2>${chips()}</div>
      <div class="sand-card center"><p class="muted">Recording your XP with the lesson service...</p></div>`;
  }
  if (info.error) {
    return `
      <div class="top"><h2>Lesson complete</h2>${chips()}</div>
      <div class="sand-alert sand-alert-error">${esc(info.error)}</div>
      <div class="push grid">
        <button class="sand-btn sand-btn--primary sand-btn--full" data-act="finish">Retry recording</button>
        <button class="sand-btn sand-btn--full" data-act="home">Back to course</button>
      </div>`;
  }
  return `
    <div class="top"><h2>Lesson complete</h2>${chips()}</div>
    <div class="sand-card center">
      <div class="big">+${info.gained} XP</div>
      <p class="muted">${info.right} correct${info.traces ? `, ${info.traces} traced` : ''}, ${lesson.wrong} wrong</p>
    </div>
    ${info.unlocked ? `<div class="sand-alert sand-alert-info">Unlocked: ${esc(info.unlocked)}</div>` : ''}
    <div class="push grid">
      <button class="sand-btn sand-btn--primary sand-btn--full" data-act="start" data-v="${lesson.unitIndex}">Practice again</button>
      <button class="sand-btn sand-btn--full" data-act="home">Back to course</button>
    </div>`;
}

function renderFailed() {
  return `
    <div class="top"><h2>Out of hearts</h2></div>
    <div class="sand-alert sand-alert-error">Too many mistakes. Try the lesson again.</div>
    <div class="push grid">
      <button class="sand-btn sand-btn--primary sand-btn--full" data-act="start" data-v="${lesson.unitIndex}">Try again</button>
      <button class="sand-btn sand-btn--full" data-act="home">Back to course</button>
    </div>`;
}

function renderPlaced() {
  const list = units();
  const text = info.start >= list.length
    ? 'You tested out of every unit.'
    : `Starting at unit ${info.start + 1}: ${list[info.start].title}`;
  return `
    <div class="top"><h2>Placement result</h2></div>
    <div class="sand-card center">
      <div class="big">${info.score} / ${info.total}</div>
      <p class="muted">${esc(text)}</p>
    </div>
    <div class="push">
      <button class="sand-btn sand-btn--primary sand-btn--full" data-act="home">Go to course</button>
    </div>`;
}

/* ---- Friends this week --------------------------------------------------
   Weekly XP is published in the lern activity card. Friends' cards are read
   from the public status route, so this needs no extra permissions. */

let friendsState = { status: 'idle', rows: [], error: '' };

function friendWeek(act) {
  if (!act) return null;
  if (act.lern && typeof act.lern.week === 'number') return act.lern.week;
  const m = /(\d+)\s*XP this week/.exec(act.status || '');
  return m ? Number(m[1]) : null;
}

function friendTraced(act) {
  if (!act) return null;
  const n = act.lern && Number(act.lern.week_traced);
  if (Number.isFinite(n)) return n;
  const m = /(\d+)\s*traced this week/.exec(act.status || '');
  return m ? Number(m[1]) : null;
}

async function liveStatus(name) {
  if (rotur && rotur.status && typeof rotur.status.get === 'function') {
    try { return await rotur.status.get(name); } catch (e) {}
  }
  try {
    const res = await fetch('https://api.rotur.dev/v3/status/live?name=' + encodeURIComponent(name));
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    return null;
  }
}

async function loadFriends() {
  if (!rotur || !user) return;
  if (!rotur.friends || typeof rotur.friends.list !== 'function') {
    friendsState = { status: 'error', rows: [], error: 'This Rotur SDK build has no friends API.' };
    if (view === 'friends') render();
    return;
  }
  friendsState = { status: 'loading', rows: friendsState.rows, error: '' };
  if (view === 'friends') render();
  let list = [];
  try {
    const res = await rotur.friends.list();
    list = (res && (res.friends || res)) || [];
    if (!Array.isArray(list)) list = [];
  } catch (e) {
    friendsState = { status: 'error', rows: [], error: 'Could not load your Rotur friends.' };
    if (view === 'friends') render();
    return;
  }
  const rows = list.slice(0, 12)
    .map(f => ({ name: f.username || f.name, avatar: f.avatar || '', week: null, weekTraced: null, unit: '' }))
    .filter(f => f.name);
  friendsState = { status: 'ready', rows, error: '' };
  if (view === 'friends') render();
  await Promise.all(rows.map(async r => {
    const live = await liveStatus(r.name);
    const act = live && (live.activities || []).find(a => a && a.id === 'lern');
    r.week = friendWeek(act);
    r.weekTraced = friendTraced(act);
    r.unit = (act && act.details) || '';
    r.days = act && act.lern && Array.isArray(act.lern.days) && act.lern.days.length === 7
      ? act.lern.days.map(Number) : null;
  }));
  rows.sort((a, b) => (b.week === null ? -1 : b.week) - (a.week === null ? -1 : a.week));
  if (view === 'friends') render();
}

function openFriends() {
  if (!user) return;
  view = 'friends';
  setHash('/' + store.lang);
  render();
  loadFriends();
}

function renderFriends() {
  if (!user) return renderLogin();
  const me = {
    name: user.username || user.name || 'you',
    avatar: user.avatar || '',
    week: store.weekXp || 0,
    weekTraced: store.weekTraced || 0,
    unit: '',
    me: true
  };
  const rows = [...friendsState.rows, me]
    .sort((a, b) => (b.week === null ? -1 : b.week) - (a.week === null ? -1 : a.week));
  const maxWeek = Math.max(1, ...rows.map(r => (r.week === null ? 0 : r.week)));
  const maxDay = Math.max(1, ...rows.reduce((all, r) => all.concat(r.days || [0]), []));
  const spark = days => `<div class="spark">${(days || [0, 0, 0, 0, 0, 0, 0]).map(v =>
    `<span class="${v ? '' : 'off'}" style="height:${Math.max(2, Math.round(((v || 0) / maxDay) * 24))}px"></span>`
  ).join('')}</div>`;
  const body = friendsState.status === 'error'
    ? `<div class="sand-alert sand-alert-error">${esc(friendsState.error)}</div>`
    : friendsState.status === 'loading' && !friendsState.rows.length
      ? `<p class="muted center">Looking up your friends...</p>`
      : friendsState.rows.length
        ? ''
        : `<div class="sand-card center"><p class="muted">No Rotur friends yet. Add some on rotur.dev and their weekly lern XP shows up here.</p></div>`;
  const list = rows.map(r => `<div class="sand-card unit ${r.me ? 'done' : ''}">
      ${r.avatar
        ? `<img class="avatar" src="${esc(r.avatar)}" alt="">`
        : `<span class="avatar avatar-fb">${icon('user')}</span>`}
      <div class="grow">
        <div class="row">
          <h3 class="grow">${esc(r.name)}${r.me ? ' (you)' : ''}</h3>
          <span class="muted">${r.week === null ? '-' : r.week} XP</span>
        </div>
        ${r.days ? spark(r.days) : `<div class="bar chart"><div style="width:${Math.round(((r.week || 0) / maxWeek) * 100)}%"></div></div>`}
        <p class="muted">${r.weekTraced ? `${r.weekTraced} traced this week - ` : ''}${r.unit ? esc(r.unit) : r.week === null ? 'No lern activity right now' : 'Practising on lern'}</p>
      </div>
    </div>`).join('');
  return `
    <div class="top">
      <button class="sand-btn sand-btn--ghost sand-btn--sm" data-act="home">${icon('arrow-left')} Back</button>
      <h2>Friends this week</h2>
      <button class="sand-btn sand-btn--ghost sand-btn--sm" data-act="friends" aria-label="Refresh">${icon('refresh-cw')}</button>
    </div>
    ${body}
    <div class="grid">${list}</div>
    <p class="muted center">Bars are Monday to Sunday. XP and traced characters reset on Monday. Friends need lern open to share a number.</p>`;
}

function renderLogin() {
  return `
    <div class="top"><div class="brand">${logo}<h1 class="title">lern</h1></div></div>
    <div class="sand-card center grid">
      <h2>Sign in to learn</h2>
      <p class="muted">Your XP, streak and lesson progress are kept on your Rotur account, so they follow you to any device.</p>
    </div>
    ${authError ? `<div class="sand-alert sand-alert-error">${esc(authError)}</div>` : ''}
    <div class="push grid">
      <button class="sand-btn sand-btn--primary sand-btn--full" data-act="signin" ${signingIn ? 'disabled' : ''}>
        ${icon('log-in')} ${signingIn ? 'Waiting for Rotur...' : 'Sign in with Rotur'}
      </button>
      <p class="muted center">lern needs a Rotur account to store progress. Nothing can be played without one.</p>
    </div>`;
}

function renderOffline() {
  return `
    <div class="top"><div class="brand">${logo}<h1 class="title">lern</h1></div></div>
    <div class="sand-card center grid">
      <h2>Sign-in is unavailable</h2>
      <p class="muted">lern needs Rotur to sign you in and save your progress, and the Rotur SDK did not load.</p>
    </div>
    <div class="push grid">
      <button class="sand-btn sand-btn--primary sand-btn--full" data-act="retry">${icon('refresh-cw')} Try again</button>
    </div>`;
}

function renderAccount() {
  const name = user.name || user.username || 'Rotur account';
  const avatar = user.avatar
    ? `<img class="avatar" src="${esc(user.avatar)}" alt="">`
    : `<div class="avatar"></div>`;
  return `<div class="sand-card grid">
    <div class="row">
      ${avatar}
      <div class="grow">
        <p>${esc(name)}</p>
        <p class="muted">@${esc(user.username || '')} - ${esc(saveStatusText())}</p>
        <p class="muted">${esc(presenceText())}</p>
      </div>
    </div>
    <div class="row">
      <button class="sand-btn sand-btn--sm grow" data-act="sync">${icon('refresh-cw')} Save now</button>
      <button class="sand-btn sand-btn--ghost sand-btn--sm grow" data-act="signout">${icon('log-out')} Sign out</button>
    </div>
  </div>`;
}

function boot() {
  const Ctor = typeof window.Rotur === 'function' ? window.Rotur : (window.Rotur && window.Rotur.Rotur);
  if (!Ctor) {
    view = 'offline';
    render();
    return;
  }
  try {
    rotur = new Ctor({ app: APP_ID });
  } catch (e) {
    view = 'offline';
    render();
    return;
  }
  rotur.onChange(next => { signInChanged(next); });
  if (rotur.user) signInChanged(rotur.user);
  else { view = 'login'; render(); }
}

function switchRow(key, label, desc) {
  const on = store.settings[key];
  return `<div class="setrow">
    <div class="grow"><p>${label}</p><p class="muted">${desc}</p></div>
    <button class="sand-switch ${on ? 'on' : ''}" role="switch" aria-checked="${on}" data-act="toggle" data-v="${key}"></button>
  </div>`;
}

function renderSettings() {
  if (!user) return renderLogin();
  const s = store.settings;
  const rates = [[0.7, 'Slow'], [1, 'Normal'], [1.25, 'Fast']].map(([v, l]) =>
    `<button class="sand-segmented-item ${s.rate === v ? 'active' : ''}" data-act="rate" data-v="${v}">${l}</button>`
  ).join('');
  let status = 'Speech synthesis is not supported in this browser.';
  if (isCode()) status = 'Voice and pronunciation are not used in code courses.';
  else if (ttsOk) {
    const v = findVoice();
    status = v
      ? `Voice found for ${langs[store.lang].label}: ${v.name}`
      : `No ${langs[store.lang].label} voice found. Install a voice such as espeak-ng, then restart the browser.`;
  }
  const test = isCode() ? '' : `<button class="sand-btn" data-act="testVoice">${icon('volume-2')} Test voice</button>`;
  return `
    <div class="top">
      <button class="sand-btn sand-btn--ghost sand-btn--sm" data-act="home">${icon('arrow-left')} Back</button>
      <h2>Settings</h2>
    </div>
    ${renderAccount()}
    <div class="sand-card">
      ${switchRow('showPron', 'Show pronunciation', 'Romaji, pinyin and Korean romanisation, plus respelling for Spanish and German')}
      ${switchRow('voiceOn', 'Voice', 'Play words with speech synthesis')}
      ${switchRow('autoPlay', 'Auto-play audio', 'Speak words when they appear')}
      ${switchRow('listening', 'Listening questions', 'Hear a word, then pick or type it')}
      ${switchRow('publish', 'Show XP on Rotur', 'Puts your XP and streak on your Rotur profile while lern is open')}
      <div class="setrow">
        <div class="grow"><p>Voice speed</p></div>
        <div class="sand-segmented">${rates}</div>
      </div>
    </div>
    <div class="sand-card grid">
      <p class="muted">${esc(status)}</p>
      ${test}
    </div>
    <div class="push">
      <button class="sand-btn ${resetArm ? 'sand-btn--danger' : 'sand-btn--ghost'} sand-btn--sm" data-act="reset">
        ${resetArm ? 'Click again to reset ' + langs[store.lang].label : 'Reset ' + langs[store.lang].label + ' progress'}
      </button>
    </div>`;
}

function icons() {
  if (window.lucide) window.lucide.createIcons({ attrs: { 'stroke-width': 1.75 } });
}

function render() {
  const views = { home: renderHome, lesson: renderLesson, done: renderDone, failed: renderFailed, placed: renderPlaced, settings: renderSettings, friends: renderFriends, login: renderLogin, offline: renderOffline };
  document.getElementById('app').innerHTML = views[view]();
  icons();
  if (view !== 'lesson') return;
  const q = cur();
  const s = store.settings;
  if (!lesson.checked && lesson.spoken !== lesson.i) {
    lesson.spoken = lesson.i;
    const forced = ['listen', 'hear'].includes(q.kind);
    const auto = s.autoPlay && (q.kind === 'tr2en' || (q.kind === 'type' && store.lang === 'ja'));
    if (ttsOk && s.voiceOn && lesson.mode === 'lesson' && (forced || auto)) setTimeout(() => speak(q.word.t), 200);
  }
  if (lesson.hint || (q && q.kind === 'trace')) mountStrokes();
  const t = document.getElementById('typed');
  if (t && !lesson.checked) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); }
}

document.getElementById('app').addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const act = b.dataset.act;
  const v = b.dataset.v;
  if (act === 'home') go('home');
  else if (act === 'settings') go('settings');
  else if (act === 'signin') doSignIn();
  else if (act === 'signout') doSignOut();
  else if (act === 'sync') { saveState = 'saving'; render(); pushCloud(); }
  else if (act === 'friends') openFriends();
  else if (act === 'hint') { lesson.hint = true; lesson.trace = false; render(); }
  else if (act === 'trace') { lesson.hint = true; lesson.trace = true; render(); }
  else if (act === 'skipTrace') answerTrace(false);
  else if (act === 'finish') finishLesson();
  else if (act === 'retry') location.reload();
  else if (act === 'start') startLesson(Number(v));
  else if (act === 'placement') startPlacement();
  else if (act === 'lang') { store.lang = v; persist(); go('home'); }
  else if (act === 'toggle') {
    store.settings[v] = !store.settings[v];
    store.settingsAt = Date.now();
    persist();
    if (v === 'publish') {
      if (store.settings.publish) startPresence(); else stopPresence();
    }
    render();
  }
  else if (act === 'rate') { store.settings.rate = Number(v); store.settingsAt = Date.now(); persist(); render(); }
  else if (act === 'testVoice') speak(langs[store.lang].sample);
  else if (act === 'reset') {
    if (!resetArm) { resetArm = true; render(); return; }
    store.progress[store.lang] = { done: {}, placed: false };
    persist();
    go('home');
  }
  else if (act === 'pick') { if (!lesson.checked) { lesson.picked = v; render(); } }
  else if (act === 'check') check();
  else if (act === 'next') next();
  else if (act === 'speak') speak(cur().word.t);
  else if (act === 'speakSlow') speak(cur().word.t, true);
});

document.getElementById('app').addEventListener('input', e => {
  if (e.target.id === 'typed') lesson.typed = e.target.value;
});

document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || view !== 'lesson') return;
  const el = document.activeElement;
  if (el && el.tagName === 'BUTTON') return;
  if (lesson.checked) next(); else check();
});

boot();
