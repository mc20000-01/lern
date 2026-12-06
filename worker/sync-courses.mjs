/* Regenerates worker/courses.js from js/data.js.
 *
 * The worker cannot import the browser script (it declares `langs` as a
 * classic global), so it keeps its own copy of what server-graded lessons and
 * save validation need: course order, unit counts, and each unit's words.
 * Run after editing js/data.js:
 *
 *   node worker/sync-courses.mjs
 */

import { readFileSync, writeFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "..", "js", "data.js");

const langs = runInNewContext(readFileSync(source, "utf8") + "\nlangs", {});
const order = Object.keys(langs);
const counts = Object.fromEntries(order.map(k => [k, langs[k].units.length]));

// A trace question only makes sense for one Han character that already has a
// hint (the radical note shown under the drawing). Keep this in step with
// canAnimate() in js/app.js.
const HANZI = /^[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]$/;

const content = {};
for (const key of order) {
  const lang = langs[key];
  content[key] = {
    kind: lang.kind === "code" ? "code" : "",
    roman: !!lang.roman,
    units: lang.units.map(unit => ({
      id: unit.id,
      words: unit.words.map(w => [
        w.t,
        w.p || "",
        w.en,
        w.kana || "",
        w.hint && HANZI.test(w.t) ? 1 : 0,
      ]),
    })),
  };
}

const body = `/* Generated from js/data.js by worker/sync-courses.mjs. Do not edit by hand.
 * COURSE_ORDER and UNIT_COUNTS feed save validation; CONTENT feeds the lesson
 * issuer and grader. Word rows are [text, pronunciation, english, kana, traceable].
 */

export const COURSE_ORDER = ${JSON.stringify(order)};

export const UNIT_COUNTS = ${JSON.stringify(counts)};

export const CONTENT = ${JSON.stringify(content)};
`;

writeFileSync(join(here, "courses.js"), body);
console.log(`wrote worker/courses.js (${order.length} courses, ${order.map(k => `${k}:${counts[k]}`).join(" ")})`);
