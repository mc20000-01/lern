/* HMAC-signed, stateless tokens.
 *
 * Used for two things:
 *   - a lesson ticket, so the worker can issue questions and later grade them
 *     without keeping session state;
 *   - an XP proof, so a save's XP must match a total the worker signed.
 *
 * Both are bound to the caller's username and are only as secret as
 * SESSION_SECRET. Rotating that secret invalidates outstanding lessons and
 * all saves, so treat it like the encryption key.
 */

const enc = new TextEncoder();
const dec = new TextDecoder();
const keys = new Map();

function b64url(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = "";
  for (let i = 0; i < arr.length; i++) s += String.fromCharCode(arr[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function unb64url(str) {
  const b64 = String(str).replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "===".slice((b64.length + 3) % 4));
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return arr;
}

async function hmacKey(secret, label) {
  const id = label + "\0" + secret;
  if (keys.has(id)) return keys.get(id);
  const digest = await crypto.subtle.digest("SHA-256", enc.encode(id));
  const key = await crypto.subtle.importKey(
    "raw", digest, { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"],
  );
  keys.set(id, key);
  return key;
}

export async function signToken(secret, label, payload) {
  const body = b64url(enc.encode(JSON.stringify(payload)));
  const sig = await crypto.subtle.sign("HMAC", await hmacKey(secret, label), enc.encode(body));
  return body + "." + b64url(new Uint8Array(sig));
}

export async function readToken(secret, label, token) {
  if (typeof token !== "string" || token.length > 6000) return null;
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  let ok = false;
  try {
    ok = await crypto.subtle.verify(
      "HMAC",
      await hmacKey(secret, label),
      unb64url(parts[1]),
      enc.encode(parts[0]),
    );
  } catch (e) {
    return null;
  }
  if (!ok) return null;
  try {
    const payload = JSON.parse(dec.decode(unb64url(parts[0])));
    return payload && typeof payload === "object" && !Array.isArray(payload) ? payload : null;
  } catch (e) {
    return null;
  }
}
