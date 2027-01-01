/* Pestfighters Melbourne - small shared script.
   Quote forms send through FormSubmit (formsubmit.co), which emails each enquiry to TO.
   Email addresses are stored encoded (reversed, then base64) so scrapers can't read them;
   em() decodes them in the browser. The quote_form_submit event (used for the Google Ads
   conversion) is pushed only after FormSubmit confirms it received the enquiry. */
function em(s) { return atob(s).split('').reverse().join(''); }
(function () {
  'use strict';

  var EMAIL = em('dWEubW9jLnNyZXRoZ2lmdHNlcEBvZm5p');
  var PHONE = '0489 202 200';
  var TO = em('bW9jLm9vaGF5QG5haGt6b29tZWs=');
  var SUBJECT = 'New quote request from Pestfighters';

  document.querySelectorAll('[data-em]').forEach(function (a) { a.setAttribute('href', 'mailto:' + em(a.getAttribute('data-em'))); });
  document.querySelectorAll('[data-emt]').forEach(function (s) { s.textContent = em(s.getAttribute('data-emt')); });

  document.querySelectorAll('form[data-quote]').forEach(function (form) {
    var sending = false;
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (sending) { return; }
      var status = form.querySelector('.form-status');
      var button = form.querySelector('button[type="submit"]');
      if (!form.checkValidity()) { form.reportValidity(); return; }

      var data = new FormData(form);
      if (data.get('_honey')) { return; } // hidden spam trap was filled in
      var fields = {};
      data.forEach(function (value, key) {
        if (key === '_honey' || !value) { return; }
        fields[key] = value;
      });
      fields._subject = SUBJECT;
      fields._template = 'table';
      fields._captcha = 'false';
      fields.page = window.location.pathname;
      if (fields.email) { fields._replyto = fields.email; }

      sending = true;
      if (button) { button.disabled = true; }
      status.textContent = 'Sending your enquiry...';
      fetch('https://formsubmit.co/ajax/' + TO, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(fields)
      }).then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (json) {
          if (!response.ok || String(json.success) !== 'true') { throw new Error('send failed'); }
        });
      }).then(function () {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: 'quote_form_submit', page_path: window.location.pathname });
        form.reset();
        status.textContent = 'Thanks, your enquiry has been sent. We will reply with your written quote, usually within business hours.';
      }).catch(function () {
        status.textContent = 'We could not send your enquiry. Please call ' + PHONE + ' or email ' + EMAIL + '.';
      }).then(function () {
        sending = false;
        if (button) { button.disabled = false; }
      });
    });
  });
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
