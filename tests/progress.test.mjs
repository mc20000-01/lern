/* Save validation, run with `cd worker && npm test` or `node --test tests/`. */

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

import { validateSave } from "../worker/progress.js";
import { COURSE_ORDER, UNIT_COUNTS } from "../worker/courses.js";

const NOW = Date.parse("2026-12-05T12:00:00Z");

const meta = (over = {}) => ({
  v: 2,
  xp: 120,
  practiced: 2,
  streak: 1,
  lastDay: "2026-12-05",
  weekStart: "2026-12-01",
  weekXp: 120,
  days: { "2026-12-05": 120 },
  lang: "ja",
  settingsAt: 0,
  settings: {
    showPron: true, voiceOn: true, autoPlay: false,
    listening: true, rate: 1, publish: true,
  },
  placed: [],
  order: ["ja", "zh", "ko", "js", "py", "es", "de"],
  ...over,
});

const save = (progress, over) => progress + "#" + JSON.stringify(meta(over));

test("worker course shape matches js/data.js", () => {
  const langs = runInNewContext(
    readFileSync(new URL("../js/data.js", import.meta.url), "utf8") + "\nlangs",
    {},
  );
  assert.deepEqual(COURSE_ORDER, Object.keys(langs));
  assert.deepEqual(
    UNIT_COUNTS,
    Object.fromEntries(Object.keys(langs).map(k => [k, langs[k].units.length])),
  );
});

test("accepts consistent saves and reports their XP", () => {
  const result = validateSave(save("0-0.3|0-3.1"), NOW);
  assert.deepEqual(result, { ok: true, xp: 120 });
});

test("accepts a placement-only save", () => {
  const s = save("", {
    xp: 0, weekXp: 0, days: {}, placed: [0], streak: 0, lastDay: "",
  });
  assert.deepEqual(validateSave(s, NOW), { ok: true, xp: 0 });
});

test("accepts a save after a progress reset", () => {
  const s = save("", { xp: 800, practiced: 8, weekXp: 0, days: {} });
  assert.equal(validateSave(s, NOW).ok, true);
});

test("rejects XP beyond the lifetime lesson count", () => {
  const r = validateSave(save("0-0.1", { xp: 9_999_990, weekXp: 0, days: {} }), NOW);
  assert.equal(r.ok, false);
  assert.match(r.error, /higher than the recorded lessons/);
});

test("rejects XP that is not a whole answer", () => {
  const r = validateSave(save("0-0.1", { xp: 15, weekXp: 0, days: {} }), NOW);
  assert.equal(r.ok, false);
  assert.match(r.error, /whole number/);
});

test("rejects a unit that does not exist", () => {
  const r = validateSave(save("0-400.1"), NOW);
  assert.equal(r.ok, false);
  assert.match(r.error, /unit that does not exist/);
});

test("rejects a language that does not exist", () => {
  const r = validateSave(save("9-0.1", { xp: 10, weekXp: 0, days: {} }), NOW);
  assert.equal(r.ok, false);
  assert.match(r.error, /unknown course/);
});

test("rejects repeated progress", () => {
  const r = validateSave(save("0-0.1|0-0.1", { xp: 10, weekXp: 0, days: {} }), NOW);
  assert.equal(r.ok, false);
  assert.match(r.error, /repeated/);
});

test("rejects weekly XP above total XP", () => {
  const r = validateSave(save("0-0.2", { weekXp: 200 }), NOW);
  assert.equal(r.ok, false);
  assert.match(r.error, /weekly xp/);
});

test("accepts weekly traced inside the lifetime total", () => {
  const r = validateSave(save("0-0.1", { traced: 12, weekTraced: 4 }), NOW);
  assert.equal(r.ok, true, r.error);
});

test("rejects weekly traced above the lifetime total", () => {
  const r = validateSave(save("0-0.1", { traced: 2, weekTraced: 3 }), NOW);
  assert.equal(r.ok, false);
  assert.match(r.error, /lifetime total/);
});

test("rejects daily XP above total XP", () => {
  const r = validateSave(save("0-0.1", {
    xp: 100, weekXp: 100, days: { "2026-12-05": 200 },
  }), NOW);
  assert.equal(r.ok, false);
  assert.match(r.error, /impossible xp/);
});

test("rejects a streak without a last practice day", () => {
  const r = validateSave(save("0-0.1", { lastDay: "" }), NOW);
  assert.equal(r.ok, false);
  assert.match(r.error, /disagree/);
});

test("rejects a day in the future", () => {
  const r = validateSave(save("0-0.1", { lastDay: "2027-01-01" }), NOW);
  assert.equal(r.ok, false);
  assert.match(r.error, /future/);
});

test("rejects unknown save fields", () => {
  const r = validateSave(save("0-0.1", { owner: "someone-else" }), NOW);
  assert.equal(r.ok, false);
  assert.match(r.error, /unexpected save field/);
});

test("rejects unknown settings", () => {
  const r = validateSave(save("0-0.1", { settings: { rate: 1, admin: true } }), NOW);
  assert.equal(r.ok, false);
  assert.match(r.error, /unexpected setting/);
});

test("rejects a malformed lesson snapshot", () => {
  const r = validateSave(save("0-0.1", {
    lesson: { m: "l", l: "ja", u: "hira1", i: 0, h: 5, r: 0, w: 0, q: ["<script>"] },
  }), NOW);
  assert.equal(r.ok, false);
  assert.match(r.error, /lesson question/);
});

test("rejects an unsupported save version", () => {
  const r = validateSave(save("0-0.1", { v: 3 }), NOW);
  assert.equal(r.ok, false);
  assert.match(r.error, /version/);
});

test("opens pre-practiced saves only in legacy mode", () => {
  const old = meta();
  delete old.practiced;
  const raw = "0-0.2#" + JSON.stringify(old);
  assert.equal(validateSave(raw, NOW).ok, false);
  assert.equal(validateSave(raw, NOW, true).ok, true);
});
