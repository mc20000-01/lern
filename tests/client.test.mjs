/* Client-side save, badge, rejection and stroke-order flow, against a Rotur
 * stub that runs the real worker validator. */

import test from "node:test";
import assert from "node:assert/strict";

import { validateSave } from "../worker/progress.js";
import { makeHarness } from "./harness.mjs";

test("client save and learning flow", async t => {
  const h = await makeHarness();
  await h.signIn();

  await t.test("home shows the last seven days", () => {
    assert.match(h.html(), /Your last 7 days/);
    assert.match(h.html(), /0 XP/);
  });

  await t.test("a valid save is sealed, stored and used for the badge", async () => {
    h.get(`(() => {
      store.lang = 'zh';
      const unit = langs.zh.units[0];
      prog().done[unit.id] = 2;
      store.practiced = 2;
      addXp(120);
      store.lastDay = dayKey();
      store.streak = 1;
      lesson = null;
      view = 'home';
      persist();
      render();
    })()`);
    await h.flushTimers();
    await h.drain();

    const saved = h.remote();
    assert.ok(saved && typeof saved.sealed === "string", "no sealed save stored");
    assert.ok(saved.sealed.startsWith("sealed."));
    assert.equal(validateSave(saved.sealed.slice(7)).ok, true);

    assert.equal(h.badgePosts.length, 1, "badge was not requested");
    assert.equal(h.badgePosts[0].sealed, saved.sealed);
    assert.equal("xp" in h.badgePosts[0], false, "badge request still posts raw XP");

    assert.match(h.html(), /Your last 7 days/);
    assert.match(h.html(), /aria-label="\d{4}-\d{2}-\d{2}: 120 XP"/);
    assert.match(h.html(), /week-col today/);
  });

  await t.test("a mid-lesson save passes validation", () => {
    h.get(`(() => {
      store.lang = 'zh';
      const unit = langs.zh.units.find(u => u.words.some(w => w.hint));
      const ui = langs.zh.units.indexOf(unit);
      const w = unit.words.find(w => w.hint);
      newLesson('lesson', [makeQuestion('tr2en', w, unit.words)], ui);
    })()`);
    const result = validateSave(h.get("serializeSave()"));
    assert.equal(result.ok, true, result.error);
  });

  await t.test("the hint plays a stroke-order animation", async () => {
    h.get("lesson.hint = true; render();");
    await h.drain();
    await h.flushTimers();
    assert.equal(h.strokes.length, 1, "HanziWriter.create was not called");
    assert.equal(h.strokes[0].char, h.get("cur().word.t"));
    assert.deepEqual(h.animations, [h.strokes[0].char]);
  });

  await t.test("trace mode starts a stroke quiz", async () => {
    h.click("trace");
    await h.drain();
    await h.flushTimers();
    assert.equal(h.get("lesson.trace"), true);
    assert.equal(h.quizzes.length, 1, "writer.quiz was not called");
    assert.equal(h.quizzes[0].char, h.get("cur().word.t"));

    h.quizzes[0].options.onComplete({ totalMistakes: 0 });
    assert.equal(h.get("lesson.traceDone"), true);

    h.click("hint");
    await h.drain();
    assert.equal(h.get("lesson.trace"), false, "watch again left tracing on");
  });

  await t.test("a tampered save is blocked without a plaintext fallback", async () => {
    const before = JSON.stringify(h.remote());
    const badges = h.badgePosts.length;
    h.get("store.xp = 900000;");
    await h.get("pushCloud()");
    await h.drain();

    assert.equal(JSON.stringify(h.remote()), before, "account storage was overwritten");
    assert.equal(h.get("saveState"), "rejected");
    h.get("view = 'home'; lesson = null; render();");
    assert.match(h.html(), /Save blocked/);
    assert.equal(h.badgePosts.length, badges, "a blocked save still claimed a badge");
  });

  await t.test("a rejected stored save is not loaded and is replaced", async () => {
    const tampered = h.get("serializeSave()");
    h.setRemote({ v: 2, sealed: "sealed." + tampered, at: Date.now() });
    h.get("store.xp = 120; saveState = 'idle';");

    await h.get("hydrate()");
    await h.drain();
    assert.equal(h.get("store.xp"), 120, "tampered XP was merged");
    assert.equal(h.get("saveState"), "rejected");

    await h.flushTimers();
    const saved = h.remote();
    assert.ok(saved && typeof saved.sealed === "string");
    assert.notEqual(saved.sealed, "sealed." + tampered);
    assert.equal(validateSave(saved.sealed.slice(7)).ok, true);
  });

  await t.test("a worker 422 never falls back to plaintext", async () => {
    h.rejectAll();
    const before = JSON.stringify(h.remote());
    await h.get("pushCloud()");
    await h.drain();
    assert.equal(JSON.stringify(h.remote()), before);
    assert.equal(h.get("saveState"), "rejected");
    assert.equal(h.remote().data, undefined);
  });
});
