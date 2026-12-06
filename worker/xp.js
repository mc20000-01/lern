/* Signed XP totals.
 *
 * A save's `xp` is only accepted when it matches a proof the worker signed.
 * Proofs are produced by a graded lesson (or by migrating one previously
 * sealed save), so editing localStorage, a request body or the decrypted save
 * cannot raise XP. A proof is bound to the Rotur username and carries the
 * traced-character total as well.
 */

import { signToken, readToken } from "./tokens.js";

export const MAX_XP = 10_000_000;
const MAX_TRACED = 1_000_000;
const LABEL = "lern-xp";

export async function signXp(secret, username, xp, traced, now = Date.now()) {
  return signToken(secret, LABEL, {
    v: 1, u: username, xp: Math.floor(xp), tr: Math.floor(traced || 0), at: now,
  });
}

export async function readXp(secret, token, username, oldSecret) {
  // A rotation keeps the previous signing key for a while, so saves and
  // outstanding lesson tickets survive. New proofs always use `secret`.
  const keys = [secret, oldSecret].filter((s, i, all) => s && all.indexOf(s) === i);
  for (const key of keys) {
    const payload = await readToken(key, LABEL, token);
    if (!payload || payload.v !== 1 || payload.u !== username) continue;
    if (!Number.isInteger(payload.xp) || payload.xp < 0 || payload.xp > MAX_XP) continue;
    if (!Number.isInteger(payload.tr) || payload.tr < 0 || payload.tr > MAX_TRACED) continue;
    return { xp: payload.xp, traced: payload.tr };
  }
  return null;
}
