/* A tiny DOM/global harness for js/app.js, shared by the client tests.
 *
 * No browser or jsdom: the page only needs getElementById, event listeners, a
 * localStorage shim, a Rotur stub and controlled timers. The Rotur stub routes
 * saves, lessons and badges through the real worker modules, so the client is
 * tested against the same grading, proofs and validation the deployment uses.
 */

import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";

import { validateSave, saveMeta } from "../worker/progress.js";
import { createLesson, finishLesson } from "../worker/lessons.js";
import { readXp, signXp } from "../worker/xp.js";

const dataSource = readFileSync(new URL("../js/data.js", import.meta.url), "utf8");
const appSource = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
const USER = "tester";
const SECRET = "test-session-secret";

export async function makeHarness(opts = {}) {
  let timers = [];
  let timerId = 0;
  let mode = "ok";
  let remote = null;
  const sealedPlain = new Map();
  const badgePosts = [];
  const strokes = [];
  const animations = [];
  const quizzes = [];

  const setTimeout = (fn) => { timers.push({ id: ++timerId, fn }); return timerId; };
  const clearTimeout = id => { timers = timers.filter(t => t.id !== id); };
  const drain = async () => {
    for (let i = 0; i < 30; i++) await Promise.resolve();
    await new Promise(resolve => setImmediate(resolve));
  };
  const flushTimers = async () => {
    for (let i = 0; i < 80 && timers.length; i++) {
      const t = timers.shift();
      t.fn();
      await drain();
    }
  };

  const appEl = {
    innerHTML: "",
    listeners: {},
    addEventListener(type, fn) { this.listeners[type] = fn; },
  };
  const traceStatus = { textContent: "" };
  const document = {
    head: { appendChild() {} },
    visibilityState: "visible",
    activeElement: null,
    getElementById: id => (id === "app" ? appEl : id === "trace-status" ? traceStatus : null),
    querySelectorAll: sel => {
      if (sel !== "[data-hanzi]") return [];
      const out = [];
      const re = /data-hanzi="([^"]*)"/g;
      let m;
      while ((m = re.exec(appEl.innerHTML))) {
        out.push({ char: m[1], innerHTML: "", getAttribute() { return this.char; } });
      }
      return out;
    },
    createElement: () => ({ set src(_v) {}, set async(_v) {} }),
    addEventListener() {},
  };

  const local = new Map();
  const localStorage = {
    getItem: k => (local.has(k) ? local.get(k) : null),
    setItem: (k, v) => local.set(k, String(v)),
    removeItem: k => local.delete(k),
  };
  const location = { hash: "", reload() {} };
  const history = { replaceState(_a, _b, url) { location.hash = String(url).replace(/^#/, ""); } };

  const remember = value => {
    if (value && typeof value.sealed === "string") {
      sealedPlain.set(value.sealed, String(value.sealed).replace(/^sealed\./, ""));
    }
  };

  const openSealed = sealed => sealedPlain.get(sealed) || String(sealed).replace(/^sealed\./, "");

  const resolveBase = body => {
    if (body && body.proof) {
      return readXp(SECRET, body.proof, USER).then(proof => proof
        ? { xp: proof.xp, traced: proof.traced }
        : { error: "XP proof is not valid", status: 422 });
    }
    if (body && body.legacySealed) {
      const plain = openSealed(body.legacySealed);
      const meta = saveMeta(plain);
      if (!meta) return Promise.resolve({ error: "previous save is malformed", status: 422 });
      return Promise.resolve({ xp: meta.xp, traced: meta.traced || 0 });
    }
    return Promise.resolve({ xp: 0, traced: 0 });
  };

  class FakeRotur {
    constructor() {
      FakeRotur.instance = this;
      this.storage = {
        set: async (_bag, _key, value) => { remote = value; remember(value); },
        getKey: async () => remote,
      };
      this.socket = null;
    }
    onChange(cb) { this.cb = cb; }
    async signIn() { return { id: "u1", username: USER }; }
    async signOut() {}
    connectSocket() { return Promise.resolve(); }
    async fetch(url, opts) {
      const body = JSON.parse(opts.body);
      const fail = (status, error, code) => ({
        status, ok: false,
        json: async () => ({ error, ...(code ? { code } : {}) }),
      });
      if (mode === "reject") return fail(422, "save failed validation", "invalid_progress");

      if (url.endsWith("/seal")) {
        let data = body.data;
        const check = validateSave(data, Date.now(), !!body.legacySealed);
        if (!check.ok) return fail(422, check.error, "invalid_progress");
        let meta = saveMeta(data);
        if (!meta) return fail(422, "bad metadata", "invalid_progress");
        let proof = meta.proof;
        if (proof) {
          const current = await readXp(SECRET, proof, USER);
          if (!current || current.xp !== meta.xp || current.traced !== (meta.traced || 0)) {
            return fail(422, "save XP does not match its proof", "invalid_proof");
          }
        } else {
          let legacy = false;
          if (body.legacySealed) {
            const old = saveMeta(openSealed(body.legacySealed));
            legacy = !!old && old.xp === meta.xp;
          }
          if ((meta.xp || 0) !== 0 || (meta.traced || 0) !== 0) {
            if (!legacy) return fail(422, "this save has no signed XP", "needs_xp_proof");
          }
          proof = await signXp(SECRET, USER, meta.xp || 0, meta.traced || 0);
          meta = { ...meta, proof, traced: meta.traced || 0 };
          const cut = data.indexOf("#");
          data = (cut < 0 ? data : data.slice(0, cut)) + "#" + JSON.stringify(meta);
        }
        const sealed = "sealed." + data;
        sealedPlain.set(sealed, data);
        return { status: 200, json: async () => ({ sealed, proof }) };
      }

      if (url.endsWith("/open")) {
        const data = openSealed(body.sealed);
        const check = validateSave(data, Date.now(), true);
        if (!check.ok) return fail(422, check.error, "invalid_progress");
        const meta = saveMeta(data);
        if (meta && meta.proof) {
          const proof = await readXp(SECRET, meta.proof, USER);
          if (!proof || proof.xp !== meta.xp || proof.traced !== (meta.traced || 0)) {
            return fail(422, "saved progress does not match its XP proof", "invalid_proof");
          }
        }
        return { status: 200, json: async () => ({ data }) };
      }

      if (url.endsWith("/lesson/start")) {
        const base = await resolveBase(body);
        if (base.error) return fail(base.status || 422, base.error, "invalid_proof");
        const lesson = await createLesson(SECRET, USER, body, base);
        if (lesson.error) return fail(lesson.status || 400, lesson.error);
        return { status: 200, json: async () => lesson };
      }

      if (url.endsWith("/lesson/finish")) {
        const base = await resolveBase(body);
        if (base.error) return fail(base.status || 422, base.error, "invalid_proof");
        const lesson = await finishLesson(SECRET, USER, body, base);
        if (lesson.error) return fail(lesson.status || 400, lesson.error);
        return { status: 200, json: async () => lesson };
      }

      if (url.endsWith("/badges")) {
        badgePosts.push(body);
        const meta = saveMeta(openSealed(body.sealed || ""));
        const proof = meta && meta.proof && await readXp(SECRET, meta.proof, USER);
        if (!proof || proof.xp !== meta.xp) return fail(422, "save has no valid XP proof", "invalid_proof");
        return { status: 200, json: async () => ({ ok: true, xp: proof.xp }) };
      }

      return { status: 200, json: async () => ({ ok: true }) };
    }
  }

  const win = {
    LERN_SAVE_API: opts.saveApi === undefined ? "https://worker.test" : opts.saveApi,
    LERN_BADGE_API: opts.badgeApi === undefined ? "https://worker.test/badges" : opts.badgeApi,
    Rotur: FakeRotur,
    addEventListener() {},
    HanziWriter: {
      create(el, char, opts) {
        strokes.push({ char, opts, el });
        return {
          animateCharacter() { animations.push(char); },
          showCharacter() { animations.push("static:" + char); },
          quiz(options) { quizzes.push({ char, options }); },
        };
      },
    },
  };

  const ctx = createContext({
    window: win, document, localStorage, location, history,
    setTimeout, clearTimeout, console,
  });
  runInContext(dataSource, ctx, { filename: "data.js" });
  runInContext(appSource, ctx, { filename: "app.js" });

  const get = code => runInContext(code, ctx);

  return {
    ctx, win, document, traceStatus,
    get,
    html: () => appEl.innerHTML,
    click(act, value) {
      appEl.listeners.click({ target: { closest: () => ({ dataset: { act, v: value } }) } });
    },
    signIn: async () => { await get("signInChanged({ id: 'u1', username: 'tester' })"); await drain(); },
    drain,
    flushTimers,
    strokes,
    animations,
    quizzes,
    badgePosts,
    remote: () => remote,
    setRemote: value => { remote = value; remember(value); },
    rejectAll: () => { mode = "reject"; },
  };
}
