# lern worker

Two jobs that cannot be done safely in a static page:

- `POST /badges` grants Rotur badges for XP milestones (needs the app secret).
- `POST /seal` and `POST /open` encrypt and decrypt the compact progress string, so the key
  never reaches the browser.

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
npx wrangler secret put PROGRESS_KEY       # any long random string, for sealing saves
npx wrangler deploy
```

`PROGRESS_KEY` is hashed with SHA-256 and used as the AES-GCM key. Changing it makes existing
sealed saves unreadable, so set it once and keep it. Saves are sealed with the caller's username
bound in as additional data, so one account's blob cannot be opened by another.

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

`POST /badges` with `{ "xp": 1234 }` and a signed-in Rotur caller:

1. `roturSession.fromRequest` checks the SDK's proof header with Rotur, so the username
   comes from Rotur, never from the request body.
2. The XP value is validated (`0 <= xp <= 10000000`).
3. `RoturApp.badges.progress("xp", username, { progress: xp })` sets, never increments,
   so replaying a request cannot inflate a badge. Only that app's users can receive it.

`GET /v3/apps/:app/badges` lists the definitions; profiles show the badge as
`<app slug>:xp`.
