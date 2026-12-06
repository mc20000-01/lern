/* Client flow against a Rotur stub that runs the real worker lessons, save
 * validation, XP proofs and badges. */

import test from "node:test";
import assert from "node:assert/strict";

import { validateSave } from "../worker/progress.js";
import { makeHarness } from "./harness.mjs";

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

async function settle(h, done) {
  for (let i = 0; i < 80; i++) {
    await wait(2);
    await h.drain();
    if (done()) return;
  }
}

async function startUnit(h, id) {
  const index = h.get(`courseUnits().findIndex(u => u.id === ${JSON.stringify(id)})`);
  assert.ok(index >= 0, `unit ${id} is not on the path`);
  await h.get(`startLesson(${index})`);
  await settle(h, () => h.get("view") === "lesson" || !!h.get("startError"));
  assert.equal(h.get("view"), "lesson", h.get("startError"));
  assert.equal(h.get("lesson.qs.length"), 10);
}

async function answer(h, value) {
  if (value === "trace") {
    h.get("answerTrace(true)");
  } else {
    h.get(`(() => {
      const q = cur();
      if (q.opts) lesson.picked = q.answer;
      else lesson.typed = (q.accept && q.accept[0]) || q.word.t;
      check();
    })()`);
  }
  await h.drain();
}

async function playCheckedLesson(h, id) {
  await startUnit(h, id);
  let sawTrace = false;
  for (let i = 0; i < 10; i++) {
    const kind = h.get("cur().kind");
    if (kind === "trace") {
      sawTrace = true;
      assert.match(h.html(), /data-hanzi="/);
      assert.ok(h.quizzes.length > 0, "trace question did not start a drawing quiz");
    }
    await answer(h, kind === "trace" ? "trace" : "text");
    h.get("next()");
    await h.drain();
  }
  await settle(h, () => h.get("view") === "done" && !h.get("info.pending"));
  await h.flushTimers();
  await settle(h, () => ["saved", "rejected", "error"].includes(h.get("saveState")));
  return { sawTrace };
}

test("without a worker, tracing is still a 5 XP lesson question", async () => {
  const h = await makeHarness({ saveApi: "", badgeApi: "" });
  await h.signIn();
  h.get("store.lang = 'zh'");
  const idx = h.get("courseUnits().findIndex(u => u.words.length >= 10 && u.words.every(w => w.hint && w.t.length === 1))");
  assert.ok(idx >= 0, "no all-character unit to test");
  await h.get(`startLesson(${idx})`);
  assert.equal(h.get("view"), "lesson");
  const traces = h.get("lesson.qs.map((q, i) => q.kind === 'trace' ? i : -1).filter(i => i >= 0)");
  assert.equal(traces.length, 2);
  for (const i of traces) {
    h.get(`lesson.i = ${i}; lesson.checked = false`);
    h.get("answerTrace(true)");
  }
  h.get("lesson.i = 10; lesson.right = 8");
  await h.get("finishLesson()");
  assert.equal(h.get("view"), "done");
  assert.equal(h.get("store.xp"), 90);
  assert.equal(h.get("store.traced"), 2);
  assert.equal(h.get("store.weekTraced"), 2);
  assert.equal(h.get("info.gained"), 90);
});

test("a pre-proof save migrates once with its old sealed blob", async () => {
  const h = await makeHarness();
  const legacy = "0-0.1#" + JSON.stringify({
    v: 2, xp: 30, practiced: 1, streak: 0, lastDay: "", weekStart: "", weekXp: 0,
    days: {}, lang: "ja", settingsAt: 0,
    settings: { showPron: true, voiceOn: true, autoPlay: false, listening: true, rate: 1, publish: true },
    placed: [], order: ["ja", "zh", "ko", "js", "py", "es", "de"],
  });
  h.setRemote({ v: 2, sealed: "sealed." + legacy, at: Date.now() });
  await h.signIn();
  await h.flushTimers();
  await settle(h, () => h.get("saveState") === "saved");

  assert.equal(h.get("store.xp"), 30);
  const saved = h.remote();
  assert.ok(saved && typeof saved.sealed === "string");
  const meta = JSON.parse(saved.sealed.slice(7).slice(saved.sealed.slice(7).indexOf("#") + 1));
  assert.equal(meta.xp, 30);
  assert.equal(typeof meta.proof, "string");
  assert.equal(meta.traced, 0);
});

test("server-graded lessons and signed saves", async t => {
  const h = await makeHarness();
  await h.signIn();
  h.get("store.lang = 'zh'; render();");

  await t.test("home shows the last seven days", () => {
    assert.match(h.html(), /Your last 7 days/);
    assert.match(h.html(), /0 XP/);
  });

  await t.test("a character lesson includes tracing and pays XP", async () => {
    const { sawTrace } = await playCheckedLesson(h, "num1");
    assert.equal(sawTrace, true, "no trace question was issued");
    assert.equal(h.get("view"), "done", h.get("info.error") || "lesson did not finish");
    assert.equal(h.get("store.xp"), 90);
    assert.equal(h.get("store.traced"), 2);
    assert.equal(h.get("store.weekTraced"), 2);
    assert.equal(h.get("store.practiced"), 1);
    assert.ok(h.get("store.proof"), "no XP proof was stored");
    assert.match(h.html(), /\+90 XP/);

    const saved = h.remote();
    assert.ok(saved && typeof saved.sealed === "string", `${h.get("saveState")} / ${h.get("saveError")}`);
    assert.equal(validateSave(saved.sealed.slice(7)).ok, true);
  });

  await t.test("the next lesson reaches a badge and keeps XP proofed", async () => {
    await playCheckedLesson(h, "num1");
    assert.equal(h.get("store.xp"), 180);
    assert.equal(h.get("store.traced"), 4);
    assert.equal(h.get("store.weekTraced"), 4);
    assert.equal(h.badgePosts.length, 1, "badge was not requested");
    assert.equal(h.badgePosts[0].sealed, h.remote().sealed);
    assert.equal("xp" in h.badgePosts[0], false);
  });

  await t.test("home shows today and the profile card carries traced", () => {
    h.get("view = 'home'; lesson = null; render();");
    assert.match(h.html(), /Your last 7 days/);
    assert.match(h.html(), /aria-label="\d{4}-\d{2}-\d{2}: 180 XP"/);
    assert.match(h.html(), /week-col today/);
    assert.match(h.html(), /4 traced this week/);
    const activity = h.get("activityPayload()");
    assert.equal(activity.lern.xp, 180);
    assert.equal(activity.lern.traced, 4);
    assert.equal(activity.lern.week_traced, 4);
    assert.match(activity.status, /4 traced this week/);
  });

  await t.test("the friends chart shows traced characters for the week", () => {
    h.get("friendsState = { status: 'ready', rows: [{ name: 'Ada', week: 70, weekTraced: 12, unit: 'Hiragana' }], error: '' }; view = 'friends'; render();");
    assert.match(h.html(), /Ada/);
    assert.match(h.html(), /12 traced this week/);
    assert.match(h.html(), /4 traced this week/);
    assert.match(h.html(), /reset on Monday/);
  });

  await t.test("a mid-lesson save carries its ticket and answers", async () => {
    await startUnit(h, "num1");
    await answer(h, "text");
    const raw = h.get("serializeSave()");
    const checked = validateSave(raw);
    assert.equal(checked.ok, true, checked.error);
    const meta = JSON.parse(raw.slice(raw.indexOf("#") + 1));
    assert.equal(typeof meta.lesson.t, "string");
    assert.ok(Array.isArray(meta.lesson.a));
  });

  await t.test("editing XP in the save is refused", async () => {
    const before = JSON.stringify(h.remote());
    const badges = h.badgePosts.length;
    h.get("store.xp = 900000;");
    await h.get("pushCloud()");
    await h.drain();
    assert.equal(JSON.stringify(h.remote()), before, "account storage was overwritten");
    assert.equal(h.get("saveState"), "rejected");
    h.get("view = 'home'; lesson = null; render();");
    assert.match(h.html(), /Save blocked/);
    assert.equal(h.badgePosts.length, badges);
  });

  await t.test("a tampered stored save is not loaded and is replaced", async () => {
    h.get("store.xp = 180; saveState = 'idle';");
    const tampered = h.get("serializeSave()").replace(/"xp":180/, '"xp":9999990');
    h.setRemote({ v: 2, sealed: "sealed." + tampered, at: Date.now() });
    await h.get("hydrate()");
    await h.drain();
    assert.equal(h.get("store.xp"), 180, "tampered XP was merged");
    assert.notEqual(h.get("saveState"), "saved");

    await h.flushTimers();
    await settle(h, () => h.get("saveState") === "saved");
    const saved = h.remote();
    assert.ok(saved && typeof saved.sealed === "string");
    const checked = validateSave(saved.sealed.slice(7));
    assert.equal(checked.ok, true, checked.error);
  });

  await t.test("a worker 422 never falls back to plaintext", async () => {
    await h.drain();
    h.rejectAll();
    const before = JSON.stringify(h.remote());
    await h.get("pushCloud()");
    await h.drain();
    assert.equal(JSON.stringify(h.remote()), before);
    assert.equal(h.get("saveState"), "rejected");
    assert.equal(h.remote().data, undefined);
  });
});
