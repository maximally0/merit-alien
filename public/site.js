/**
 * Merit Alien — shared static-site behaviour.
 *
 * The canvas exports ship with placeholder `href="#"` targets, so navigation is
 * wired here by link label. Anything not in the map is left untouched.
 */
(function () {
  'use strict';

  var MAP = {
    home: 'index.html',
    enterprise: 'enterprise.html',
    services: 'services.html',
    team: 'team.html',
    resources: 'resources.html',
    'client stories': 'client-stories.html',
    guides: 'resources.html',
    'meet the team': 'team.html',
    'view all visas': 'services.html',
    'browse visa paths': 'services.html',
    'start assessment': 'services.html',
    'read client story': 'client-stories.html',
    'read guide': 'resources.html'
  };

  var here = location.pathname.split('/').pop() || 'index.html';

  function label(el) {
    return (el.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
  }

  // --- the Resources mega-menu: match on the bold title only ----------------
  document.querySelectorAll('.dropdown a').forEach(function (a) {
    var title = a.querySelector('b');
    if (!title) return;
    var target = MAP[title.textContent.trim().toLowerCase()];
    if (target) a.setAttribute('href', target);
  });

  // --- everything else -----------------------------------------------------
  document.querySelectorAll('a[href="#"]').forEach(function (a) {
    var target = MAP[label(a)];

    // The brand lockup (mark + wordmark) always points home.
    if (!target && a.querySelector('.mark') && a.querySelector('.brand-name')) {
      target = 'index.html';
    }
    if (!target) return;
    a.setAttribute('href', target);
  });

  // --- active state on the primary nav -------------------------------------
  document.querySelectorAll('.nav > a, .nav .navitem > button').forEach(function (el) {
    var target = MAP[label(el)];
    if (!target) return;
    if (el.tagName === 'A' && target === here) {
      el.style.fontWeight = '500';
      el.setAttribute('aria-current', 'page');
    }
    // Resources is a hover menu on desktop; make the label clickable too.
    if (el.tagName === 'BUTTON') {
      el.addEventListener('click', function () {
        location.href = target;
      });
    }
  });

  // --- reveal-on-view with a guaranteed fallback ---------------------------
  // Outside the canvas there is no scroll sweep, so anything still hidden after
  // a moment is force-revealed. This also keeps the pages screenshot safe.
  var reveal = function (el) { el.classList.add('is-in'); };
  var pending = [].slice.call(document.querySelectorAll('[data-reveal]'));

  if ('IntersectionObserver' in window && pending.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        reveal(entry.target);
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    pending.forEach(function (el) { io.observe(el); });
  }

  window.setTimeout(function () {
    pending.forEach(reveal);
  }, 1200);
})();
