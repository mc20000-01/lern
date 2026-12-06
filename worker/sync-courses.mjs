/* Regenerates worker/courses.js from js/data.js.
 *
 * The worker cannot import the browser script (it declares `langs` as a
 * classic global), so it keeps just enough of it to validate saves: the course
 * order and how many units each course has. Run after editing js/data.js:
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

const body = `/* Generated from js/data.js by worker/sync-courses.mjs. Do not edit by hand.
 * Only what save validation needs: the course keys and their unit counts. */

export const COURSE_ORDER = ${JSON.stringify(order)};

export const UNIT_COUNTS = ${JSON.stringify(counts)};
`;

writeFileSync(join(here, "courses.js"), body);
console.log(`wrote worker/courses.js (${order.length} courses, ${order.map(k => `${k}:${counts[k]}`).join(" ")})`);
