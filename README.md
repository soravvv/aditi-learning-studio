# Aditi Learning Studio – responsive registration landing page

A static, single-page site built from the supplied 1440px desktop and 375px mobile designs. It uses semantic HTML5, mobile-first CSS with BEM class names, and plain JavaScript with no frameworks or runtime dependencies.

- **Live site:** https://aditi-learning-studio-murex.vercel.app/
- **Repository:** https://github.com/soravvv/aditi-learning-studio
- **Test results:** [TESTING.md](TESTING.md)

The registration form is a **local preview**. It checks what is typed and shows a confirmation on the page, and that's all:

- **Nothing is sent:** no network request, storage or form action.
- **Enforced by the server too:** the deployed page's Content-Security-Policy blocks any connection or form submission.

## Files

```
index.html          page markup; links the minified styles.min.css and app.min.js
styles.css          readable, commented source CSS (BEM, mobile-first)
styles.min.css      minified build of styles.css (shipped)
app.js              readable, commented source JavaScript
app.min.js          minified build of app.js (shipped)
assets/
  logo.svg          supplied logo (decorative: alt="")
  learning.webp     supplied hero illustration (560 × 350, 5 kB)
  learning.svg      supplied SVG master of the illustration (kept for reference)
tests/
  page.test.mjs     jsdom behaviour tests (run against app.js and app.min.js)
vercel.json         static hosting headers (CSP, nosniff, caching for assets)
.vercelignore       keeps dev tooling out of the deployment
TESTING.md          browser, accessibility, link, console and deployment results
```

## Run locally

No build is needed to view the page. From the project folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly also works.

### Development tooling (optional)

You need Node.js 20 or newer.

```bash
npm install
npm run check
```

`npm run check` runs these scripts in order:

| Script | What it does |
| --- | --- |
| `npm run build` | Builds `styles.min.css` and `app.min.js` with esbuild. Modern range media queries are turned into `min-width` for older browsers. |
| `npm run lint:html` | Checks `index.html` with html-validate |
| `npm run lint:css` | Runs stylelint with the standard rules plus a BEM class-name pattern |
| `npm test` | Runs 29 jsdom tests against both the readable and the minified script |

**After editing `styles.css` or `app.js`:** run `npm run build` and commit the regenerated `.min` files.

## Deploy

Vercel or Netlify can host the folder as plain static files: no build command, with the output in the project root.

- **Vercel:** `vercel.json` adds security headers, and `.vercelignore` leaves out `package.json`. Vercel therefore runs no build and serves the committed minified files.

## Structure and naming

| Block | Elements and modifiers |
| --- | --- |
| `site-header` | `__inner` |
| `brand` | `__logo`, `__text`, `__name`, `__tagline` |
| `menu-toggle` | `__bar` (state comes from `aria-expanded`) |
| `site-nav` | `__list`, `__item`, `__item--cta`, `__link`, `__cta`, `--open` |
| `hero` | `__inner`, `__content`, `__eyebrow`, `__title`, `__title-line`, `__lead`, `__cta`, `__media` |
| `section-header` | `__title`, `__lead` |
| `programs` / `program-card` | `__list` / `__body`, `__number`, `__title`, `__text` |
| `register` / `register-form` | `__inner`, `__intro`, `__support` / `__field`, `__field--consent`, `__label`, `__control`, `__control--select`, `__consent`, `__checkbox`, `__consent-label`, `__error`, `__submit`, `__note`, `__status` |
| `button` | `--primary`, `--block` |
| `site-footer` | `__name`, `__meta` |

### Breakpoints

| Width | Layout |
| --- | --- |
| < 768px | Hamburger menu, stacked hero and cards, 20px gutters, 38px headline |
| ≥ 768px (48em) | Inline navigation and CTA, three program cards, 32px gutters |
| ≥ 960px (60em) | Two-column hero (illustration on the right) and two-column registration |
| ≥ 1296px | Centred 1200px column, matching the 1440 design at x = 120 |

The headline and section titles scale smoothly between sizes with `clamp()`.

## Behaviour (app.js)

### Navigation

- **Menu button:** it is a native `<button>`, so click, Enter and Space all toggle it. It updates `aria-expanded` and points at the nav through `aria-controls`.
- **Closing:** choosing a link closes the menu. **Escape** closes it and returns focus to the button. Widening the window to the desktop layout resets it.
- **No JavaScript:** the `no-js` → `js` class switch keeps the links visible and the button hidden when scripts don't run.

### Registration form

| Field | Rule | Message |
| --- | --- | --- |
| Full name | Trimmed, 2–80 characters | "Enter your full name." / "Full name must be between 2 and 80 characters." |
| Email address | `type="email"` plus a basic `name@domain.tld` check | "Enter your email address." / "Enter a valid email address, for example you@example.com." |
| Program | One of the three program names | "Select a program." |
| Consent | Must be ticked | "Tick the box to confirm you understand this is a local preview." |

- **Errors:** each message appears under its field and is linked with `aria-describedby`, and the field gets `aria-invalid="true"`. Focus moves to the first invalid field, nothing is submitted and everything typed is kept.
- **Valid submit:** a `role="status"` message reads "Thank you! Your interest has been registered for [program]." It is written with `textContent`, so user text is never parsed as HTML. It doesn't claim an actual enrolment.
- **While editing:** a corrected field clears its error immediately, and any edit hides an earlier confirmation.

## Browser support

- **Tested:** Chrome 158 and Firefox 159 at 375, 768, 1024 and 1440px. See [TESTING.md](TESTING.md).
- **Built for older versions:** CSS and JS are compiled for Chrome, Edge and Firefox 90+ and Safari 14+. Media queries use `min-width`, the JS is ES2019, and CSS uses grid, `clamp()` and custom properties.
- **Not tested:** Safari/WebKit, Edge and screen readers.

## Notes

- **Contrast fix:** input borders are `#7D9592` rather than the drawn `#A7B9B6` so they reach 3:1 contrast.
- **Supplied artwork:** used unchanged. The illustration's top corners are clipped with a radius that scales with the image, because the supplied WebP has dark pixels in its rounded corners.
- **No credentials or real personal data** are in the repository.
