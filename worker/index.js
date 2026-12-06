/* lern worker.
 *
 * The only place the Rotur app secret and the save encryption key exist.
 *
 *   POST /badges        { "sealed": "..." }   -> grants the levelled xp badge
 *   POST /lesson/start  { "lang", "unit" }    -> { "token", "q": [[kind, wordIndex], ...] }
 *   POST /lesson/finish { "token", "answers" }-> { "proof", "xp", "gained", ... }
 *   POST /seal          { "data": "0-0.1#{}" }-> { "sealed", "proof" }
 *   POST /open          { "sealed": "..." }   -> { "data": "0-0.1#{}" }
 *
 * Every route needs a signed-in Rotur caller (roturSession checks the SDK's
 * proof header). Sealed saves are AES-GCM with a key derived from
 * PROGRESS_KEY and bound to the caller's username, so one account's blob
 * cannot be opened as another's.
 *
 * Lessons are issued and graded here (lessons.js). The page never reports a
 * score: it sends its answers back, the worker grades them against js/data.js
 * and signs the new XP total. /seal only accepts a save whose xp and traced
 * count match that signed proof, so editing a save cannot raise XP. A save
 * from before proofs existed can migrate once with its old sealed blob.
 * /badges accepts the sealed save and reads XP from the same proof.
 *
 * Secrets: ROTUR_APP_SECRET, SESSION_SECRET, PROGRESS_KEY, optional PROGRESS_KEY_OLD
 * and SESSION_SECRET_OLD. /badges needs PROGRESS_KEY too, since it reads XP
 * out of the sealed save.
 *
 * Rotation: set PROGRESS_KEY to the new random key and put the previous value in
 * PROGRESS_KEY_OLD. New saves are sealed with PROGRESS_KEY; old ones still open,
 * and get re-sealed on the next save, so PROGRESS_KEY_OLD can be removed later.
 * SESSION_SECRET_OLD does the same for lesson tickets and XP proofs; /seal
 * re-signs proofs with the current secret.
 */

import { roturSession, RoturApp } from "rotur-sdk/server";

import { validateSave, saveMeta } from "./progress.js";
import { createLesson, finishLesson } from "./lessons.js";
import { readXp, signXp } from "./xp.js";

const APP = "app_9662fd6f1061e44d";
const BADGE = "xp";
const ALLOWED_ORIGINS = ["https://lern.sdisk.us", "http://localhost:8000"];
const MAX_SAVE = 20_000;
const MAX_SEALED = 40_000;

const enc = new TextEncoder();
const dec = new TextDecoder();

function corsHeaders(origin) {
  const allowed = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    "Access-Control-Allow-Origin": allowed,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "content-type, authorization",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

const json = (body, status, headers) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });

/* Replace only the metadata half of a compact save. */
const withMeta = (raw, meta) => {
  const cut = String(raw).indexOf("#");
  return (cut < 0 ? String(raw) : String(raw).slice(0, cut)) + "#" + JSON.stringify(meta);
};

/* ---- AES-GCM ------------------------------------------------------------ */

const keyCache = new Map();

async function aesKey(secret) {
  if (keyCache.has(secret)) return keyCache.get(secret);
  const digest = await crypto.subtle.digest("SHA-256", enc.encode(secret));
  const key = await crypto.subtle.importKey("raw", digest, "AES-GCM", false, ["encrypt", "decrypt"]);
  keyCache.set(secret, key);
  return key;
}

function b64(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = "";
  for (let i = 0; i < arr.length; i++) s += String.fromCharCode(arr[i]);
  return btoa(s);
}

function unb64(str) {
  const bin = atob(str);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return arr;
}

async function sealText(plain, aad, secret) {
  const key = await aesKey(secret);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: enc.encode(aad) },
    key,
    enc.encode(plain),
  );
  return b64(iv) + "." + b64(ct);
}

async function openText(sealed, aad, secret) {
  const parts = String(sealed).split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) throw new Error("bad envelope");
  const key = await aesKey(secret);
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: unb64(parts[0]), additionalData: enc.encode(aad) },
    key,
    unb64(parts[1]),
  );
  return dec.decode(plain);
}

/* ---- routes ------------------------------------------------------------- */

export default {
  async fetch(request, env) {
    const headers = corsHeaders(request.headers.get("origin") || "");
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });

    const path = new URL(request.url).pathname;
    if (!["/badges", "/lesson/start", "/lesson/finish", "/seal", "/open"].includes(path)) {
      return json({ error: "not found" }, 404, headers);
    }
    if (request.method !== "POST") return json({ error: "method not allowed" }, 405, headers);
    if (!env.SESSION_SECRET) {
      return json({ error: "SESSION_SECRET is not set" }, 501, headers);
    }

    const who = await roturSession.fromRequest(request, {
      app: APP,
      secret: env.SESSION_SECRET,
    });
    if (!who) return json({ error: "sign in with Rotur first" }, 401, headers);

    let body;
    try {
      body = await request.json();
    } catch (e) {
      return json({ error: "expected a JSON body" }, 400, headers);
    }

    if (!env.PROGRESS_KEY) {
      return json({ error: "PROGRESS_KEY is not set" }, 501, headers);
    }
    const openKeys = [env.PROGRESS_KEY];
    if (env.PROGRESS_KEY_OLD && env.PROGRESS_KEY_OLD !== env.PROGRESS_KEY) {
      openKeys.push(env.PROGRESS_KEY_OLD);
    }

    const openAny = async sealed => {
      for (const key of openKeys) {
        try {
          return await openText(sealed, who.username, key);
        } catch (e) {
          // try the previous key during a rotation, then give up
        }
      }
      return null;
    };

    /* The XP a new lesson starts from. A signed proof is the normal path; a
       legacy sealed blob is only for migrating saves made before proofs. */
    const readBase = async input => {
      if (input && input.proof) {
        const proof = await readXp(env.SESSION_SECRET, input.proof, who.username, env.SESSION_SECRET_OLD);
        if (!proof) return { error: "XP proof is not valid", status: 422 };
        return { xp: proof.xp, traced: proof.traced };
      }
      if (input && input.legacySealed) {
        if (typeof input.legacySealed !== "string" || input.legacySealed.length > MAX_SEALED) {
          return { error: "previous save is malformed", status: 400 };
        }
        const plain = await openAny(input.legacySealed);
        if (!plain) return { error: "could not open the previous save", status: 422 };
        const check = validateSave(plain, Date.now(), true);
        const meta = saveMeta(plain);
        if (!check.ok || !meta) return { error: "previous save failed validation", status: 422 };
        return { xp: meta.xp, traced: meta.traced || 0 };
      }
      return { xp: 0, traced: 0 };
    };

    if (path === "/lesson/start") {
      const base = await readBase(body);
      if (base.error) return json({ error: base.error, code: "invalid_proof" }, base.status, headers);
      const lesson = await createLesson(env.SESSION_SECRET, who.username, body || {}, base);
      if (lesson.error) return json({ error: lesson.error }, lesson.status || 400, headers);
      return json(lesson, 200, headers);
    }

    if (path === "/lesson/finish") {
      const base = await readBase(body);
      if (base.error) return json({ error: base.error, code: "invalid_proof" }, base.status, headers);
      const lesson = await finishLesson(
        env.SESSION_SECRET, who.username, body || {}, base, Date.now(), env.SESSION_SECRET_OLD,
      );
      if (lesson.error) {
        return json({ error: lesson.error, code: lesson.code }, lesson.status || 400, headers);
      }
      return json(lesson, 200, headers);
    }

    if (path === "/badges") {
      // The XP comes out of the save the worker itself sealed, never from the
      // request body, so posting a number cannot grant a badge.
      const sealed = body && body.sealed;
      if (typeof sealed !== "string" || !sealed || sealed.length > MAX_SEALED) {
        return json({ error: "send the sealed save to claim a badge" }, 400, headers);
      }
      let data = null;
      for (const key of openKeys) {
        try {
          data = await openText(sealed, who.username, key);
          break;
        } catch (e) {
          // try the previous key during a rotation, then give up
        }
      }
      if (!data) return json({ error: "could not open that save" }, 400, headers);
      const check = validateSave(data, Date.now(), true);
      const meta = saveMeta(data);
      if (!check.ok || !meta) {
        return json({ error: "save failed validation: " + (check.error || "bad metadata"), code: "invalid_progress" }, 422, headers);
      }
      const proof = meta.proof && await readXp(env.SESSION_SECRET, meta.proof, who.username, env.SESSION_SECRET_OLD);
      if (!proof || proof.xp !== meta.xp || proof.traced !== (meta.traced || 0)) {
        return json({ error: "save has no valid XP proof", code: "invalid_proof" }, 422, headers);
      }
      // progress is set, never incremented, so a replay cannot inflate a badge
      const app = new RoturApp(APP, env.ROTUR_APP_SECRET);
      try {
        await app.badges.progress(BADGE, who.username, { progress: proof.xp });
      } catch (e) {
        return json({ error: "Rotur rejected the badge update" }, 502, headers);
      }
      return json({ ok: true, xp: proof.xp }, 200, headers);
    }

    if (path === "/seal") {
      let data = body && body.data;
      if (typeof data !== "string" || !data || data.length > MAX_SAVE) {
        return json({ error: "data must be a string under " + MAX_SAVE + " characters" }, 400, headers);
      }
      const check = validateSave(data, Date.now(), !!body.legacySealed);
      if (!check.ok) {
        return json({ error: "save failed validation: " + check.error, code: "invalid_progress" }, 422, headers);
      }
      const meta = saveMeta(data);
      if (!meta) return json({ error: "save metadata is malformed", code: "invalid_progress" }, 422, headers);

      let proof = meta.proof || null;
      if (proof) {
        const current = await readXp(env.SESSION_SECRET, proof, who.username, env.SESSION_SECRET_OLD);
        if (!current || current.xp !== meta.xp || current.traced !== (meta.traced || 0)) {
          return json({ error: "save XP does not match its proof", code: "invalid_proof" }, 422, headers);
        }
        // Re-sign with the current secret, so a rotation only needs to last
        // until each device has saved once.
        proof = await signXp(env.SESSION_SECRET, who.username, meta.xp, meta.traced || 0);
        meta.proof = proof;
        data = withMeta(data, meta);
      } else {
        // Pre-proof saves can migrate once, using the blob the worker itself
        // sealed for them. Its XP must match, so stripping the proof cannot
        // promote a higher total.
        let legacyXp = null;
        if (body.legacySealed) {
          if (typeof body.legacySealed !== "string" || body.legacySealed.length > MAX_SEALED) {
            return json({ error: "previous save is malformed" }, 400, headers);
          }
          const plain = await openAny(body.legacySealed);
          const oldMeta = plain && saveMeta(plain);
          const oldCheck = plain ? validateSave(plain, Date.now(), true) : null;
          if (oldCheck && oldCheck.ok && oldMeta && oldMeta.xp === meta.xp
            && (oldMeta.traced || 0) === (meta.traced || 0)) legacyXp = oldMeta.xp;
        }
        if (meta.xp !== 0 || (meta.traced || 0) !== 0) {
          if (legacyXp === null) {
            return json({ error: "this save has no signed XP; reconnect the previous save first", code: "needs_xp_proof" }, 422, headers);
          }
        }
        proof = await signXp(env.SESSION_SECRET, who.username, meta.xp || 0, meta.traced || 0);
        meta.proof = proof;
        meta.traced = meta.traced || 0;
        data = withMeta(data, meta);
      }

      const sealed = await sealText(data, who.username, env.PROGRESS_KEY);
      return json({ sealed, proof }, 200, headers);
    }

    const sealed = body && body.sealed;
    if (typeof sealed !== "string" || !sealed || sealed.length > MAX_SEALED) {
      return json({ error: "sealed must be a string under " + MAX_SEALED + " characters" }, 400, headers);
    }
    for (const key of openKeys) {
      let data;
      try {
        data = await openText(sealed, who.username, key);
      } catch (e) {
        continue;   // try the previous key during a rotation, then give up
      }
      // Saves written before the lifetime lesson count or XP proofs existed
      // still open; the client migrates them and the next seal is strict.
      const check = validateSave(data, Date.now(), true);
      if (!check.ok) {
        return json({ error: "saved progress failed validation: " + check.error, code: "invalid_progress" }, 422, headers);
      }
      const meta = saveMeta(data);
      if (meta && meta.proof) {
        const proof = await readXp(env.SESSION_SECRET, meta.proof, who.username, env.SESSION_SECRET_OLD);
        if (!proof || proof.xp !== meta.xp || proof.traced !== (meta.traced || 0)) {
          return json({ error: "saved progress does not match its XP proof", code: "invalid_proof" }, 422, headers);
        }
      }
      return json({ data }, 200, headers);
    }
    return json({ error: "could not open that save" }, 400, headers);
  },
};
