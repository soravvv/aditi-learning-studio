/*
 * Aditi Learning Studio – page behaviour
 * --------------------------------------
 * 1. Mobile navigation: toggle, aria-expanded, close on link / Escape / desktop resize.
 * 2. Registration form: local validation and an on-page confirmation only.
 *    Nothing is sent, stored or logged: no fetch, no storage APIs, no form action.
 */
(function () {
  "use strict";

  // Let CSS know scripting is available, so the menu can collapse progressively.
  document.documentElement.classList.remove("no-js");
  document.documentElement.classList.add("js");

  /* ------------------------------------------------------------------
     Shared validation rules (kept pure so they are easy to test)
     ------------------------------------------------------------------ */

  var NAME_MIN = 2;
  var NAME_MAX = 80;
  var PROGRAMS = ["Digital foundations", "Career communication", "Spreadsheet essentials"];
  // Basic syntax check on top of type="email": one "@", no spaces, a dotted domain.
  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var MESSAGES = {
    nameRequired: "Enter your full name.",
    nameLength: "Full name must be between " + NAME_MIN + " and " + NAME_MAX + " characters.",
    emailRequired: "Enter your email address.",
    emailInvalid: "Enter a valid email address, for example you@example.com.",
    program: "Select a program.",
    consent: "Tick the box to confirm you understand this is a local preview."
  };

  /**
   * Returns the error message for a field value, or "" when it is valid.
   * @param {string} name - field name attribute
   * @param {string|boolean} value - trimmed string, or checked state for the checkbox
   * @param {boolean} [typeMismatch] - the browser's own type="email" verdict
   */
  function validateField(name, value, typeMismatch) {
    switch (name) {
      case "fullName":
        if (value.length === 0) return MESSAGES.nameRequired;
        if (value.length < NAME_MIN || value.length > NAME_MAX) return MESSAGES.nameLength;
        return "";
      case "email":
        if (value.length === 0) return MESSAGES.emailRequired;
        if (typeMismatch || !EMAIL_PATTERN.test(value)) return MESSAGES.emailInvalid;
        return "";
      case "program":
        return PROGRAMS.indexOf(value) === -1 ? MESSAGES.program : "";
      case "consent":
        return value === true ? "" : MESSAGES.consent;
      default:
        return "";
    }
  }

  /* ------------------------------------------------------------------
     1. Mobile navigation
     ------------------------------------------------------------------ */

  function initNavigation() {
    var toggle = document.querySelector(".menu-toggle");
    var nav = document.getElementById("site-nav");
    if (!toggle || !nav) return;

    var desktopQuery = window.matchMedia("(min-width: 48em)");
    toggle.hidden = false;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("site-nav--open", open);
    }

    function isOpen() {
      return toggle.getAttribute("aria-expanded") === "true";
    }

    // A native <button> already handles Enter and Space.
    toggle.addEventListener("click", function () {
      setOpen(!isOpen());
    });

    // Choosing a destination closes the menu.
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });

    // Escape closes the menu and returns focus to the toggle.
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && isOpen()) {
        setOpen(false);
        toggle.focus();
      }
    });

    // Reset the state when the layout switches to the inline desktop nav.
    desktopQuery.addEventListener("change", function (event) {
      if (event.matches) setOpen(false);
    });
  }

  /* ------------------------------------------------------------------
     2. Registration form
     ------------------------------------------------------------------ */

  function initRegistrationForm() {
    var form = document.getElementById("register-form");
    if (!form) return;

    var status = document.getElementById("register-status");
    var fields = ["fullName", "email", "program", "consent"].map(function (name) {
      var control = form.elements.namedItem(name);
      return { name: name, control: control, error: document.getElementById(control.id + "-error") };
    });

    function readValue(field) {
      return field.control.type === "checkbox" ? field.control.checked : field.control.value.trim();
    }

    function showError(field, message) {
      if (message) {
        field.error.textContent = message;
        field.error.hidden = false;
        field.control.setAttribute("aria-invalid", "true");
        field.control.setAttribute("aria-describedby", field.error.id);
      } else {
        field.error.textContent = "";
        field.error.hidden = true;
        field.control.removeAttribute("aria-invalid");
        field.control.removeAttribute("aria-describedby");
      }
    }

    function check(field) {
      var typeMismatch = field.control.validity ? field.control.validity.typeMismatch : false;
      var message = validateField(field.name, readValue(field), typeMismatch);
      showError(field, message);
      return message;
    }

    form.addEventListener("submit", function (event) {
      // Always stay on the page: this preview never submits anywhere.
      event.preventDefault();
      status.textContent = "";

      var firstInvalid = null;
      fields.forEach(function (field) {
        if (check(field) && !firstInvalid) firstInvalid = field;
      });

      if (firstInvalid) {
        firstInvalid.control.focus();
        return;
      }

      // Trim the text fields so the form shows exactly what was accepted.
      fields.forEach(function (field) {
        if (field.control.type !== "checkbox") field.control.value = readValue(field);
      });

      // textContent keeps user-derived text inert (never parsed as HTML).
      var program = readValue(fields[2]);
      status.textContent = "Thank you! Your interest has been registered for " + program + ".";
    });

    // Once a field has shown an error, re-check it as the user corrects it.
    // Any edit also clears an earlier confirmation.
    fields.forEach(function (field) {
      var eventName = field.control.tagName === "INPUT" && field.control.type !== "checkbox" ? "input" : "change";
      field.control.addEventListener(eventName, function () {
        status.textContent = "";
        if (field.control.getAttribute("aria-invalid") === "true") check(field);
      });
    });
  }

  initNavigation();
  initRegistrationForm();
})();
