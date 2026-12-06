# lern worker

Three jobs that cannot be done safely in a static page:

- `POST /badges` grants Rotur badges for XP milestones (needs the app secret).
- `POST /seal` and `POST /open` encrypt and decrypt the compact progress string, so the key
  never reaches the browser.
- Both save routes validate the progress before accepting it, so a hand-written or edited save
  with impossible numbers is refused with `422` instead of being stored.

Every route needs a signed-in Rotur caller, checked with `roturSession`.

One levelled badge, `xp`, whose progress is the person's total XP; Rotur shows the highest
tier they have reached.

| Tier | Threshold |
| --- | --- |
| Beginner | 100 XP |
| Regular | 500 XP |
| Committed | 1500 XP |
| Scholar | 4000 XP |
| Master | 10000 XP |

## 1. Define the badge once

From your machine, with the app secret (this is the only place it is typed; it is not stored
in this repo):

```sh
export ROTUR_APP_SECRET='rsec_...'

curl -X POST https://api.rotur.dev/v3/apps/app_9662fd6f1061e44d/badges \
  -u "app_9662fd6f1061e44d:$ROTUR_APP_SECRET" \
  -H 'content-type: application/json' \
  -d '{
    "id": "xp",
    "label": "lern XP",
    "unit": "XP",
    "tiers": [
      { "threshold": 100,   "name": "Beginner",  "description": "Earned {value} XP on lern" },
      { "threshold": 500,   "name": "Regular",   "description": "Earned {value} XP on lern" },
      { "threshold": 1500,  "name": "Committed", "description": "Earned {value} XP on lern" },
      { "threshold": 4000,  "name": "Scholar",   "description": "Earned {value} XP on lern" },
      { "threshold": 10000, "name": "Master",    "description": "Earned {value} XP on lern" }
    ]
  }'
```

`400` with "badge exists" on a second run is fine.

## 2. Deploy

```sh
cd worker
npm install
npx wrangler secret put ROTUR_APP_SECRET   # the same rsec_... value
npx wrangler secret put SESSION_SECRET     # any long random string
npx wrangler secret put PROGRESS_KEY       # the random key from worker/.dev.vars
npx wrangler deploy
```

`PROGRESS_KEY` is hashed with SHA-256 and used as the AES-GCM key. A fresh random 32-byte key
has been generated in `worker/.dev.vars` (gitignored, never committed); open that file and paste
its value, or generate another with `openssl rand -base64 32 | tr '+/' '-_' | tr -d '='`.
Saves are sealed with the caller's username bound in as additional data, so one account's blob
cannot be opened by another.

Course shape for validation lives in `worker/courses.js`. It is generated, not edited by hand;
rerun it whenever units are added or removed in `js/data.js`:

```sh
node worker/sync-courses.mjs
```

If the shape is stale, saves that use the new units are refused until the worker is redeployed
with the regenerated file.

To rotate the key without losing saves: set `PROGRESS_KEY` to the new value and put the previous
one in `PROGRESS_KEY_OLD`. New saves are sealed with the new key, and `/open` falls back to the
old key so existing saves still load and get re-sealed on their next save. Remove
`PROGRESS_KEY_OLD` once every device has saved since the rotation.

Wrangler prints the URL, for example `https://lern-badges.<account>.workers.dev`.

If you host it on your own domain, add that origin to `ALLOWED_ORIGINS` in `index.js`.

## 3. Point the page at it

In `index.html`, before the app scripts load:

```html
<script>window.LERN_SAVE_API = "https://lern-badges.<account>.workers.dev";</script>
<script>window.LERN_BADGE_API = "https://lern-badges.<account>.workers.dev/badges";</script>
```

`LERN_SAVE_API` is the worker root; lern appends `/seal` and `/open`. Until these are set, saves
are compact but unencrypted (the header says `Unencrypted`) and badges are skipped.

## What it does

`POST /badges` with `{ "sealed": "<iv>.<ciphertext>" }` and a signed-in Rotur caller:

1. `roturSession.fromRequest` checks the SDK's proof header with Rotur, so the username
   comes from Rotur, never from the request body.
2. The worker opens the sealed save (trying `PROGRESS_KEY` and then `PROGRESS_KEY_OLD`) and
   runs the same validator as `/open`.
3. XP comes out of that save; the request body has no XP field to trust.
4. `RoturApp.badges.progress("xp", username, { progress: xp })` sets, never increments,
   so replaying a request cannot inflate a badge. Only that app's users can receive it.

`POST /seal` and `POST /open` run `validateSave` from `progress.js` on the plaintext:

- the progress grammar, course indices and unit bounds must match `courses.js`;
- `xp` must be a multiple of 10 and no more than 100 XP per lifetime finished lesson
  (`practiced`), which is the most a lesson can pay;
- weekly XP, daily XP and the streak must fit inside the total;
- metadata may only contain the fields the page writes, with the right types;
- a running-lesson snapshot must have a known mode, language, unit and question shapes.

`/open` gives saves sealed before `practiced` existed one derived from their XP, so those still
load and are re-sealed in the new shape. `/seal` is strict.

### What this can and cannot stop

It stops edited numbers that do not hang together: local-storage XP changes, impossible totals,
a completion in a unit that does not exist, invented days, fields the page never writes. Those
requests get `422` and nothing is stored.

It cannot prove the answers were really given, because the browser still reports the lesson
counts. Someone who signs in and writes a fully consistent save for lessons they never played
will pass, and badges inherit that limit: they read XP from a checked save rather than from the
request, but a fabricated save that passes is still (mis)counted. Real prevention means moving
lesson issuing and grading into the worker (questions, answers and XP all server-side), which
also removes offline play; that is the next step if the XP leaderboard ever needs to be
cheat-proof.

`GET /v3/apps/:app/badges` lists the definitions; profiles show the badge as
`<app slug>:xp`.

## Tests

```sh
cd worker
npm test
```

`tests/progress.test.mjs` covers the validator and checks that `courses.js` still matches
`js/data.js`. `tests/client.test.mjs` drives the page in a small DOM harness against the real
validator: a valid save is sealed and used for the badge, a tampered save is blocked without a
plaintext fallback, a rejected stored save is not merged, and the stroke hint and trace quiz
mount. Node's built-in test runner is used, so there is nothing to install.
