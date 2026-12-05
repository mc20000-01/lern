# lern

Short, phone-sized language and code lessons: Japanese, JavaScript, Python, Spanish and German.

## Layout

```
index.html        page shell, links the stylesheet and scripts
assets/app.css    app styles on top of the sand design system
js/data.js        all course content (langs -> units -> words)
js/app.js         lesson engine, progress, settings, speech
CNAME             custom domain for GitHub Pages
```

Course content lives only in `js/data.js`. A unit is built with either:

- `mk(id, title, desc, [[text, pronunciation, english], ...])` for spoken languages
- `mkc(id, title, desc, [[code, meaning], ...])` for code courses

Units unlock in order, so new units should be appended or inserted where they belong in the path.

## Deploying

The site is a static GitHub Pages project. `CNAME` sets the domain to `lern.sdisk.us`. At the DNS
provider add a record:

```
lern.sdisk.us.  CNAME  mc20000-01.github.io.
```

Then enable "Enforce HTTPS" in the repository Pages settings once the certificate is issued.
