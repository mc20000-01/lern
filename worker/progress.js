/* Validation for the compact progress string that the page seals.
 *
 * A save is "<lang>-<unit>.<count>|..." followed by "#" and a small JSON blob:
 *
 *   0-0.2|0-3.1|1-r.4#{"v":2,"xp":120,...}
 *
 * The encrypted blob proves it came from the worker, but not that the numbers
 * inside were earned. Anyone signed in can call /seal with their own string, so
 * this module reconciles the numbers before the worker agrees to store them:
 *
 *   - the progress grammar and indices must match the real courses
 *   - XP must be reachable from the lessons ever finished (10 XP per correct
 *     answer, at most 100 XP per lesson) and a multiple of 10
 *   - weekly, daily and streak figures must fit inside the total XP
 *   - the metadata may only contain the fields the page writes
 *
 * That rejects nonsense such as "xp": 9999999 or a completion in a unit that
 * does not exist. It cannot prove a player really answered a question: a
 * consistent save for lessons that were never played still passes. Closing that
 * gap needs the worker to issue the lesson itself; see worker/README.md.
 */

import { COURSE_ORDER, UNIT_COUNTS } from "./courses.js";

export const MAX_XP = 10_000_000;          // a lifetime total no real player reaches
const MAX_UNIT_DONE = 999;                 // plenty for any real practice history
const MAX_STREAK = 36_500;                 // a century of daily practice
const MAX_LESSON_XP = 100;                 // 10 questions, 10 XP each
const MAX_DAYS = 8;                        // the page keeps 7, allow one clock skew

const META_FIELDS = new Set([
  "v", "xp", "practiced", "traced", "proof", "streak", "lastDay", "weekStart",
  "weekXp", "weekTraced", "days", "lang", "settingsAt", "settings", "placed", "lesson", "order",
]);

const SETTINGS = {
  showPron: "boolean",
  voiceOn: "boolean",
  autoPlay: "boolean",
  listening: "boolean",
  publish: "boolean",
  rate: "number",
};

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TOKEN = /^(\d{1,2})-(\d{1,3}|r)\.(\d{1,3})$/;
const LESSON_TOKEN = /^(?:tr2en|hear|en2tr|listen|type|trace):\d{1,3}(?::\d{1,3})?$/;

const isInt = n => Number.isInteger(n);

/* The parsed meta blob, for routes that check signatures outside validateSave. */
export function saveMeta(raw) {
  const cut = String(raw).indexOf("#");
  try {
    const meta = JSON.parse(cut < 0 ? "{}" : String(raw).slice(cut + 1));
    return meta && typeof meta === "object" && !Array.isArray(meta) ? meta : null;
  } catch (e) {
    return null;
  }
}
const isPlain = v => !!v && typeof v === "object" && !Array.isArray(v);
const fail = error => ({ ok: false, error });

function isDate(value) {
  if (typeof value !== "string" || !DATE.test(value)) return false;
  const time = Date.parse(value + "T00:00:00Z");
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
}

function checkLesson(snap, legacy) {
  if (!isPlain(snap)) return "lesson snapshot must be an object";
  if (snap.m !== "l" && snap.m !== "p") return "lesson snapshot has an unknown mode";
  if (!isInt(snap.i) || snap.i < 0 || snap.i > 500) return "lesson position is out of range";
  if (!isInt(snap.r) || snap.r < 0 || !isInt(snap.w) || snap.w < 0) {
    return "lesson score is not a pair of counts";
  }
  if (snap.r > 500 || snap.w > 500) return "lesson score is out of range";
  if (!Array.isArray(snap.q) || snap.q.length < 1 || snap.q.length > 100) {
    return "lesson questions are missing";
  }
  if (!snap.q.every(t => typeof t === "string" && LESSON_TOKEN.test(t))) {
    return "lesson question is malformed";
  }
  if (snap.m === "l") {
    if (typeof snap.l !== "string" || !UNIT_COUNTS[snap.l]) return "lesson language is unknown";
    if (typeof snap.u !== "string" || !/^[A-Za-z0-9_-]{1,40}$/.test(snap.u)) {
      return "lesson unit is malformed";
    }
    if (!isInt(snap.h) || snap.h < 0 || snap.h > 5) return "lesson hearts are out of range";
    if (snap.t === undefined && legacy) {
      // Saved before the worker issued lessons; the page drops it instead of
      // resuming a lesson it cannot finish.
    } else if (typeof snap.t !== "string" || !snap.t || snap.t.length > 6000) {
      return "lesson ticket is missing or malformed";
    }
    if (snap.rw !== undefined) {
      if (!Array.isArray(snap.rw) || snap.rw.length > 24) return "review words are malformed";
      for (const ref of snap.rw) {
        if (!Array.isArray(ref) || ref.length !== 2) return "review word is malformed";
        if (typeof ref[0] !== "string" || !/^[A-Za-z0-9_-]{1,40}$/.test(ref[0])) return "review word is malformed";
        if (!isInt(ref[1]) || ref[1] < 0 || ref[1] > 500) return "review word is malformed";
      }
    }
    if (snap.tr !== undefined && (!isInt(snap.tr) || snap.tr < 0 || snap.tr > 10)) {
      return "lesson trace count is out of range";
    }
    if (snap.tx !== undefined && (!isInt(snap.tx) || snap.tx < 0 || snap.tx > 200)) {
      return "practice trace count is out of range";
    }
    if (snap.a !== undefined) {
      if (!Array.isArray(snap.a) || snap.a.length > 20) return "lesson answers are malformed";
      for (const row of snap.a) {
        if (!Array.isArray(row) || row.length !== 2) return "lesson answers are malformed";
        if (!isInt(row[0]) || row[0] < 0 || row[0] > 19) return "lesson answers are malformed";
        if (typeof row[1] !== "string" || row[1].length > 300) return "lesson answers are malformed";
      }
    }
  } else if (snap.res !== undefined) {
    if (!Array.isArray(snap.res) || snap.res.length > 200) return "lesson results are malformed";
    for (const row of snap.res) {
      if (!Array.isArray(row) || row.length !== 3) return "lesson result is malformed";
      if (!row.every(isInt) || row[0] < 0 || row[1] < 0 || row[2] < 0) {
        return "lesson result is malformed";
      }
    }
  }
  return "";
}

function checkMeta(meta, now, legacy) {
  if (!isPlain(meta)) return { error: "save metadata must be an object" };
  if (meta.v !== 2) return { error: "save version is not supported" };
  for (const key of Object.keys(meta)) {
    if (!META_FIELDS.has(key)) return { error: `unexpected save field "${key}"` };
  }
  // Saves sealed before `practiced` existed get one derived from their XP so
  // they can still be opened and re-sealed in the new shape.
  if (meta.practiced === undefined && legacy) {
    meta = { ...meta, practiced: Math.ceil((Number(meta.xp) || 0) / MAX_LESSON_XP) };
  }

  const order = meta.order === undefined ? COURSE_ORDER : meta.order;
  if (!Array.isArray(order) || order.length < 1 || order.length > COURSE_ORDER.length) {
    return { error: "course order is not a list of courses" };
  }
  const seenCourses = new Set();
  for (const key of order) {
    if (typeof key !== "string" || !UNIT_COUNTS[key]) return { error: "course order names an unknown course" };
    if (seenCourses.has(key)) return { error: "course order repeats a course" };
    seenCourses.add(key);
  }

  if (!isInt(meta.xp) || meta.xp < 0 || meta.xp > MAX_XP) return { error: "xp is not a valid total" };
  if (meta.xp % 10 !== 0) return { error: "xp is not a whole number of answers" };
  // Lifetime finished lessons are never cleared by a progress reset, and each
  // one pays at most 100 XP.
  if (!isInt(meta.practiced) || meta.practiced < 0 || meta.practiced > 1_000_000) {
    return { error: "practised lesson count is out of range" };
  }
  if (meta.xp > meta.practiced * MAX_LESSON_XP) {
    return { error: "xp is higher than the recorded lessons could earn" };
  }
  if (meta.traced !== undefined
    && (!isInt(meta.traced) || meta.traced < 0 || meta.traced > 1_000_000)) {
    return { error: "traced count is out of range" };
  }
  if (meta.proof !== undefined && (typeof meta.proof !== "string" || meta.proof.length > 6000)) {
    return { error: "xp proof is malformed" };
  }

  if (!isInt(meta.weekXp) || meta.weekXp < 0 || meta.weekXp > meta.xp) {
    return { error: "weekly xp does not fit inside total xp" };
  }
  if (meta.weekXp % 10 !== 0) return { error: "weekly xp is not a whole number of answers" };

  if (typeof meta.weekStart !== "string") return { error: "week start must be a date or empty" };
  if (meta.weekStart && !isDate(meta.weekStart)) return { error: "week start is not a date" };
  if (meta.weekXp > 0 && !meta.weekStart) return { error: "weekly xp has no week start" };

  if (meta.weekTraced !== undefined
    && (!isInt(meta.weekTraced) || meta.weekTraced < 0 || meta.weekTraced > 1_000_000)) {
    return { error: "weekly traced count is out of range" };
  }
  if ((meta.weekTraced || 0) > (meta.traced || 0)) {
    return { error: "weekly traced is higher than the lifetime total" };
  }
  if ((meta.weekTraced || 0) > 0 && !meta.weekStart) {
    return { error: "weekly traced has no week start" };
  }

  if (!isPlain(meta.days)) return { error: "daily history must be an object" };
  const days = Object.keys(meta.days);
  if (days.length > MAX_DAYS) return { error: "daily history has too many days" };
  let dayTotal = 0;
  for (const day of days) {
    if (!isDate(day)) return { error: "daily history contains a bad date" };
    const xp = meta.days[day];
    if (!isInt(xp) || xp < 0 || xp > meta.xp || xp % 10 !== 0) {
      return { error: "daily history contains an impossible xp value" };
    }
    dayTotal += xp;
  }
  if (dayTotal > meta.xp) return { error: "daily xp adds up to more than total xp" };

  if (!isInt(meta.streak) || meta.streak < 0 || meta.streak > MAX_STREAK) {
    return { error: "streak is out of range" };
  }
  if (typeof meta.lastDay !== "string") return { error: "last practice day must be a date or empty" };
  if (meta.lastDay) {
    if (!isDate(meta.lastDay)) return { error: "last practice day is not a date" };
    if (Date.parse(meta.lastDay + "T00:00:00Z") > now + 864e5) {
      return { error: "last practice day is in the future" };
    }
  }
  if ((meta.streak > 0) !== !!meta.lastDay) return { error: "streak and last practice day disagree" };

  if (typeof meta.lang !== "string" || !UNIT_COUNTS[meta.lang]) return { error: "current language is unknown" };

  if (!isInt(meta.settingsAt) || meta.settingsAt < 0 || meta.settingsAt > now + 864e5) {
    return { error: "settings timestamp is out of range" };
  }
  if (!isPlain(meta.settings)) return { error: "settings must be an object" };
  for (const key of Object.keys(meta.settings)) {
    const type = SETTINGS[key];
    if (!type) return { error: `unexpected setting "${key}"` };
    if (typeof meta.settings[key] !== type) return { error: `setting "${key}" has the wrong type` };
  }
  if (meta.settings.rate !== undefined
    && (meta.settings.rate < 0.5 || meta.settings.rate > 2)) {
    return { error: "voice speed is out of range" };
  }

  if (meta.placed !== undefined) {
    if (!Array.isArray(meta.placed) || meta.placed.length > order.length) {
      return { error: "placement list is malformed" };
    }
    const seen = new Set();
    for (const i of meta.placed) {
      if (!isInt(i) || i < 0 || i >= order.length || seen.has(i)) {
        return { error: "placement list names an unknown course" };
      }
      seen.add(i);
    }
  }

  if (meta.lesson !== undefined) {
    const problem = checkLesson(meta.lesson, legacy);
    if (problem) return { error: problem };
  }

  return { order, meta };
}

export function validateSave(raw, now = Date.now(), legacy = false) {
  if (typeof raw !== "string" || !raw) return fail("save must be a non-empty string");

  const cut = raw.indexOf("#");
  const progressPart = cut < 0 ? raw : raw.slice(0, cut);
  const metaPart = cut < 0 ? "{}" : raw.slice(cut + 1);

  let parsed;
  try {
    parsed = JSON.parse(metaPart);
  } catch (e) {
    return fail("save metadata is not valid JSON");
  }

  const checked = checkMeta(parsed, now, legacy);
  if (checked.error) return fail(checked.error);
  const { order, meta } = checked;

  const done = new Set();
  if (progressPart) {
    for (const token of progressPart.split("|")) {
      const m = TOKEN.exec(token);
      if (!m) return fail("progress entry is malformed");
      const li = Number(m[1]);
      if (li >= order.length) return fail("progress entry names an unknown course");
      const course = order[li];
      if (m[2] !== "r" && Number(m[2]) >= UNIT_COUNTS[course]) {
        return fail("progress entry names a unit that does not exist");
      }
      const id = `${li}-${m[2]}`;
      if (done.has(id)) return fail("progress entry is repeated");
      done.add(id);
      const count = Number(m[3]);
      if (count < 1 || count > MAX_UNIT_DONE) return fail("completion count is out of range");
    }
  }

  return { ok: true, xp: meta.xp };
}
