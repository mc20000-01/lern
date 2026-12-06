# lern worker

Four jobs that cannot be done safely in a static page:

- `POST /lesson/start` issues ten signed lesson questions; `POST /lesson/finish` grades them
  and signs the resulting XP, so the page cannot choose its own XP.
- `POST /badges` grants Rotur badges for XP milestones (needs the app secret).
- `POST /seal` and `POST /open` encrypt and decrypt the compact progress string, so the key
  never reaches the browser.
- The save routes validate the progress before accepting it, so a hand-written or edited save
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
# only while rotating SESSION_SECRET:
# npx wrangler secret put SESSION_SECRET_OLD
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

`SESSION_SECRET` also signs lesson tickets and XP proofs. To rotate it: set `SESSION_SECRET` to
the new value and put the previous one in `SESSION_SECRET_OLD`. `/open`, `/seal`, `/badges`
and lesson starts/finishes accept proofs and tickets signed with either; `/seal` re-signs every
proof with the new secret, and an outstanding lesson ticket can still finish. `roturSession`
uses only the current secret, so everyone signs in again. Remove `SESSION_SECRET_OLD` once
every device has saved since the rotation.

Wrangler prints the URL, for example `https://lern-badges.<account>.workers.dev`.

If you host it on your own domain, add that origin to `ALLOWED_ORIGINS` in `index.js`.

### Deploy from GitHub Actions

`.github/workflows/deploy-worker.yml` runs the tests and deploys on every push that touches
`worker/`, and can be started by hand with `gh workflow run deploy-worker.yml`. It reads these
repository secrets (Settings -> Secrets and variables -> Actions):

| Secret | Value |
| --- | --- |
| `CLOUDFLARE_API_TOKEN` | API token with the `Workers Scripts: Edit` permission |
| `CLOUDFLARE_ACCOUNT_ID` | the account id shown in the Cloudflare dashboard |
| `SESSION_SECRET` | any long random string |
| `ROTUR_APP_SECRET` | the app secret (`rsec_...`) |
| `PROGRESS_KEY` | the random key from `worker/.dev.vars` |

Or set them from a terminal (each command prompts for the value, so it stays out of shell
history):

```sh
gh secret set CLOUDFLARE_API_TOKEN --repo mc20000-01/lern
gh secret set CLOUDFLARE_ACCOUNT_ID --repo mc20000-01/lern
gh secret set SESSION_SECRET --repo mc20000-01/lern
gh secret set ROTUR_APP_SECRET --repo mc20000-01/lern
gh secret set PROGRESS_KEY --repo mc20000-01/lern
```

The workflow pushes `SESSION_SECRET`, `ROTUR_APP_SECRET` and `PROGRESS_KEY` to the worker as
secrets before `wrangler deploy`, so no secret value is stored in the repository, and reruns
simply overwrite them with the same values. Until all five secrets exist the deploy step is
skipped with a warning after the tests pass.

`SESSION_SECRET_OLD` and `PROGRESS_KEY_OLD` are not managed by the workflow; add them by hand
with `npx wrangler secret put` while rotating, then delete them once every device has saved.
The deploy step prints the worker URL to the run summary.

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

### Lessons

`POST /lesson/start` takes `{ lang, unit, audio, refs? }` plus either the current XP `proof` or
the previous `legacySealed` blob. It reads the current XP from that proof/blob (never from the
body), builds ten questions from `courses.js` (trace questions on every fifth slot when the word
has a hint), and returns `{ token, q: [[kind, wordIndex], ...] }`. The token is HMAC-signed with
`SESSION_SECRET`, bound to the username, carries the starting XP, and expires in seven days.

`POST /lesson/finish` takes `{ token, answers: [[index, answer], ...], tracedExtra }` and grades
all ten answers from the course data. Text answers pay 10 XP, completed issued trace questions
pay 5, and `traced` counts both those traces and up to 20 practice traces reported for the
lesson. The ticket must have been issued at the caller's current XP; a replay after finishing
returns the same total instead of more. The response is
`{ proof, xp, traced, gained, right, traces }`, where `proof` is HMAC-signed over `{ xp, traced }`
and bound to the username.

### Save routes

`POST /seal` and `POST /open` run `validateSave` from `progress.js` on the plaintext:

- the progress grammar, course indices and unit bounds must match `courses.js`;
- `xp` must be a multiple of 10 and no more than 100 XP per lifetime finished lesson
  (`practiced`), which is the most a lesson can pay;
- weekly XP, daily XP and the streak must fit inside the total, and weekly traced characters
  cannot exceed the lifetime traced count;
- metadata may only contain the fields the page writes, with the right types;
- a running-lesson snapshot must have a known mode, language, unit and question shapes.

`/seal` also requires an XP `proof` that matches the save's `xp` and `traced`. The one exception
is the upgrade path: a save without a proof is accepted when the request includes its previous
worker-sealed blob and that blob's XP matches, which lets existing accounts migrate once. A
plaintext save cannot bootstrap a higher total this way. `/open` verifies the proof too; saves
sealed before proofs existed are still opened, and their client drops any running lesson without
a ticket.

### What this can and cannot stop

It stops edited numbers that do not hang together: local-storage XP changes, impossible totals,
a completion in a unit that does not exist, invented days, fields the page never writes. Those
requests get `422` and nothing is stored.

It now also stops edited XP and traced totals: saves need a worker proof, and the proof only
comes from a ticket the worker issued and graded at the caller's current XP. Replaying a
ticket does not pay twice, tickets cannot be moved between accounts or forward to a higher XP
base, and they expire after seven days.

It cannot verify that a drawing was real, because Hanzi Writer runs in the browser; the worker
records the completion the client reports for issued trace questions, and practice traces are
capped at 20 per lesson and never pay XP. It also cannot tell a person from a script that reads
`js/data.js` and posts correct answers. The weekly/daily activity and streak are still
client-reported within validator bounds. These are acceptable for a learning app; a competitive
leaderboard would need server-side drawing checks and anti-automation limits.

`GET /v3/apps/:app/badges` lists the definitions; profiles show the badge as
`<app slug>:xp`.

## Tests

```sh
cd worker
npm test
```

`tests/progress.test.mjs` covers the validator and checks that `courses.js` still matches
`js/data.js`. `tests/lessons.test.mjs` issues real tickets, grades right and wrong answers,
checks replay, expiry, user binding and forged proofs. `tests/client.test.mjs` drives the page
in a small DOM harness against the real worker modules: lessons earn proofed XP including
traces, the second lesson reaches a badge, a mid-lesson save carries its ticket, a pre-proof
save migrates once, edited XP is refused, a tampered stored save is replaced without a
plaintext fallback, and a worker `422` never falls back to plaintext. Node's built-in test
runner is used, so there is nothing to install.
