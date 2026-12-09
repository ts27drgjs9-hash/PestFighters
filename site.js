/* Pestfighters Melbourne - small shared script.
   Enquiry forms send to the endpoint in data-endpoint if one is set (for example a Formspree URL).
   If no endpoint is set, the form opens the visitor's email app with the enquiry filled in,
   addressed to info@pestfighters.com.au. The page never says a message was sent
   unless the endpoint accepted it. */
(function () {
  'use strict';

  var EMAIL = 'info@pestfighters.com.au';
  var PHONE = '0401 042 325';

  document.querySelectorAll('form[data-quote]').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var status = form.querySelector('.form-status');
      var endpoint = form.getAttribute('data-endpoint') || '';

      if (endpoint && endpoint.indexOf('REPLACE') === -1) {
        status.textContent = 'Sending your enquiry...';
        fetch(endpoint, {
          method: 'POST',
          body: new FormData(form),
          headers: { 'Accept': 'application/json' }
        }).then(function (response) {
          if (!response.ok) { throw new Error('send failed'); }
          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push({ event: 'quote_form_submit' });
          form.reset();
          status.textContent = 'Thanks. We will reply with your written quote, usually within business hours.';
        }).catch(function () {
          status.textContent = 'We could not send your enquiry. Please call ' + PHONE + ' or email ' + EMAIL + '.';
        });
        return;
      }

      // No form service connected: open the visitor's email app with the details filled in.
      var data = new FormData(form);
      var lines = [];
      data.forEach(function (value, key) {
        if (key && value) { lines.push(key + ': ' + value); }
      });
      var subject = encodeURIComponent('Quote request from website');
      var body = encodeURIComponent(lines.join('\n'));
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'quote_form_submit' });
      status.textContent = 'Your email app should open with your enquiry. If it does not, email ' + EMAIL + ' or call ' + PHONE + '.';
      window.location.href = 'mailto:' + EMAIL + '?subject=' + subject + '&body=' + body;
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
