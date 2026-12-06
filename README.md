# lern

Short, phone-sized language and code lessons. Sign in with Rotur and progress follows the account.

Seven courses: Japanese (kana, kanji), Chinese (hanzi), Korean (hangul, hanja), JavaScript, Python,
Spanish, German.

## Layout

```
index.html        page shell, CSS/JS links, worker endpoints
assets/app.css    app styles on top of the sand design system
js/data.js        all course content (langs -> units -> words)
js/app.js         lesson engine, Rotur sign-in, saves, activity, friends
worker/           serverless functions: seal/open saves, grant XP badges
CNAME             custom domain for GitHub Pages
```

Course content lives only in `js/data.js`. A unit is built with either:

- `mk(id, title, desc, [[text, pronunciation, english, kana?], ...])` for spoken languages
- `mkc(id, title, desc, [[code, meaning], ...])` for code courses

Languages with `roman: true` (Japanese, Chinese, Korean) ask for a romanisation when typing
(romaji, pinyin, romanisation) and show the script in the prompt. Kanji and hanja words take a
fourth value, the reading in kana or hangul, and accept it or the romanisation. Chinese readings
are the pinyin in the second field, compared without tone marks. Character sections sit after
the script units: eight kanji units, six hanzi units, six hanja units.

Hanzi and hanja words also carry a `hint`: stroke count plus radical or components, for example
`4 strokes · 日 + 月`. A "Show stroke order" button in the lesson animates the character stroke
by stroke instead, using [Hanzi Writer](https://hanziwriter.org) and its Make Me a Hanzi data
from jsDelivr; the radical note stays below it as a caption. "Trace it" switches to Hanzi
Writer's drawing quiz: the player draws each stroke in order, with a hint after two misses and
a mistake/total message on completion. The library loads lazily on the first hint, and if it
cannot load the lesson falls back to the note. Units without a hint show no button. Hints are assigned from `CJK_HINTS` in `js/data.js` by character, so the same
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
holds XP, the lifetime count of finished lessons (`practiced`), streak, week, daily XP, current
language, settings, the settings stamp and, while a lesson is running, a `lesson` snapshot. A
fresh account is `#{"v":2,...}`.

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
3. a valid string is encrypted with AES-GCM, keyed by `PROGRESS_KEY` (server-side secret) and
   bound to the caller's username;
4. only `{ v: 2, sealed: "<iv>.<ciphertext>" }` is written to Rotur storage;
5. loading sends it to `POST /open`, which checks it again before returning it.

A save the worker refuses is never uploaded and never falls back to plaintext; the header shows
`Save blocked` and the local copy is kept. A sealed save already on the account that fails the
check is not merged: the page keeps its own copy and writes that back on the next save.

A password shipped in the page would not be encryption from anyone who can read the JS, so the
key lives only on the worker. Without the worker, saves are still compact but plaintext, and the
home header says `Unencrypted` instead of `Saved`.

Validation rejects unknown units, bad types, impossible weeks or streaks, repeated entries and
XP beyond what the player's finished lessons could pay. It cannot prove the lessons were really
played: the client reports the counts. For progress that the server itself cannot be talked out
of, the worker would have to issue the questions and grade them; the current split is documented
in `worker/README.md`.

### Autosave

Every progress change writes the local cache and schedules a cloud save 600 ms later, so bursts
collapse into one write: each answered question, lesson completion, placement, review, language
switch, any setting and a reset. A pending save is flushed when the tab is hidden or closed.
`Save now` in Settings forces one. A refused or failed write only sets a "Not saved" note;
lessons keep working.

### Resuming

The `lesson` snapshot is `{m, l, u, i, h, r, w, q}`: mode, language, unit id, question index,
hearts, right and wrong counts, and the question list as `kind:wordIndex`. Placement tests use
`{m: "p", i, r, w, q, res}`, where each question is `kind:unitIndex:wordIndex` and `res` holds
the per-unit right/total counts collected so far. After a reload or on another device, sign-in
rebuilds the same questions and continues at the saved index, hearts and results included.
Quitting clears it, and a finished lesson or placement writes no snapshot. A lesson you were in
wins over the home screen but not over a deep link.

### Merging

On sign-in the cache and the account save are merged:

- per unit, the highest completion count wins;
- weekly XP comes from the newer week;
- `practiced` (lifetime lessons) keeps the highest count, since a reset never lowers it;
- settings come from the newer `settingsAt` stamp;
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
  status: "120 XP this week - 4 day streak",
  url: "https://lern.sdisk.us/#/ja/hira2",
  start_time: Date.now(),
  lern: { xp: 420, week: 120, streak: 4 }
});
```

When not in a lesson it reads `lern`, `<language> - 3/39 units`, the weekly XP and links to the
course. The card is refreshed after each save and removed on sign-out or when the tab closes.
Settings has a `Show XP on Rotur` switch (on by default, synced).

`Friends this week` lists Rotur friends with Monday-to-Sunday XP as a small bar chart (bars
scaled to the highest day in the list, empty days dimmed), read from the public
`GET /v3/status/live?name=` route (no extra permission) and parsed from the activity's `lern`
field, falling back to the `NN XP this week` text and a single weekly bar when a friend has no
daily history. Friends appear only while lern is open in their browser.

The home screen shows the player's own last seven days (UTC) as one bar per day with the day's
XP, plus the seven-day total, from the same `days` history.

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

Uses Node's built-in test runner (no dependencies): the worker save validator and course shape,
plus the page's save/rejection/badge/stroke flows in a small DOM harness. Run
`node worker/sync-courses.mjs` after changing units so the validator and data stay in sync.
