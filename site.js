/* Pestfighters Melbourne - small shared script.
   Quote forms post to FormSubmit (formsubmit.co), which emails each enquiry to TO.
   Email addresses are stored encoded (reversed, then base64) so scrapers can't read them;
   em() decodes them in the browser. The quote_form_submit event (used for the Google Ads
   conversion) is pushed only after FormSubmit confirms it received the enquiry. */
/* Quote forms post to FormSubmit's standard endpoint (formsubmit.co/<address>), which
   emails the enquiry and returns the visitor to this page with ?sent=1. The Google Ads
   conversion (quote_form_submit) is pushed only on that return, and only when this browser
   sent the form just before, so a plain visit to ?sent=1 counts nothing. */
function quoteForms(forms, opts) {
  var KEY = 'quoteSent';
  function statusOf(form) { return form.querySelector('.form-status, .fstatus, #formStatus'); }
  forms.forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var hp = form.querySelector('[name="_honey"]');
      if (hp && hp.value) { return; }
      function hidden(n, v) {
        var i = form.querySelector('input[type="hidden"][name="' + n + '"]');
        if (!i) { i = document.createElement('input'); i.type = 'hidden'; i.name = n; form.appendChild(i); }
        i.value = v;
      }
      hidden('_subject', opts.subject);
      hidden('_template', 'table');
      hidden('_captcha', 'false');
      var spot = form.id || (form.closest('[id]') || {}).id;
      hidden('_next', location.origin + location.pathname + '?sent=1' + (spot ? '#' + spot : ''));
      hidden('page', location.pathname);
      var mail = form.querySelector('[name="email"]');
      if (mail && mail.value) { hidden('_replyto', mail.value); }
      var st = statusOf(form);
      if (st) { st.textContent = 'Sending your enquiry...'; }
      var b = form.querySelector('button[type="submit"]');
      if (b) { b.disabled = true; }
      try { sessionStorage.setItem(KEY, '1'); } catch (x) {}
      form.setAttribute('method', 'POST');
      form.setAttribute('action', 'https://formsubmit.co/' + opts.to);
      HTMLFormElement.prototype.submit.call(form);
    });
  });
  if (/[?&]sent=1(&|$)/.test(location.search)) {
    var ok = false;
    try { ok = sessionStorage.getItem(KEY) === '1'; sessionStorage.removeItem(KEY); } catch (x) {}
    if (ok) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'quote_form_submit', page_path: location.pathname });
      forms.forEach(function (form) {
        var st = statusOf(form);
        if (st) { st.textContent = 'Thanks, your enquiry has been sent. We will reply with your written quote, usually within business hours.'; }
      });
    }
    try { history.replaceState(null, '', location.pathname + location.hash); } catch (x) {}
  }
}
function em(s) { return atob(s).split('').reverse().join(''); }
(function () {
  'use strict';

  var EMAIL = em('dWEubW9jLnNyZXRoZ2lmdHNlcEBvZm5p');
  var PHONE = '0489 202 200';
  var TO = em('bW9jLm9vaGF5QG5haGt6b29tZWs=');
  var SUBJECT = 'New quote request from Pestfighters';

  document.querySelectorAll('[data-em]').forEach(function (a) { a.setAttribute('href', 'mailto:' + em(a.getAttribute('data-em'))); });
  document.querySelectorAll('[data-emt]').forEach(function (s) { s.textContent = em(s.getAttribute('data-emt')); });

  quoteForms(document.querySelectorAll('form[data-quote]'), { to: TO, subject: SUBJECT });
})();




document.addEventListener('DOMContentLoaded', function () {
  var btn = document.querySelector('.menu-toggle');
  var nav = document.getElementById('main-nav');
  if (!btn || !nav) return;
  btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
});

/* Stats banner: count from zero to the stated figure when the banner scrolls into view. */
(function () {
  'use strict';
  var band = document.querySelector('.stats-band');
  if (!band) return;
  var nums = band.querySelectorAll('.stat-num');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return; // the final figures stay in the HTML

  function format(value, comma) {
    return comma ? value.toLocaleString('en-AU') : String(value);
  }
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var comma = el.hasAttribute('data-comma');
    var start = null, duration = 2000;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = format(Math.round(target * eased), comma) + suffix;
      if (p < 1) { requestAnimationFrame(step); }
    }
    requestAnimationFrame(step);
  }

  nums.forEach(function (el) {
    el.textContent = '0' + (el.getAttribute('data-suffix') || '');
  });

  if (!('IntersectionObserver' in window)) {
    nums.forEach(countUp);
    return;
  }
  var observer = new IntersectionObserver(function (entries) {
    if (entries.some(function (e) { return e.isIntersecting; })) {
      observer.disconnect();
      nums.forEach(countUp);
    }
  }, { threshold: 0.4 });
  observer.observe(band);
})();
