/* Server-issued, server-graded lessons.
 *
 * POST /lesson/start picks the questions and returns them in a signed ticket.
 * The page plays them, then POST /lesson/finish sends every answer back; the
 * worker grades them against its own copy of js/data.js and signs the new XP
 * total. The client never gets to say how many answers were right.
 *
 * A ticket is valid for a week, carries the XP it started from, and can only be
 * finished against that same XP. Finishing the same lesson twice therefore
 * returns the same total instead of paying twice.
 *
 * Trace questions are drawing tasks. The drawing is checked in the browser by
 * Hanzi Writer, so the worker can only record the reported result; it bounds
 * the bonus to the trace questions it issued (5 XP each).
 */

import { CONTENT } from "./courses.js";
import { signToken, readToken } from "./tokens.js";
import { signXp, MAX_XP } from "./xp.js";

const LABEL = "lern-lesson";
const TTL = 7 * 864e5;
const QUESTION_COUNT = 10;
const MAX_ANSWER = 300;
const TRACE_XP = 5;
const TEXT_XP = 10;

const strip = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss");
const clean = s => String(s).toLowerCase().trim().replace(/[.,!?¿¡]/g, "").replace(/\s+/g, " ");
const deExpand = s => String(s).replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
const codeNorm = s => String(s).trim().replace(/\s+/g, " ").replace(/'/g, "\"").replace(/\(\)$/, "");

function matches(course, given, accept) {
  if (course.kind === "code") {
    return accept.some(a => codeNorm(a) === codeNorm(given));
  }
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

function courseOf(lang) {
  return Object.prototype.hasOwnProperty.call(CONTENT, lang) ? CONTENT[lang] : null;
}

function unitOf(lang, id) {
  const course = courseOf(lang);
  return course ? course.units.find(u => u.id === id) || null : null;
}

function refWord(lang, ref) {
  if (!Array.isArray(ref) || ref.length !== 2) return null;
  const unit = unitOf(lang, ref[0]);
  const word = unit && unit.words[ref[1]];
  return word || null;
}

function poolFor(lang, unitId, refs) {
  if (unitId === "__review") {
    if (!Array.isArray(refs) || refs.length < 4 || refs.length > 24) return null;
    const pool = refs.map(ref => refWord(lang, ref));
    if (pool.some(w => !w)) return null;
    return pool;
  }
  const unit = unitOf(lang, unitId);
  return unit ? unit.words : null;
}

/* Ten questions, cycling kinds. Every fifth slot becomes a trace task when the
   word has a hanzi stroke hint, so character units mix drawing in. */
export function issueQuestions(lang, unitId, refs, audio) {
  const course = courseOf(lang);
  const pool = poolFor(lang, unitId, refs);
  if (!course || !pool || !pool.length) return { error: "that unit does not exist" };
  const kinds = audio
    ? ["tr2en", "hear", "en2tr", "listen", "type"]
    : ["tr2en", "en2tr", "type"];
  const q = [];
  for (let i = 0; i < QUESTION_COUNT; i++) {
    const wi = i % pool.length;
    const word = pool[wi];
    const trace = i % 5 === 4 && word[4] === 1;
    const kind = trace ? "trace" : kinds[(i + Math.floor(i / pool.length)) % kinds.length];
    q.push([kind, wi]);
  }
  return { q };
}

export async function createLesson(secret, username, body, base, now = Date.now()) {
  const lang = body.lang;
  const unitId = body.unit;
  const course = courseOf(lang);
  if (!course || typeof unitId !== "string") return { error: "unknown course or unit", status: 400 };
  if (unitId !== "__review" && !unitOf(lang, unitId)) return { error: "unknown unit", status: 400 };

  const issued = issueQuestions(lang, unitId, body.refs, !!body.audio);
  if (issued.error) return { error: issued.error, status: 400 };

  const payload = {
    v: 1, u: username, l: lang, n: unitId, q: issued.q,
    x: base.xp, iat: now, e: now + TTL,
  };
  // Review questions point into the caller's word list, so the ticket has to
  // carry it for grading later.
  if (unitId === "__review") payload.r = body.refs;
  const token = await signToken(secret, LABEL, payload);
  return { token, q: issued.q };
}

function ticketPool(ticket) {
  if (ticket.n === "__review") {
    if (!Array.isArray(ticket.r)) return null;
    const pool = ticket.r.map(ref => refWord(ticket.l, ref));
    return pool.some(w => !w) ? null : pool;
  }
  const unit = unitOf(ticket.l, ticket.n);
  return unit ? unit.words : null;
}

function grade(course, word, kind, answer) {
  if (kind === "trace") return answer === "1";
  if (kind === "tr2en" || kind === "hear") return answer === word[2];
  if (kind === "en2tr") return answer === word[0];
  const accept = kind === "type"
    ? (course.kind === "code" ? [word[0]]
      : course.roman ? [word[1], word[3]].filter(Boolean) : [word[0]])
    : (course.roman ? [word[0], word[1], word[3]].filter(Boolean) : [word[0]]);
  return matches(course, answer, accept);
}

export async function finishLesson(secret, username, body, base, now = Date.now(), oldSecret) {
  let ticket = await readToken(secret, LABEL, body.token);
  // Lessons started before a SESSION_SECRET rotation can still finish; the
  // proof they produce is signed with the new secret.
  if (!ticket && oldSecret) ticket = await readToken(oldSecret, LABEL, body.token);
  if (!ticket || ticket.v !== 1 || ticket.u !== username) {
    return { error: "lesson ticket is not valid", status: 401 };
  }
  if (!Number.isInteger(ticket.e) || ticket.e < now) {
    return { error: "this lesson has expired; start it again", status: 410, code: "lesson_expired" };
  }
  if (!Number.isInteger(ticket.x) || ticket.x !== base.xp) {
    return { error: "XP changed while the lesson was open; restart it from the current save", status: 409, code: "xp_changed" };
  }
  if (!Array.isArray(ticket.q) || ticket.q.length !== QUESTION_COUNT) {
    return { error: "lesson ticket is malformed", status: 400 };
  }
  const pool = ticketPool(ticket);
  const course = courseOf(ticket.l);
  if (!pool || !course) return { error: "lesson content is missing", status: 400 };

  if (!Array.isArray(body.answers) || body.answers.length !== ticket.q.length) {
    return { error: "answer every question to finish", status: 400 };
  }
  const seen = new Set();
  let right = 0;
  let traces = 0;
  for (const row of body.answers) {
    if (!Array.isArray(row) || row.length !== 2) return { error: "answer list is malformed", status: 400 };
    const [i, answer] = row;
    if (!Number.isInteger(i) || i < 0 || i >= ticket.q.length || seen.has(i)) {
      return { error: "answer list is malformed", status: 400 };
    }
    if (typeof answer !== "string" || answer.length > MAX_ANSWER) {
      return { error: "answer list is malformed", status: 400 };
    }
    seen.add(i);
    const [kind, wi] = ticket.q[i];
    const word = pool[wi];
    if (!word) return { error: "lesson content is missing", status: 400 };
    if (kind === "trace") {
      if (answer === "1") traces++;
      continue;
    }
    if (grade(course, word, kind, answer)) right++;
  }

  // Practice tracing from the hint card is checked in the browser, so it can
  // only be reported; cap it per lesson. It counts for the profile stat, never
  // for XP.
  const extra = Math.max(0, Math.min(20, Math.floor(Number(body.tracedExtra) || 0)));
  const gained = right * TEXT_XP + traces * TRACE_XP;
  const xp = base.xp + gained;
  if (xp > MAX_XP) return { error: "xp ceiling reached", status: 400 };
  const traced = (base.traced || 0) + traces + extra;
  const proof = await signXp(secret, username, xp, traced, now);
  return { proof, xp, traced, gained, right, traces };
}
