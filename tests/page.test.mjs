// Behaviour tests for index.html + app.js (and the shipped app.min.js) in jsdom.
// Run with: npm test
import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');
const scripts = {
  'app.js': readFileSync(new URL('app.js', root), 'utf8'),
  'app.min.js': readFileSync(new URL('app.min.js', root), 'utf8'),
};

function load(scriptName) {
  const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'https://example.test/' });
  const { window } = dom;
  const network = [];
  // jsdom has no matchMedia; the page only listens for changes.
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  // Record any attempt to send data so the tests can assert there is none.
  window.fetch = (...args) => { network.push(['fetch', ...args]); return Promise.resolve(); };
  window.XMLHttpRequest = function XMLHttpRequest() { network.push(['xhr']); };
  window.navigator.sendBeacon = (...args) => { network.push(['beacon', ...args]); return true; };
  window.eval(scripts[scriptName]);
  const { document } = window;
  const $ = (selector) => document.querySelector(selector);
  return { window, document, $, network };
}

function keydown(window, target, key) {
  target.dispatchEvent(new window.KeyboardEvent('keydown', { key, bubbles: true }));
}

function fill(page, { name = 'Sample Learner', email = 'learner@example.com', program = 'Spreadsheet essentials', consent = true } = {}) {
  const { $, window } = page;
  const set = (el, value, type) => {
    if (el.type === 'checkbox') el.checked = value; else el.value = value;
    el.dispatchEvent(new window.Event(type, { bubbles: true }));
  };
  set($('#full-name'), name, 'input');
  set($('#email'), email, 'input');
  set($('#program'), program, 'change');
  set($('#consent'), consent, 'change');
}

function submit(page) {
  page.$('#register-form').dispatchEvent(new page.window.Event('submit', { bubbles: true, cancelable: true }));
}

const describedText = (page, el) => {
  const id = el.getAttribute('aria-describedby');
  return id ? page.document.getElementById(id).textContent : '';
};

describe('page structure', () => {
  const page = load('app.js');

  it('uses semantic landmarks and a single h1', () => {
    for (const tag of ['header', 'nav', 'main', 'footer']) assert.ok(page.$(tag), `${tag} missing`);
    assert.equal(page.document.querySelectorAll('main > section').length, 3);
    assert.equal(page.document.querySelectorAll('h1').length, 1);
    assert.equal(page.$('h1').textContent.replace(/\s+/g, ' ').trim(), 'Build skills. Open new doors.');
  });

  it('points every in-page link at an existing id (test 4)', () => {
    const hrefs = [...page.document.querySelectorAll('a[href^="#"]')].map((a) => a.getAttribute('href'));
    assert.ok(hrefs.includes('#programs') && hrefs.includes('#register') && hrefs.includes('#home'));
    for (const href of hrefs) assert.ok(page.document.getElementById(href.slice(1)), `${href} has no target`);
  });

  it('gives the illustration descriptive alt text and the redundant logo an empty alt', () => {
    assert.equal(page.$('.hero__media').getAttribute('alt'), 'Learning dashboard with progress chart and completion checkmark');
    assert.equal(page.$('.brand__logo').getAttribute('alt'), '');
    assert.equal(page.$('.brand').textContent.replace(/\s+/g, ' ').trim(), 'Aditi Learning Studio');
  });

  it('labels every form control', () => {
    for (const id of ['full-name', 'email', 'program', 'consent']) {
      assert.ok(page.$(`label[for="${id}"]`), `no label for #${id}`);
    }
    assert.equal(page.$('#email').type, 'email');
    assert.equal(page.$('#register-form').getAttribute('action'), null, 'form must not have an action');
  });

  it('loads only the minified CSS and JS', () => {
    assert.equal(page.$('link[rel="stylesheet"]').getAttribute('href'), 'styles.min.css');
    assert.equal(page.$('script[src]').getAttribute('src'), 'app.min.js');
  });
});

for (const scriptName of Object.keys(scripts)) {
  describe(`behaviour with ${scriptName}`, () => {
    let page;
    beforeEach(() => { page = load(scriptName); });

    it('marks the document as scripted and reveals the menu button', () => {
      assert.ok(page.document.documentElement.classList.contains('js'));
      assert.equal(page.$('.menu-toggle').hidden, false);
    });

    it('toggles the menu and aria-expanded on click (test 3)', () => {
      const toggle = page.$('.menu-toggle');
      const nav = page.$('#site-nav');
      assert.equal(toggle.getAttribute('aria-controls'), 'site-nav');
      toggle.click();
      assert.equal(toggle.getAttribute('aria-expanded'), 'true');
      assert.ok(nav.classList.contains('site-nav--open'));
      toggle.click();
      assert.equal(toggle.getAttribute('aria-expanded'), 'false');
      assert.ok(!nav.classList.contains('site-nav--open'));
    });

    it('closes the menu when a link is chosen', () => {
      page.$('.menu-toggle').click();
      page.$('.site-nav__link[href="#register"]').click();
      assert.equal(page.$('.menu-toggle').getAttribute('aria-expanded'), 'false');
    });

    it('closes on Escape and returns focus to the toggle', () => {
      const toggle = page.$('.menu-toggle');
      toggle.click();
      page.$('.site-nav__link').focus();
      keydown(page.window, page.document.activeElement, 'Escape');
      assert.equal(toggle.getAttribute('aria-expanded'), 'false');
      assert.equal(page.document.activeElement, toggle);
    });

    it('shows every error and focuses the first field on an empty submit (test 5)', () => {
      submit(page);
      const ids = ['full-name', 'email', 'program', 'consent'];
      for (const id of ids) {
        const el = page.$(`#${id}`);
        assert.equal(el.getAttribute('aria-invalid'), 'true', `${id} not invalid`);
        assert.ok(describedText(page, el).length > 0, `${id} has no described error`);
        assert.equal(page.$(`#${id}-error`).hidden, false);
      }
      assert.equal(page.document.activeElement, page.$('#full-name'));
      assert.equal(page.$('#register-status').textContent, '');
    });

    it('rejects name "A" with an invalid email (test 6)', () => {
      fill(page, { name: 'A', email: 'learner@invalid' });
      submit(page);
      assert.match(describedText(page, page.$('#full-name')), /between 2 and 80/);
      assert.match(describedText(page, page.$('#email')), /valid email/);
      assert.equal(page.$('#program').getAttribute('aria-invalid'), null);
      assert.equal(page.document.activeElement, page.$('#full-name'));
      assert.equal(page.$('#register-status').textContent, '');
    });

    it('rejects a missing program on its own', () => {
      fill(page, { program: '' });
      submit(page);
      assert.deepEqual(
        [...page.document.querySelectorAll('[aria-invalid="true"]')].map((el) => el.id),
        ['program'],
      );
      assert.equal(page.document.activeElement, page.$('#program'));
      assert.equal(page.$('#register-status').textContent, '');
    });

    it('rejects missing consent on its own', () => {
      fill(page, { consent: false });
      submit(page);
      assert.deepEqual(
        [...page.document.querySelectorAll('[aria-invalid="true"]')].map((el) => el.id),
        ['consent'],
      );
      assert.equal(page.document.activeElement, page.$('#consent'));
    });

    it('enforces the trimmed 2–80 character name rule', () => {
      fill(page, { name: '  A  ' });
      submit(page);
      assert.equal(page.$('#full-name').getAttribute('aria-invalid'), 'true');
      fill(page, { name: 'x'.repeat(80) });
      submit(page);
      assert.equal(page.$('#full-name').getAttribute('aria-invalid'), null);
      page.$('#full-name').removeAttribute('maxlength');
      fill(page, { name: 'x'.repeat(81) });
      submit(page);
      assert.equal(page.$('#full-name').getAttribute('aria-invalid'), 'true');
    });

    it('shows the local confirmation for valid sample values without network use (test 7)', () => {
      fill(page, { name: '  Sample Learner  ' });
      submit(page);
      const status = page.$('#register-status');
      assert.equal(status.getAttribute('role'), 'status');
      assert.equal(status.textContent, 'Thank you! Your interest has been registered for Spreadsheet essentials.');
      assert.equal(page.document.querySelectorAll('[aria-invalid="true"]').length, 0);
      assert.equal(page.$('#full-name').value, 'Sample Learner');
      assert.deepEqual(page.network, []);
    });

    it('never renders user text as HTML in the confirmation', () => {
      const select = page.$('#program');
      const option = page.document.createElement('option');
      option.value = '<img src=x onerror=alert(1)>';
      select.append(option);
      fill(page, { program: option.value });
      submit(page);
      // Not an allowed program, so it is rejected and nothing is injected.
      assert.equal(page.$('#register-status').children.length, 0);
      assert.equal(page.$('#program').getAttribute('aria-invalid'), 'true');
    });

    it('clears an error once the field is corrected and hides an old confirmation on edit', () => {
      submit(page);
      const name = page.$('#full-name');
      name.value = 'Sample Learner';
      name.dispatchEvent(new page.window.Event('input', { bubbles: true }));
      assert.equal(name.getAttribute('aria-invalid'), null);
      assert.equal(page.$('#full-name-error').hidden, true);

      fill(page);
      submit(page);
      assert.notEqual(page.$('#register-status').textContent, '');
      page.$('#email').dispatchEvent(new page.window.Event('input', { bubbles: true }));
      assert.equal(page.$('#register-status').textContent, '');
    });
  });
}
