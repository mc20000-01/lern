# lern

Short, phone-sized language and code lessons. Sign in with Rotur and progress follows the account.

Eight courses: Japanese (kana, kanji), Chinese (hanzi), Korean (hangul, hanja), JavaScript, Python,
Spanish, German, English. The English course is for people who already speak it and is the deepest:
grammar and sentence craft, punctuation, spelling and usage, rhetoric and essay writing, word roots,
vacabulary and idioms, each term paired with a plain-language explanation.

The spoken-language courses go from script and sounds up to grammar and everyday vocabulary:
tenses and particles, counters, polite forms, directions, food, work, travel, feelings and more.

## Layout

```
index.html        page shell, CSS/JS links, worker endpoints
assets/app.css    app styles on top of the sand design system
js/data.js        all course content (langs -> units -> words)
js/app.js         lesson engine, Rotur sign-in, saves, activity, friends
worker/           serverless functions: issue and grade lessons, seal/open saves, badges
CNAME             custom domain for GitHub Pages
```

Course content lives only in `js/data.js`. A unit is built with either:

- `mk(id, title, desc, [[text, pronunciation, english, kana?], ...])` for spoken languages
- `mkc(id, title, desc, [[code, meaning], ...])` for code courses

Languages with `roman: true` (Japanese, Chinese, Korean) ask for a romanisation when typing
(romaji, pinyin, romanisation) and show the script in the prompt. Kanji and hanja words take a
fourth value, the reading in kana or hangul, and accept it or the romanisation. Chinese readings
are the pinyin in the second field, compared without tone marks. Character sections sit after
the script units: thirteen kanji units, six hanzi units, eight hanja units.

Hanzi and hanja words also carry a `hint`: stroke count plus radical or components, for example
`4 strokes · 日 + 月`. A "Show stroke order" button in the lesson animates the character stroke
by stroke instead, using [Hanzi Writer](https://hanziwriter.org) and its Make Me a Hanzi data
from jsDelivr; the radical note stays below it as a caption. "Trace it" switches to Hanzi
Writer's drawing quiz: the player draws each stroke in order, with a hint after two misses and
a mistake/total message on completion. The library loads lazily on the first hint, and if it
cannot load the lesson falls back to the note. A traceable character can also be issued as a
trace question in the lesson itself: the quiz replaces the keyboard answer, pays 5 XP instead
of 10, and can be skipped (no XP, no heart). Units without a hint show no button. Hints are assigned from `CJK_HINTS` in `js/data.js` by character, so the same
character has the same note in both courses.

Units unlock in order. A "Mixed review" unit is generated at the top of each path from words in
units already finished, so it never needs to be added to the data file.

## Accounts and saving

lern cannot be used without signing in. The page loads `rotur-sdk` from unpkg (pinned to 3.14.1,
the IIFE build that exposes `window.Rotur`):

```js
const rotur = new Rotur({ app: "app_9662fd6f1061e44d" });
rotur.onChange(user => ...);   // null when signed out
```

Progress is stored on the person's Rotur account:

- bag (storage ID): `lern-progress`
- key: `save`
- permissions: the SDK asks for `storage:view` when loading, `storage:manage` when saving

### Format

One compact string, not a JSON tree:

```
0-0.2|0-3.1|1-r.4|3-5.1#{"v":2,"xp":420,"streak":6,"lastDay":"2026-12-05",...}
```

Before the `#`, each `|` part is `<language>-<unit>.<completions>` using indices into `langs`
and the language's unit list; `r` means the mixed review unit. After the `#`, a small JSON blob
holds XP, the lifetime count of finished lessons (`practiced`), characters traced in lessons
(`traced`), traced characters this week (`weekTraced`), the worker's XP `proof`, streak, week,
daily XP, current language, settings, the
settings stamp and, while a lesson is running, a `lesson` snapshot. A fresh account is
`#{"v":2,...}`. The proof is a signed token over XP and `traced`; the worker will not seal a
save whose proof does not match those numbers.

Parsing is defensive: unknown tokens, out-of-range indices and missing keys are ignored, and
older JSON-object saves (`{v:1, xp, progress}`) are still accepted and migrated on the next save.
The meta blob records the language `order` used by the indices, so reordering tabs cannot move
someone's progress to another course. Unit positions inside a language are part of the format:
add new units at the end of a course, or bump the version and migrate.

### Sealing

With the worker configured, the string is encrypted before it reaches storage:

1. the page posts it to `POST /seal`;
2. the worker checks the progress string against the real courses (see `worker/progress.js`),
   and answers `422` if it cannot be a real save;
3. if it carries a `proof`, the worker verifies that the proof's XP and `traced` match the save;
   a save without a proof is only accepted once, when the request also carries the previous
   worker-sealed blob and that blob's XP matches (the upgrade path for existing accounts);
4. a valid string is encrypted with AES-GCM, keyed by `PROGRESS_KEY` (server-side secret) and
   bound to the caller's username, and only `{ v: 2, sealed: "<iv>.<ciphertext>" }` is written;
5. loading sends it to `POST /open`, which checks it again before returning it.

Proofs come from `POST /lesson/finish`; see [Lessons](#lessons). A plaintext or unsealed blob
written straight into Rotur storage is refused once `LERN_SAVE_API` is set, so it cannot be
shown as progress.

A save the worker refuses is never uploaded and never falls back to plaintext; the header shows
`Save blocked` and the local copy is kept. A sealed save already on the account that fails the
check is not merged: the page keeps its own copy and writes that back on the next save.

A password shipped in the page would not be encryption from anyone who can read the JS, so the
key lives only on the worker. Without the worker, saves are still compact but plaintext, and the
home header says `Unencrypted` instead of `Saved`.

Validation rejects unknown units, bad types, impossible weeks or streaks, repeated entries and
XP beyond what the player's finished lessons could pay. XP itself is no longer client-reported:
the worker issues each lesson's ten questions, keeps them in a signed ticket, and grades every
answer at the end. What the worker still has to take on trust is the drawing itself (Hanzi
Writer checks it in the browser) and that the player was a person rather than a script reading
`js/data.js`. The exact limits are in `worker/README.md`.

### Autosave

Every progress change writes the local cache and schedules a cloud save 600 ms later, so bursts
collapse into one write: each answered question, lesson completion, placement, review, language
switch, any setting and a reset. A pending save is flushed when the tab is hidden or closed.
`Save now` in Settings forces one. A refused or failed write only sets a "Not saved" note;
lessons keep working.

### Resuming

The `lesson` snapshot is `{m, l, u, i, h, r, w, q, t, a}`: mode, language, unit id, question
index, hearts, right and wrong counts, the question list as `kind:wordIndex`, the worker ticket,
the first answers given so far and the count of practice traces `tx`. Review lessons also store `rw`, the word references their
random pool was built from, so a reload does not rebuild a different review. Placement tests use
`{m: "p", i, r, w, q, res}`, where each question is `kind:unitIndex:wordIndex` and `res` holds
the per-unit right/total counts collected so far. After a reload or on another device, sign-in
rebuilds the same questions and continues at the saved index, hearts and results included. A
snapshot without a ticket is dropped when the worker is configured, because its XP cannot be
paid. Quitting clears it, and a finished lesson or placement writes no snapshot. A lesson you
were in wins over the home screen but not over a deep link.

## Lessons

Starting a unit posts to `POST /lesson/start` with the language, unit id, language audio setting
and a review word list when needed. The worker replies with a signed ticket and ten
`[kind, wordIndex]` questions. The page renders only those, and on the last question posts the
ticket plus the first answer to each to `POST /lesson/finish`.

The worker checks that the ticket belongs to the caller, has not expired (seven days), and was
issued at the caller's current XP. It grades the text answers against the course data and pays
10 XP each; each issued trace question that was completed pays 5. A retried question never pays
twice, and replaying a finished ticket returns the same total rather than more. The response
includes a new proof and the new `traced` count, which the page stores in its next save.

No worker configured means the local lesson engine: the same units and trace questions still
work, but the page itself awards XP (`Unencrypted`, no badges).

### Merging

On sign-in the cache and the account save are merged:

- per unit, the highest completion count wins;
- weekly XP comes from the newer week;
- `practiced` (lifetime lessons) keeps the highest count, since a reset never lowers it;
- settings come from the newer `settingsAt` stamp;
- `traced` keeps the higher count, and the winner's proof is kept only when its XP is the
  winner's XP;
- a merged result that differs from what the account held is pushed back.

Local `localStorage` is only a cache, keyed `lern:<user id>`, so two accounts on one browser never
see each other's course. Pre-account saves are adopted once.

## Deep links

- `https://lern.sdisk.us/#/ja` opens Japanese
- `https://lern.sdisk.us/#/ja/hira2` opens that unit (home if it is still locked)

## Rotur profile, friends and badges

While signed in, an activity card shows progress on the person's Rotur profile:

```js
rotur.socket.addActivity({
  id: "lern",
  title: "Practicing Japanese",
  details: "Hiragana: k-row",
  status: "120 XP this week - 4 day streak - 3 traced this week",
  url: "https://lern.sdisk.us/#/ja/hira2",
  start_time: Date.now(),
  lern: { xp: 420, week: 120, week_traced: 3, streak: 4, traced: 18 }
});
```

When not in a lesson it reads `lern`, `<language> - 3/39 units`, the weekly XP and links to the
course; the status text ends with this week's traced characters once there are any, and the
`lern` field carries them as `week_traced` (this week) and `traced` (lifetime) for the profile
card and friends chart. The card is refreshed after each save and removed on sign-out or when the tab closes.
Settings has a `Show XP on Rotur` switch (on by default, synced).

`Friends this week` lists Rotur friends with Monday-to-Sunday XP as a small bar chart (bars
scaled to the highest day in the list, empty days dimmed), read from the public
`GET /v3/status/live?name=` route (no extra permission) and parsed from the activity's `lern`
field, falling back to the `NN XP this week` text and a single weekly bar when a friend has no
daily history. Each row also shows the friend's traced characters for the current week from
`lern.week_traced` (or the `NN traced this week` status suffix), so the comparison is like for
like with their weekly XP. Friends appear only while lern is open in their browser.

The home screen shows the player's own last seven days (UTC) as one bar per day with the day's
XP, plus the seven-day total, from the same `days` history. The header chips carry total XP,
the lifetime traced count, and the save state; the friends card shows this week's traced
characters, which reset with weekly XP on Monday.

Badges are different: Rotur only lets a server grant them. `worker/` reads XP out of the sealed
save it just checked, so the badge request carries no number a client could choose. See
`worker/README.md`. Without sealing configured, saves are plaintext and badge syncing is
skipped.

## Configuration

In `index.html`, before the app scripts:

```html
<script>window.LERN_SAVE_API = "https://<worker>";</script>
<script>window.LERN_BADGE_API = "https://<worker>/badges";</script>
```

`LERN_SAVE_API` is used as a base (`/seal` and `/open` are appended), so give it the worker root.
Both default to empty, which disables sealing and badges.

### The app secret

The app ID above is public and safe to commit. The app secret (`rsec_...`) is not: it belongs on a
server only, which is why the worker exists. Never put it in this repo, `index.html` or the JS.
Rotate it in the app's Settings and credentials page on rotur.dev if it is ever exposed.

GitHub Pages must be listed as a redirect URI for the app: `https://lern.sdisk.us/`
(and `http://localhost:8000/` while developing).

## Deploying

Static GitHub Pages. `CNAME` sets the domain to `lern.sdisk.us`. At the DNS provider:

```
lern.sdisk.us.  CNAME  mc20000-01.github.io.
```

Then enable "Enforce HTTPS" in the repository Pages settings once the certificate is issued.

## Tests

```sh
cd worker
npm test
```

Uses Node's built-in test runner (no dependencies): `tests/progress.test.mjs` for the save
validator and course shape, `tests/lessons.test.mjs` for tickets, grading, replay, expiry and
proofs, and `tests/client.test.mjs` for the page's server lesson, trace, migration,
save/rejection and badge flows in a small DOM harness. Run
`node worker/sync-courses.mjs` after changing units so the validator and data stay in sync.
