# Testing – Aditi Learning Studio

All results below are **actual results** from runs on the deployed site
**https://aditi-learning-studio-murex.vercel.app/** on 9 December 2026 (macOS 27.2, Apple silicon).
Only fictional sample values were used (for example "Sample Learner", learner@example.com).

## Environment

| Item | Version / detail |
| --- | --- |
| Google Chrome | Chrome 158.0.8127.108, headless, driven with puppeteer-core 24.10 over CDP |
| Firefox | Firefox 159.0 (Playwright build) (Playwright 1.65.2's Firefox engine; Firefox Developer Edition was not installed on the test machine) |
| Unit and DOM tests | Node.js 24.12 test runner + jsdom 31 |
| Linters | html-validate 11.27 (recommended rules), stylelint 18.2 (standard config + BEM class pattern) |
| Minifier | esbuild 0.28.2 |

## Summary

| Test case (INPUT_FILES/TEST_CASES.txt) | Chrome 158 | Firefox 159 |
| --- | --- | --- |
| 1. Widths 375, 768, 1024, 1440: no overflow; 375 and 1440 match the designs | PASS | PASS (also run, see test 2) |
| 2. Firefox at 375 and 1440 (also 768 and 1024): layout and form | – | PASS |
| 3. Mobile menu: click, keyboard, Escape, aria-expanded | PASS | PASS |
| 4. Navigation and CTA links reach their sections | PASS | PASS |
| 5. Empty form: errors, focus on first invalid field, no success | PASS | PASS |
| 6. Invalid name and email; missing program; missing consent | PASS | PASS |
| 7. Valid sample values: local confirmation, no network submission | PASS | PASS |
| 8. Images, visible focus, no console errors, minified assets | PASS | PASS |
| 9. Deployed URL verified; valid form and mobile menu repeated on it | PASS | PASS |
| Safari / WebKit, Edge, real phones, screen readers | NOT TESTED | NOT TESTED |

Every browser check in this document ran against the live URL, so test 9 is covered by tests 3, 7 and 8 above.

## Design comparison (test 1)

Element positions measured in Chrome against the SVG references (x, y, width, height in CSS pixels):

| Element | Design 1440 | Build 1440 | Design 375 | Build 375 |
| --- | --- | --- | --- | --- |
| Header height | 78 | 78 | 78 | 78 |
| Content left edge | 120 | 120 | 20 | 20 |
| Hero section | y 78, h 450 | y 78, h 450 | y 78, h 540 | y 78, h 537 |
| Hero illustration | 760, 125, 560 × 350 | 760, 125, 560 × 350 | y 382, w 335 | y 380, w 335 |
| "Register your interest" button | y 408 | y 409 | y 319 | y 317 |
| Program cards | y 646, 380 × 178 | y 646, 380 × 178 | stacked, 335 wide | stacked, 335 wide |
| Form card | 710, 900, 610 wide | 710, 900, 610 wide | 20, +108 below section top | 20, +105 |
| Inputs / checkbox / submit | y 944 / 1200 / 1236 | y 942 / 1200 / 1237 | card +44 / +300 | card +46 / +303 |
| Hero headline size | 58px | 58px | 38px | 38px |

Intermediate widths use fluid type (headline `clamp()` from 38px to 58px), so 768 and 1024 reflow without clipping.

**Known differences from the references**
- Input borders use `#7D9592` instead of the drawn `#A7B9B6`, which is too light to reach 3:1 contrast against white.
- On mobile the registration section ends 40px below the form. The reference leaves about 120px of empty space there.
- Program cards use three columns from 768px rather than stacking, so the tablet layout has no orphaned card.

## Detailed results

### Test 1: Chrome widths, no horizontal overflow; compare 375 and 1440 to designs

| Browser | Viewport | Scenario | Actual result | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| Chrome 158.0.8127.108 | 375px | Layout, no horizontal overflow | scrollWidth 375/375, overflowing elements 0, hero 1 col, program cards in 3 row(s), menu button shown, h1 38.0025px, content starts x=20 | PASS | chrome-375.png |
| Chrome 158.0.8127.108 | 768px | Layout, no horizontal overflow | scrollWidth 768/768, overflowing elements 0, hero 1 col, program cards in 1 row(s), menu button hidden, h1 45.383px, content starts x=32 | PASS | chrome-768.png |
| Chrome 158.0.8127.108 | 1024px | Layout, no horizontal overflow | scrollWidth 1024/1024, overflowing elements 0, hero 2 col, program cards in 1 row(s), menu button hidden, h1 50.1907px, content starts x=48 | PASS | chrome-1024.png |
| Chrome 158.0.8127.108 | 1440px | Layout, no horizontal overflow | scrollWidth 1440/1440, overflowing elements 0, hero 2 col, program cards in 1 row(s), menu button hidden, h1 58px, content starts x=120 | PASS | chrome-1440.png |

### Test 2: Firefox layout and form

| Browser | Viewport | Scenario | Actual result | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| Firefox 159.0 (Playwright build) | 375px | Layout, no horizontal overflow | scrollWidth 375/375, overflowing elements 0, hero 1 col, program cards in 3 row(s), menu button shown, h1 38px, content starts x=20 | PASS | firefox-375.png |
| Firefox 159.0 (Playwright build) | 768px | Layout, no horizontal overflow | scrollWidth 768/768, overflowing elements 0, hero 1 col, program cards in 1 row(s), menu button hidden, h1 45.3833px, content starts x=32 | PASS | firefox-768.png |
| Firefox 159.0 (Playwright build) | 1024px | Layout, no horizontal overflow | scrollWidth 1024/1024, overflowing elements 0, hero 2 col, program cards in 1 row(s), menu button hidden, h1 50.1833px, content starts x=48 | PASS | firefox-1024.png |
| Firefox 159.0 (Playwright build) | 1440px | Layout, no horizontal overflow | scrollWidth 1440/1440, overflowing elements 0, hero 2 col, program cards in 1 row(s), menu button hidden, h1 58px, content starts x=120 | PASS | firefox-1440.png |

### Test 3: Mobile menu: click, keyboard (Tab, Enter, Space), Escape; aria-expanded

| Browser | Viewport | Scenario | Actual result | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| Chrome 158.0.8127.108 | 375px | Mobile menu: click, keyboard, Escape, aria-expanded | click -> aria-expanded true, nav shown true; click again -> false, shown false; Tab order A:Skip to main content > A:Aditi Learning Studio > BUTTON:Menu; Enter -> true; Tab -> A:Programs (focus outline solid 3px); Escape -> false, focus BUTTON:Menu; Space -> true; Tab Tab -> A:Register, Enter -> #register, aria-expanded false | PASS | chrome-375-menu-open.png |
| Firefox 159.0 (Playwright build) | 375px | Mobile menu: click, keyboard, Escape, aria-expanded | click -> aria-expanded true, nav shown true; click again -> false, shown false; Tab order A:Skip to main content > A:Aditi Learning Studio > BUTTON:Menu; Enter -> true; Tab -> A:Programs (focus outline solid 3px); Escape -> false, focus BUTTON:Menu; Space -> true; Tab Tab -> A:Register, Enter -> #register, aria-expanded false | PASS | firefox-375-menu-open.png |

### Test 4: Navigation and CTA links reach their sections

| Browser | Viewport | Scenario | Actual result | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| Chrome 158.0.8127.108 | 1440px | Navigation and CTA links reach their sections | Programs -> #programs (section top 86px, visible); Register -> #register (section top 319px, visible); Explore programs -> #programs (section top 86px, visible); Register your interest -> #register (section top 319px, visible); Logo (home) -> #home (section top 78px, visible) | PASS | – |
| Firefox 159.0 (Playwright build) | 1440px | Navigation and CTA links reach their sections | Programs -> #programs (section top 86px, visible); Register -> #register (section top 320px, visible); Explore programs -> #programs (section top 86px, visible); Register your interest -> #register (section top 320px, visible); Logo (home) -> #home (section top 78px, visible) | PASS | – |

### Test 5: Empty submit: errors visible, first invalid field focused, no success

| Browser | Viewport | Scenario | Actual result | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| Chrome 158.0.8127.108 | 1440px | Empty submit | 4 fields invalid, each with an aria-describedby message (Enter your full name. \| Enter your email address. \| Select a program. \| Tick the box to confirm you understand this is a local preview.); focus #full-name; no confirmation | PASS | chrome-1440-empty-errors.png |
| Firefox 159.0 (Playwright build) | 1440px | Empty submit | 4 fields invalid, each with an aria-describedby message (Enter your full name. \| Enter your email address. \| Select a program. \| Tick the box to confirm you understand this is a local preview.); focus #full-name; no confirmation | PASS | firefox-1440-empty-errors.png |

### Test 6: Name "A" + invalid email rejected; missing program and missing consent rejected separately

| Browser | Viewport | Scenario | Actual result | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| Chrome 158.0.8127.108 | 1440px | Name "A", invalid email, valid program, consent | rejected: #full-name "Full name must be between 2 and 80 characters."; #email "Enter a valid email address, for example you@example.com."; focus #full-name; no confirmation | PASS | chrome-1440-invalid-name-email.png |
| Chrome 158.0.8127.108 | 1440px | Missing program only | rejected: #program "Select a program."; focus #program; no confirmation | PASS | – |
| Chrome 158.0.8127.108 | 1440px | Missing consent only | rejected: #consent "Tick the box to confirm you understand this is a local preview."; focus #consent; no confirmation | PASS | chrome-1440-missing-consent.png |
| Firefox 159.0 (Playwright build) | 1440px | Name "A", invalid email, valid program, consent | rejected: #full-name "Full name must be between 2 and 80 characters."; #email "Enter a valid email address, for example you@example.com."; focus #full-name; no confirmation | PASS | firefox-1440-invalid-name-email.png |
| Firefox 159.0 (Playwright build) | 1440px | Missing program only | rejected: #program "Select a program."; focus #program; no confirmation | PASS | – |
| Firefox 159.0 (Playwright build) | 1440px | Missing consent only | rejected: #consent "Tick the box to confirm you understand this is a local preview."; focus #consent; no confirmation | PASS | firefox-1440-missing-consent.png |

### Test 7: Sample Learner / learner@example.com / Spreadsheet essentials: local confirmation, no network

| Browser | Viewport | Scenario | Actual result | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| Chrome 158.0.8127.108 | 1440px | Valid sample: Sample Learner / learner@example.com / Spreadsheet essentials | role=status text "Thank you! Your interest has been registered for Spreadsheet essentials."; 0 requests during form use, 0 sending data | PASS | chrome-1440-success.png |
| Chrome 158.0.8127.108 | 375px | Valid sample on mobile | "Thank you! Your interest has been registered for Spreadsheet essentials."; 0 requests sending data | PASS | chrome-375-success.png |
| Firefox 159.0 (Playwright build) | 1440px | Valid sample: Sample Learner / learner@example.com / Spreadsheet essentials | role=status text "Thank you! Your interest has been registered for Spreadsheet essentials."; 0 requests during form use, 0 sending data | PASS | firefox-1440-success.png |
| Firefox 159.0 (Playwright build) | 375px | Valid sample on mobile | "Thank you! Your interest has been registered for Spreadsheet essentials."; 0 requests sending data | PASS | firefox-375-success.png |

### Test 8: Images, visible focus, no console errors, minified assets load

| Browser | Viewport | Scenario | Actual result | Result | Evidence |
| --- | --- | --- | --- | --- | --- |
| Chrome 158.0.8127.108 | 1440px | Images, visible focus, minified assets | assets/logo.svg loaded=true alt=""; assets/learning.webp loaded=true alt="Learning dashboard with progress chart and completion checkmark"; focus brand: outline solid 3px; loaded /styles.min.css, /app.min.js | PASS | chrome-1440-focus-visible.png |
| Chrome 158.0.8127.108 | all runs | Console errors and failed requests | 0 console errors/warnings, 0 failed requests | PASS | – |
| Firefox 159.0 (Playwright build) | 1440px | Images, visible focus, minified assets | assets/logo.svg loaded=true alt=""; assets/learning.webp loaded=true alt="Learning dashboard with progress chart and completion checkmark"; focus brand: outline solid 3px; loaded /styles.min.css, /app.min.js | PASS | firefox-1440-focus-visible.png |
| Firefox 159.0 (Playwright build) | all runs | Console errors and failed requests | 0 console errors/warnings, 0 failed requests | PASS | – |

## Accessibility checks

- **Landmarks:** `header`, `nav aria-label="Main"`, `main`, three `section`s each labelled by their heading, and `footer`. There is one `h1`.
- **Keyboard:**
  - The Tab order is: skip link, logo link, Menu button, nav links.
  - Enter and Space toggle the menu, and Escape closes it and returns focus to the button.
  - A visible 3px solid focus outline appeared on every element focused during the runs.
- **Form:**
  - Every control has a `<label>`.
  - Errors are linked with `aria-describedby`, and invalid fields get `aria-invalid="true"`.
  - Focus moves to the first invalid field.
  - The confirmation is in a `role="status"` element and is set with `textContent`.
- **Images:** the illustration has descriptive alt text. The logo has `alt=""` because the brand name is shown next to it.
- **Contrast:** ink `#172D38` and muted `#53666C` on white and cream, white on accent `#176B60`, and error `#B3261E` on white all meet WCAG AA.
- **Motion:** `prefers-reduced-motion` turns off smooth scrolling.

## Automated checks (`npm run check`)

| Check | Result |
| --- | --- |
| `npm run build`: esbuild minifies CSS (8.7 kB, 2.6 kB gzip) and JS (2.8 kB, 1.2 kB gzip) | PASS |
| `npm run lint:html`: html-validate, recommended rules | PASS, 0 problems |
| `npm run lint:css`: stylelint standard + BEM class pattern | PASS, 0 problems |
| `npm test`: 29 jsdom tests, behaviour run against **both** `app.js` and `app.min.js` | PASS, 29/29 |

## Deployment checks

| Check | Result |
| --- | --- |
| `/`, `/styles.min.css`, `/app.min.js`, `/assets/learning.webp`, `/assets/logo.svg` | 200 |
| Deployed `index.html` identical to the repository file | PASS |
| Deployed page loads `styles.min.css` and `app.min.js` (not the readable files) | PASS |
| Dev files (`package.json`, `tests/`) not served | 404, as intended |
| Response headers: Content-Security-Policy (`connect-src 'none'; form-action 'none'`), nosniff, no-referrer | Present |

## Not tested

- **Safari/WebKit and Microsoft Edge:** no automation-ready build was available on the test machine.
- **Physical phones:** mobile was tested with 375px viewport emulation.
- **Screen readers:** VoiceOver and NVDA were not tested. The ARIA wiring above was checked programmatically.

## Evidence files

The screenshots are in the Drive submission folder under `Evidence/`, named `<browser>-<width>[-state].png`. The raw per-browser results are in `chrome-results.json` and `firefox-results.json`.
