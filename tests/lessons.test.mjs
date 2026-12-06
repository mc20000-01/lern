/* Lesson ticket, grading and XP proof behaviour. */

import test from "node:test";
import assert from "node:assert/strict";

import { CONTENT } from "../worker/courses.js";
import { createLesson, finishLesson } from "../worker/lessons.js";
import { signXp, readXp } from "../worker/xp.js";

const SECRET = "lesson-test-secret";
const USER = "tester";
const NOW = Date.parse("2026-12-05T12:00:00Z");
const BASE = { xp: 0, traced: 0 };

function word(lang, unitId, index) {
  return CONTENT[lang].units.find(u => u.id === unitId).words[index];
}

function answerAll(ticket, lang, unitId, correct) {
  return ticket.q.map(([kind, wi], i) => {
    if (kind === "trace") return [i, correct ? "1" : "0"];
    const w = word(lang, unitId, wi);
    if (!correct) return [i, "definitely wrong"];
    if (kind === "tr2en" || kind === "hear") return [i, w[2]];
    if (kind === "en2tr") return [i, w[0]];
    if (kind === "type") {
      if (CONTENT[lang].kind === "code") return [i, w[0]];
      if (CONTENT[lang].roman) return [i, w[1] || w[3] || w[0]];
      return [i, w[0]];
    }
    return [i, w[0]];
  });
}

test("issues ten questions and grades every answer", async () => {
  const issued = await createLesson(SECRET, USER, { lang: "zh", unit: "num1", audio: false }, BASE, NOW);
  assert.equal(issued.q.length, 10);
  assert.ok(issued.q.some(([kind]) => kind === "trace"));

  const allRight = await finishLesson(SECRET, USER, {
    token: issued.token, answers: answerAll(issued, "zh", "num1", true),
  }, BASE, NOW);
  assert.equal(allRight.error, undefined);
  assert.equal(allRight.right, 8);
  assert.equal(allRight.traces, 2);
  assert.equal(allRight.gained, 90);
  assert.equal(allRight.xp, 90);
  assert.equal(allRight.traced, 2);
  assert.deepEqual(await readXp(SECRET, allRight.proof, USER), { xp: 90, traced: 2 });
});

test("wrong answers earn nothing but still finish", async () => {
  const unit = CONTENT.es.units[0].id;
  const issued = await createLesson(SECRET, USER, { lang: "es", unit, audio: false }, BASE, NOW);
  const done = await finishLesson(SECRET, USER, {
    token: issued.token, answers: answerAll(issued, "es", unit, false),
  }, BASE, NOW);
  assert.equal(done.error, undefined);
  assert.equal(done.gained, 0);
  assert.equal(done.xp, 0);
});

test("a finished ticket cannot pay twice", async () => {
  const issued = await createLesson(SECRET, USER, { lang: "zh", unit: "num1", audio: false }, BASE, NOW);
  const answers = answerAll(issued, "zh", "num1", true);
  const first = await finishLesson(SECRET, USER, { token: issued.token, answers }, BASE, NOW);
  const replay = await finishLesson(SECRET, USER, { token: issued.token, answers }, BASE, NOW);
  assert.equal(replay.xp, first.xp);

  const promoted = await finishLesson(SECRET, USER, { token: issued.token, answers }, {
    xp: first.xp, traced: first.traced,
  }, NOW);
  assert.equal(promoted.status, 409);
});

test("tickets are bound to the user, XP base and expiry", async () => {
  const issued = await createLesson(SECRET, USER, { lang: "ja", unit: "hira1", audio: false }, BASE, NOW);
  const answers = answerAll(issued, "ja", "hira1", true);

  const other = await finishLesson(SECRET, "someone-else", { token: issued.token, answers }, BASE, NOW);
  assert.equal(other.status, 401);

  const moved = await finishLesson(SECRET, USER, { token: issued.token, answers }, { xp: 50, traced: 0 }, NOW);
  assert.equal(moved.status, 409);

  const late = await finishLesson(SECRET, USER, { token: issued.token, answers }, BASE, NOW + 8 * 864e5);
  assert.equal(late.status, 410);
});

test("proofs are signed, user-bound and reject edits", async () => {
  const proof = await signXp(SECRET, USER, 180, 4, NOW);
  assert.deepEqual(await readXp(SECRET, proof, USER), { xp: 180, traced: 4 });
  assert.equal(await readXp(SECRET, proof, "someone-else"), null);
  assert.equal(await readXp(SECRET, proof.slice(0, -2) + "zz", USER), null);
  assert.equal(await readXp("another-secret", proof, USER), null);

  const body = JSON.parse(Buffer.from(proof.split(".")[0], "base64url").toString());
  body.xp = 9999990;
  const forged = Buffer.from(JSON.stringify(body)).toString("base64url") + "." + proof.split(".")[1];
  assert.equal(await readXp(SECRET, forged, USER), null);
});

test("a previous secret verifies proofs and outstanding tickets", async () => {
  const oldProof = await signXp("old-secret", USER, 120, 7, NOW);
  assert.equal(await readXp(SECRET, oldProof, USER), null);
  assert.deepEqual(await readXp(SECRET, oldProof, USER, "old-secret"), { xp: 120, traced: 7 });

  const issued = await createLesson("old-secret", USER, { lang: "zh", unit: "num1", audio: false }, BASE, NOW);
  const done = await finishLesson(SECRET, USER, {
    token: issued.token, answers: answerAll(issued, "zh", "num1", true),
  }, BASE, NOW, "old-secret");
  assert.equal(done.error, undefined);
  assert.deepEqual(await readXp(SECRET, done.proof, USER), { xp: 90, traced: 2 });
  assert.equal(await readXp("old-secret", done.proof, USER), null);
});

test("practice tracing counts for the profile but never for XP", async () => {
  const issued = await createLesson(SECRET, USER, { lang: "zh", unit: "num1", audio: false }, BASE, NOW);
  const done = await finishLesson(SECRET, USER, {
    token: issued.token,
    answers: answerAll(issued, "zh", "num1", true),
    tracedExtra: 999,
  }, BASE, NOW);
  assert.equal(done.xp, 90);
  assert.equal(done.traced, 22, "extra should be capped at 20 plus the two issued traces");
});

test("review lessons grade against the supplied word list", async () => {
  const refs = [["num1", 0], ["num1", 1], ["num1", 2], ["num1", 3], ["num2", 0]];
  const issued = await createLesson(SECRET, USER, {
    lang: "zh", unit: "__review", refs, audio: false,
  }, BASE, NOW);
  assert.equal(issued.q.length, 10);
  const done = await finishLesson(SECRET, USER, {
    token: issued.token,
    answers: issued.q.map(([kind, wi], i) => {
      if (kind === "trace") return [i, "0"];
      const [unitId, index] = refs[wi];
      const w = word("zh", unitId, index);
      return [i, kind === "en2tr" ? w[0] : w[2]];
    }),
  }, BASE, NOW);
  assert.equal(done.error, undefined);
  assert.ok(done.right > 0);
});
