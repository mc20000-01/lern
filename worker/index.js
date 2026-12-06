/* lern worker.
 *
 * The only place the Rotur app secret and the save encryption key exist.
 *
 *   POST /badges  { "sealed": "..." }   -> grants the levelled xp badge
 *   POST /seal    { "data": "0-0.1#{}" }-> { "sealed": "<iv>.<ciphertext>" }
 *   POST /open    { "sealed": "..." }   -> { "data": "0-0.1#{}" }
 *
 * Every route needs a signed-in Rotur caller (roturSession checks the SDK's
 * proof header). Sealed saves are AES-GCM with a key derived from
 * PROGRESS_KEY and bound to the caller's username, so one account's blob
 * cannot be opened as another's.
 *
 * /seal and /open both run the plaintext through progress.js first: a save
 * whose numbers cannot be earned (unknown units, XP beyond what its lessons
 * pay for, impossible weeks or streaks) is rejected with 422, never stored.
 * /badges accepts the same sealed save instead of a raw XP number, so a badge
 * cannot be claimed by posting an arbitrary value.
 *
 * Secrets: ROTUR_APP_SECRET, SESSION_SECRET, PROGRESS_KEY, optional PROGRESS_KEY_OLD.
 * /badges needs PROGRESS_KEY too, since it reads the XP out of the sealed save.
 *
 * Rotation: set PROGRESS_KEY to the new random key and put the previous value in
 * PROGRESS_KEY_OLD. New saves are sealed with PROGRESS_KEY; old ones still open,
 * and get re-sealed on the next save, so PROGRESS_KEY_OLD can be removed later.
 */

import { roturSession, RoturApp } from "rotur-sdk/server";

import { validateSave } from "./progress.js";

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
    if (!["/badges", "/seal", "/open"].includes(path)) {
      return json({ error: "not found" }, 404, headers);
    }
    if (request.method !== "POST") return json({ error: "method not allowed" }, 405, headers);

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
      if (!check.ok) {
        return json({ error: "save failed validation: " + check.error, code: "invalid_progress" }, 422, headers);
      }
      // progress is set, never incremented, so a replay cannot inflate a badge
      const app = new RoturApp(APP, env.ROTUR_APP_SECRET);
      try {
        await app.badges.progress(BADGE, who.username, { progress: check.xp });
      } catch (e) {
        return json({ error: "Rotur rejected the badge update" }, 502, headers);
      }
      return json({ ok: true, xp: check.xp }, 200, headers);
    }

    if (path === "/seal") {
      const data = body && body.data;
      if (typeof data !== "string" || !data || data.length > MAX_SAVE) {
        return json({ error: "data must be a string under " + MAX_SAVE + " characters" }, 400, headers);
      }
      const check = validateSave(data);
      if (!check.ok) {
        return json({ error: "save failed validation: " + check.error, code: "invalid_progress" }, 422, headers);
      }
      const sealed = await sealText(data, who.username, env.PROGRESS_KEY);
      return json({ sealed }, 200, headers);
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
      // Saves written before the lifetime lesson count existed still open; the
      // client migrates them and the next seal is strict.
      const check = validateSave(data, Date.now(), true);
      if (!check.ok) {
        return json({ error: "saved progress failed validation: " + check.error, code: "invalid_progress" }, 422, headers);
      }
      return json({ data }, 200, headers);
    }
    return json({ error: "could not open that save" }, 400, headers);
  },
};
