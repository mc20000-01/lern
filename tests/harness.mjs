/* A tiny DOM/global harness for js/app.js, shared by the client tests.
 *
 * No browser or jsdom: the page only needs getElementById, event listeners, a
 * localStorage shim, a Rotur stub and controlled timers. The Rotur stub routes
 * /seal, /open and /badges through the real worker validator, so the client
 * rejection path is tested against the same rules the worker uses.
 */

import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";
import { validateSave } from "../worker/progress.js";

const dataSource = readFileSync(new URL("../js/data.js", import.meta.url), "utf8");
const appSource = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");

export async function makeHarness() {
  let timers = [];
  let timerId = 0;
  let mode = "ok";
  let remote = null;
  const badgePosts = [];
  const strokes = [];
  const animations = [];
  const quizzes = [];

  const setTimeout = (fn) => { timers.push({ id: ++timerId, fn }); return timerId; };
  const clearTimeout = id => { timers = timers.filter(t => t.id !== id); };
  const drain = async () => {
    for (let i = 0; i < 25; i++) await Promise.resolve();
    await new Promise(resolve => setImmediate(resolve));
  };
  const flushTimers = async () => {
    for (let i = 0; i < 50 && timers.length; i++) {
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
  const document = {
    head: { appendChild() {} },
    visibilityState: "visible",
    activeElement: null,
    getElementById: id => (id === "app" ? appEl : null),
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

  class FakeRotur {
    constructor() {
      FakeRotur.instance = this;
      this.storage = {
        set: async (_bag, _key, value) => { remote = value; },
        getKey: async () => remote,
      };
      this.socket = null;
    }
    onChange(cb) { this.cb = cb; }
    async signIn() { return { id: "u1", username: "tester" }; }
    async signOut() {}
    connectSocket() { return Promise.resolve(); }
    async fetch(url, opts) {
      const body = JSON.parse(opts.body);
      if (mode === "reject") {
        return { status: 422, json: async () => ({ error: "save failed validation", code: "invalid_progress" }) };
      }
      if (url.endsWith("/seal")) {
        const checked = validateSave(body.data);
        if (!checked.ok) {
          return { status: 422, json: async () => ({ error: checked.error, code: "invalid_progress" }) };
        }
        return { status: 200, json: async () => ({ sealed: "sealed." + body.data }) };
      }
      if (url.endsWith("/open")) {
        const data = String(body.sealed).replace(/^sealed\./, "");
        const checked = validateSave(data, Date.now(), true);
        if (!checked.ok) {
          return { status: 422, json: async () => ({ error: checked.error, code: "invalid_progress" }) };
        }
        return { status: 200, json: async () => ({ data }) };
      }
      if (url.endsWith("/badges")) {
        badgePosts.push(body);
        const data = String(body.sealed || "").replace(/^sealed\./, "");
        const checked = validateSave(data, Date.now(), true);
        if (!checked.ok) {
          return { status: 422, json: async () => ({ error: checked.error, code: "invalid_progress" }) };
        }
        return { status: 200, json: async () => ({ ok: true, xp: checked.xp }) };
      }
      return { status: 200, json: async () => ({ ok: true }) };
    }
  }

  const win = {
    LERN_SAVE_API: "https://worker.test",
    LERN_BADGE_API: "https://worker.test/badges",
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
    ctx, win, document,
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
    setRemote: value => { remote = value; },
    rejectAll: () => { mode = "reject"; },
  };
}
