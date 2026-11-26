/* Kiarash portfolio — UI logic.
   Security notes: no eval, no innerHTML, no inline styles or handlers, no network requests.
   All text is written with textContent; styles are set through the CSSOM (allowed by a strict CSP). */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var T = window.KIA_I18N || {};

  /* Storage that only returns whitelisted values */
  var store = {
    get: function (k, allowed) {
      try { var v = localStorage.getItem(k); return allowed.indexOf(v) > -1 ? v : null; } catch (e) { return null; }
    },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------- hero name: letter-by-letter reveal ---------- */
  var nameEl = $('#name');
  nameEl.textContent = '';
  'Kiarash'.split('').forEach(function (ch, i) {
    var s = document.createElement('span');
    s.textContent = ch;
    s.style.setProperty('--i', i);
    nameEl.appendChild(s);
  });

  /* ---------- word splitting (headings mask-reveal, About text scroll-highlight) ---------- */
  var aboutWords = [];
  function words(el) { return el.textContent.trim().split(/\s+/); }

  function splitText() {
    $$('h2[data-t]').forEach(function (h) {
      var list = words(h);
      h.textContent = '';
      list.forEach(function (w, i) {
        if (i) h.appendChild(document.createTextNode(' '));
        var mask = document.createElement('span'), inner = document.createElement('span');
        mask.className = 'w';
        inner.textContent = w;
        inner.style.setProperty('--i', i);
        mask.appendChild(inner);
        h.appendChild(mask);
      });
    });
    var p = $('#about .ab');
    aboutWords = [];
    if (p) {
      var list = words(p);
      p.textContent = '';
      list.forEach(function (w, i) {
        if (i) p.appendChild(document.createTextNode(' '));
        var s = document.createElement('span');
        s.className = 'aw';
        s.textContent = w;
        p.appendChild(s);
        aboutWords.push(s);
      });
    }
  }

  /* ---------- language (EN / FA, RTL) ---------- */
  function setLang(l) {
    var d = T[l];
    if (!d) return;
    root.lang = l;
    root.dir = l === 'fa' ? 'rtl' : 'ltr';
    $$('[data-t]').forEach(function (n) {
      var v = d[n.getAttribute('data-t')];
      if (typeof v === 'string') n.textContent = v;
    });
    $('#lg').textContent = l === 'fa' ? 'EN' : 'فارسی';
    store.set('lang', l);
    splitText();
    update();
  }
  $('#lg').addEventListener('click', function () { setLang(root.lang === 'fa' ? 'en' : 'fa'); });

  /* ---------- theme ---------- */
  $('#th').addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    store.set('theme', next);
  });

  /* ---------- mobile menu ---------- */
  var mn = $('#mn'), mb = $('#mb');
  function menu(open) {
    mn.classList.toggle('open', open);
    mb.setAttribute('aria-expanded', String(open));
  }
  mb.addEventListener('click', function () { menu(!mn.classList.contains('open')); });
  $$('a', mn).forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });

  /* ---------- project filter ---------- */
  var cards = $$('.card'), filters = $$('#flt button');
  filters.forEach(function (b) {
    b.addEventListener('click', function () {
      filters.forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on');
      var f = b.getAttribute('data-f');
      cards.forEach(function (c) { c.style.display = (f === '*' || c.getAttribute('data-c') === f) ? '' : 'none'; });
    });
  });

  /* ---------- 3D card tilt (mouse devices only) ---------- */
  if (matchMedia('(hover: hover)').matches && !reduce) {
    cards.forEach(function (c) {
      c.addEventListener('mousemove', function (e) {
        var b = c.getBoundingClientRect();
        c.style.setProperty('--ry', ((e.clientX - b.left) / b.width - .5) * 14 + 'deg');
        c.style.setProperty('--rx', (.5 - (e.clientY - b.top) / b.height) * 14 + 'deg');
      });
      c.addEventListener('mouseleave', function () {
        c.style.setProperty('--rx', '0deg');
        c.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ---------- image lightbox ---------- */
  var lb = $('#lb'), lbImg = $('img', lb);
  $$('img.art').forEach(function (img) {
    img.addEventListener('click', function () {
      lbImg.src = img.getAttribute('data-full') || img.src;
      lbImg.alt = img.alt;
      lb.style.display = 'grid';
    });
  });
  lb.addEventListener('click', function () { lb.style.display = 'none'; });
  addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { lb.style.display = 'none'; menu(false); }
  });

  /* ---------- reveal on scroll ---------- */
  $$('.sk, .ft > div, .fb').forEach(function (e) { e.classList.add('rv'); });
  ['.grid', '.skills', '.ft'].forEach(function (q) {
    var g = $(q);
    if (g) [].forEach.call(g.children, function (c, i) { c.style.setProperty('--d', i * 90 + 'ms'); });
  });

  function observe(sel, cls, threshold) {
    var els = $$(sel);
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add(cls); }); return; }
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add(cls); io.unobserve(en.target); }
      });
    }, { threshold: threshold });
    els.forEach(function (e) { io.observe(e); });
  }
  observe('.rv', 'on', .15);
  observe('section', 'in', .05);

  /* ---------- scroll effects (one rAF-throttled handler) ---------- */
  var bar = $('#bar'), hero = $('#hero'), planet = $('.pl'), rows = $$('.row > div');
  var orb = $('.orb svg'), contact = $('#contact'), nav = $('nav');
  var last = 0, ticking = false;
  function clamp(v) { return Math.min(1, Math.max(0, v)); }

  function update() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight, max = root.scrollHeight - vh;
    bar.style.width = (max > 0 ? y / max * 100 : 0) + '%';

    if (!reduce) {
      if (y < vh) {
        hero.style.transform = 'translateY(' + y * .25 + 'px)';
        hero.style.opacity = 1 - y / (vh * .9);
      }
      planet.style.setProperty('--ps', (y * .12).toFixed(1));
      rows.forEach(function (r, i) { r.style.left = (-Math.min(y, 3000) * (i ? .2 : .12)).toFixed(1) + 'px'; });
      if (orb) orb.style.transform = 'rotate(' + (y * .03).toFixed(2) + 'deg)';

      var b = contact.getBoundingClientRect();
      contact.style.setProperty('--cp', ((1 - clamp((vh - b.top) / (vh + b.height * .4))) * 160).toFixed(1));

      var p = $('#about .ab');
      if (p && aboutWords.length) {
        var q = clamp((vh * .88 - p.getBoundingClientRect().top) / (vh * .45)), n = aboutWords.length;
        aboutWords.forEach(function (w, i) { w.style.opacity = (.18 + .82 * clamp(q * (n + 3) - i)).toFixed(2); });
      }
    }

    var d = y - last;                                    // hide nav on scroll down, show on scroll up
    if (!mn.classList.contains('open')) {
      if (y > 160 && d > 6) nav.classList.add('hide');
      else if (d < -6 || y < 160) nav.classList.remove('hide');
    }
    last = y;
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);

  /* ---------- start ---------- */
  setLang(store.get('lang', ['en', 'fa']) || 'en');
})();
