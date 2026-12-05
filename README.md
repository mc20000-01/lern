# lern

Short, phone-sized language and code lessons: Japanese, JavaScript, Python, Spanish and German.

## Layout

```
index.html        page shell, links the stylesheet and scripts
assets/app.css    app styles on top of the sand design system
js/data.js        all course content (langs -> units -> words)
js/app.js         lesson engine, Rotur sign-in, cloud saves, settings, speech
CNAME             custom domain for GitHub Pages
```

Course content lives only in `js/data.js`. A unit is built with either:

- `mk(id, title, desc, [[text, pronunciation, english], ...])` for spoken languages
- `mkc(id, title, desc, [[code, meaning], ...])` for code courses

Spoken words take an optional fourth value, the kana reading. Kanji units use it so the reading is
taught as kana and accepts either kana or romaji when typing.

Units unlock in order, so new units should be appended or inserted where they belong in the path.
A "Mixed review" unit is generated at the top of each path from words in units already finished,
so it never needs to be added to the data file.

## Accounts and saving

lern cannot be used without signing in. The page loads `rotur-sdk` from unpkg (pinned to 3.14.1, the
IIFE build that exposes `window.Rotur`) and creates one client:

```js
const rotur = new Rotur({ app: "app_9662fd6f1061e44d" });
rotur.onChange(user => ...);   // null when signed out
```

Signed-out visitors get the sign-in gate; every lesson, setting and save path is behind it.

Progress is stored on the person's Rotur account, not in this repo:

- bag (storage ID): `lern-progress`
- key: `save`, one JSON object per account holding `xp`, `streak`, `lastDay`, `lang`, per-unit `progress` and `settings`
- permissions: the SDK asks for `storage:view` when loading and `storage:manage` when saving

Local `localStorage` is only a cache, keyed `lern:<user id>`, so two accounts on one browser never see
each other's course. On sign-in the cache and the cloud save are merged by taking the highest count per
unit, so an older device cannot erase newer progress.

Voice, speed, pronunciation and the other settings sync too. They are one object with a `settingsAt`
stamp, and the newer stamp wins, so a device that just changed a setting is not overridden by an older
save; a fresh device picks up the account's settings.

Saves are debounced, retried on the next change, and a refused or failed write only sets a "Not saved"
note in Settings; it never blocks a lesson. The home header shows the signed-in avatar and a save chip
(Saved / Saving / Not saved).

## Showing XP on the Rotur profile

While signed in, lern puts XP and streak on the person's Rotur profile as an activity card:

```js
rotur.socket.setPlaying("lern", { title: "Practicing on lern", status: `${xp} XP - ${streak} day streak`, url: "https://lern.sdisk.us" });
```

- This needs the status socket (`rotur.connectSocket()`), so the person shows as online and the card
  disappears when the tab closes or they sign out.
- The card is refreshed after every successful save and removed on sign-out.
- Settings has a "Show XP on Rotur" switch (on by default) that stops the socket and removes the card.
- App badges are not used: granting them needs the apps API with the app secret, which a static page
  must not have.

### The app secret

The app ID in `js/app.js` is public and safe to commit. The app secret (`rsec_...`) is not: it is for
the apps API from a server only. Never put it in this repo, in `index.html` or in the JS. If one is ever
exposed, rotate it in the app's Settings and credentials page on rotur.dev.

GitHub Pages must also be listed as a redirect URI for the app, or sign-in will fail:
`https://lern.sdisk.us/` (and `http://localhost:8000/` while developing).

## Deploying

The site is a static GitHub Pages project. `CNAME` sets the domain to `lern.sdisk.us`. At the DNS
provider add a record:

```
lern.sdisk.us.  CNAME  mc20000-01.github.io.
```

Then enable "Enforce HTTPS" in the repository Pages settings once the certificate is issued.
