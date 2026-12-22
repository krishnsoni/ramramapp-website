(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Mobile drawer */
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('site-nav');
  var scrim = document.querySelector('.scrim');
  function setMenu(open) {
    if (!btn || !nav) return;
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('open', open);
    if (scrim) scrim.classList.toggle('on', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) { var a = nav.querySelector('a'); if (a) a.focus(); }
  }
  if (btn && nav) {
    btn.addEventListener('click', function () { setMenu(btn.getAttribute('aria-expanded') !== 'true'); });
    if (scrim) scrim.addEventListener('click', function () { setMenu(false); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); btn.focus(); }
    });
    window.matchMedia('(min-width: 861px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });
  }

  /* Scroll reveal */
  var rev = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rev.forEach(function (el) { io.observe(el); });
  } else { rev.forEach(function (el) { el.classList.add('in'); }); }

  /* Active section indicator (home) + doc TOC */
  function spy(links, getTarget, cls, attr) {
    if (!links.length || !('IntersectionObserver' in window)) return;
    var map = {};
    links.forEach(function (l) { var t = getTarget(l); if (t) map[t.id] = l; });
    var spyIo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (l) { l.classList.remove(cls); if (attr) l.removeAttribute(attr); });
        var l = map[e.target.id];
        if (l) { l.classList.add(cls); if (attr) l.setAttribute(attr, 'true'); }
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    Object.keys(map).forEach(function (id) { spyIo.observe(document.getElementById(id)); });
  }
  spy([].slice.call(document.querySelectorAll('.nav a[href^="#"], .nav a[href^="/#"]')), function (l) {
    var h = l.getAttribute('href').split('#')[1]; return h ? document.getElementById(h) : null;
  }, 'active', null);
  spy([].slice.call(document.querySelectorAll('.toc a')), function (l) {
    return document.getElementById(l.getAttribute('href').slice(1));
  }, 'on', 'aria-current');

  /* Feature tabs */
  var tablist = document.querySelector('[role="tablist"]');
  if (tablist) {
    var tabs = [].slice.call(tablist.querySelectorAll('[role="tab"]'));
    var select = function (t, focus) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute('aria-selected', String(on));
        x.tabIndex = on ? 0 : -1;
        var p = document.getElementById(x.getAttribute('aria-controls'));
        p.hidden = !on;
        if (on) { p.classList.remove('in'); void p.offsetWidth; p.classList.add('in'); }
      });
      if (focus) t.focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') n = tabs[(i + 1) % tabs.length];
        else if (k === 'ArrowLeft' || k === 'ArrowUp') n = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (k === 'Home') n = tabs[0];
        else if (k === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  }

  /* Language switcher */
  var L = {
    en: { l: 'en', n: 'English', h: 'Home', t: 'Ram Ram, every day.', r: [['Today\u2019s jap', '108 / 108'], ['Daily streak', '21 days'], ['Panchang', 'Ekadashi']] },
    hi: { l: 'hi', n: 'हिन्दी', h: 'होम', t: 'हर दिन राम नाम।', r: [['आज का जप', '108 / 108'], ['लगातार दिन', '21 दिन'], ['पंचांग', 'एकादशी']] },
    mr: { l: 'mr', n: 'मराठी', h: 'मुख्यपृष्ठ', t: 'रोज रामनाम.', r: [['आजचा जप', '108 / 108'], ['सलग दिवस', '21 दिवस'], ['पंचांग', 'एकादशी']] },
    gu: { l: 'gu', n: 'ગુજરાતી', h: 'હોમ', t: 'દરરોજ રામ નામ.', r: [['આજનો જપ', '108 / 108'], ['સતત દિવસો', '21 દિવસ'], ['પંચાંગ', 'એકાદશી']] },
    bn: { l: 'bn', n: 'বাংলা', h: 'হোম', t: 'প্রতিদিন রাম নাম।', r: [['আজকের জপ', '108 / 108'], ['টানা দিন', '২১ দিন'], ['পঞ্জিকা', 'একাদশী']] }
  };
  var card = document.getElementById('lang-card');
  if (card) {
    var btns = [].slice.call(document.querySelectorAll('.lang-btn'));
    var paint = function (k) {
      var d = L[k];
      card.lang = d.l;
      card.querySelector('.lc-h').textContent = d.h;
      card.querySelector('.lc-t').textContent = d.t;
      card.querySelector('.lc-t').lang = d.l;
      var rows = card.querySelectorAll('.lc-row');
      d.r.forEach(function (r, i) { rows[i].children[0].textContent = r[0]; rows[i].children[1].textContent = r[1]; rows[i].lang = d.l; });
      btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === k)); });
    };
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.dataset.lang;
        if (reduce) { paint(k); return; }
        card.classList.add('swap');
        setTimeout(function () { paint(k); card.classList.remove('swap'); }, 220);
      });
    });
  }

  /* Hero mala: pointer depth + tap counter */
  var stage = document.querySelector('.stage');
  var mala = document.querySelector('.mala');
  if (stage && mala && !reduce && window.matchMedia('(hover: hover)').matches) {
    stage.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      mala.style.transform = 'rotateY(' + (x * 14) + 'deg) rotateX(' + (-y * 14) + 'deg)';
    });
    stage.addEventListener('pointerleave', function () { mala.style.transform = ''; });
  }
  var tap = document.getElementById('demo-tap');
  var cnt = document.getElementById('demo-count');
  var arc = document.getElementById('demo-arc');
  if (tap && cnt) {
    var n = 27;
    var draw = function () {
      cnt.textContent = n;
      if (arc) arc.style.strokeDashoffset = String(Math.round(377 * (1 - n / 108)));
    };
    draw();
    tap.addEventListener('click', function () { n = n >= 108 ? 0 : n + 1; draw(); });
  }

  /* Header shadow on scroll */
  var hdr = document.querySelector('.site-header');
  if (hdr) {
    var onS = function () { hdr.style.boxShadow = window.scrollY > 8 ? '0 10px 30px -22px rgba(60,30,5,.5)' : 'none'; };
    onS(); window.addEventListener('scroll', onS, { passive: true });
  }
})();
