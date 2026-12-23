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
      onTabChange();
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
  var curLang = 'en';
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
        curLang = k; syncListen();
        if (greetPlaying()) playGreet(k);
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
  /* Header shadow on scroll */
  var hdr = document.querySelector('.site-header');
  if (hdr) {
    var onS = function () { hdr.style.boxShadow = window.scrollY > 8 ? '0 10px 30px -22px rgba(60,30,5,.5)' : 'none'; };
    onS(); window.addEventListener('scroll', onS, { passive: true });
  }

  /* ===== Sanctuary: scroll progress ===== */
  var pbar = document.querySelector('.progress i');
  if (pbar) {
    var pt = false;
    var pUpd = function () {
      var h = root, m = h.scrollHeight - h.clientHeight;
      pbar.style.transform = 'scaleX(' + (m > 0 ? Math.min(1, h.scrollTop / m) : 0) + ')';
      pt = false;
    };
    var pReq = function () { if (!pt) { pt = true; requestAnimationFrame(pUpd); } };
    window.addEventListener('scroll', pReq, { passive: true });
    window.addEventListener('resize', pReq);
    pUpd();
  }

  /* ===== Sanctuary: audio core ===== */
  var AUD = '/assets/audio/';
  function fade(el, to, ms, cb) {
    clearInterval(el._fi);
    var from = el.volume, t0 = Date.now();
    el._fi = setInterval(function () {
      var k = Math.min(1, (Date.now() - t0) / ms);
      el.volume = Math.max(0, Math.min(1, from + (to - from) * k));
      if (k >= 1) { clearInterval(el._fi); if (cb) cb(); }
    }, 40);
  }
  function mk(n) { try { return new Audio(AUD + n); } catch (e) { return null; } }

  /* Temple ambience (muted by default; fades; ducks under other audio) */
  var amb = { el: null, on: false, ducked: false, duckers: {} };
  var ambBtn = document.getElementById('amb');
  function ambPaint() {
    if (!ambBtn) return;
    ambBtn.classList.toggle('on', amb.on);
    document.getElementById('amb-t').textContent = 'Temple Ambience \u00b7 ' + (amb.on ? 'On' : 'Off');
  }
  function ambSync() {
    var want = amb.on && !amb.ducked && !document.hidden, el = amb.el;
    if (want) {
      if (!el) { el = amb.el = mk('temple-ambience.mp3'); if (!el) { amb.on = false; ambPaint(); return; } el.loop = true; el.volume = 0; el.addEventListener('error', function () { amb.on = false; ambPaint(); }); }
      if (el.paused) { el.volume = 0; var p = el.play(); if (p && p.catch) p.catch(function () { amb.on = false; ambPaint(); }); }
      fade(el, 0.22, 1400);
    } else if (el && !el.paused) {
      fade(el, 0, amb.ducked ? 450 : 900, function () { el.pause(); });
    }
  }
  function duck(who, on) {
    amb.duckers[who] = on;
    amb.ducked = Object.keys(amb.duckers).some(function (k) { return amb.duckers[k]; });
    ambSync();
  }
  if (ambBtn) {
    ambBtn.addEventListener('click', function () { amb.on = !amb.on; ambPaint(); ambSync(); });
    document.addEventListener('visibilitychange', ambSync);
  }

  /* Web Audio fallback for SFX */
  var actx = null;
  function ctx() {
    var C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    actx = actx || new C();
    if (actx.state === 'suspended') actx.resume();
    return actx;
  }
  function tone(c, f, t, peak, dur, type) {
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
    return o;
  }
  function fbTap() { var c = ctx(); if (!c) return; var t = c.currentTime; var o = tone(c, 900, t, 0.3, 0.16, 'triangle'); o.frequency.exponentialRampToValueAtTime(380, t + 0.05); }
  function fbChime() { var c = ctx(); if (!c) return; var t = c.currentTime; [[660, .28, 2.4], [1822, .1, 1.6], [3564, .05, 1.0]].forEach(function (p) { tone(c, p[0], t, p[1], p[2], 'sine'); }); }

  /* SFX players */
  var sfx = { pool: [], i: 0, chime: null, bad: {} };
  function playSfx(kind) {
    var fb = kind === 'tap' ? fbTap : fbChime;
    if (sfx.bad[kind]) { fb(); return; }
    var a;
    if (kind === 'tap') {
      if (!sfx.pool.length) for (var i = 0; i < 3; i++) { var x = mk('bead-tap.mp3'); if (x) { x.volume = 0.8; x.addEventListener('error', function () { sfx.bad.tap = true; }); sfx.pool.push(x); } }
      a = sfx.pool[sfx.i++ % sfx.pool.length];
    } else {
      if (!sfx.chime) { sfx.chime = mk('chime-milestone.mp3'); if (sfx.chime) { sfx.chime.volume = 0.7; sfx.chime.addEventListener('error', function () { sfx.bad.chime = true; }); } }
      a = sfx.chime;
    }
    if (!a) { fb(); return; }
    try { a.currentTime = 0; } catch (e) {}
    var p = a.play();
    if (p && p.catch) p.catch(function (e) { if (e && e.name !== 'NotAllowedError' && e.name !== 'AbortError') fb(); });
  }

  /* ===== Hero: diya motes ===== */
  var motes = document.querySelector('.motes');
  if (motes && !reduce) {
    var setRise = function () { motes.style.setProperty('--rise', -(motes.offsetHeight + 40) + 'px'); };
    setRise(); window.addEventListener('resize', setRise);
    var cntM = window.innerWidth < 600 ? 10 : 18;
    for (var mi = 0; mi < cntM; mi++) {
      var m = document.createElement('i'), sz = 3 + Math.random() * 5;
      m.className = 'mote';
      m.style.cssText = 'left:' + (Math.random() * 100).toFixed(1) + '%;width:' + sz.toFixed(1) + 'px;height:' + sz.toFixed(1) + 'px;--dur:' + (11 + Math.random() * 10).toFixed(1) + 's;--dl:-' + (Math.random() * 18).toFixed(1) + 's;--dx:' + Math.round(-40 + Math.random() * 80) + 'px';
      motes.appendChild(m);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { motes.classList.toggle('paused', !es[0].isIntersecting); }).observe(motes.parentNode);
    }
  }

  /* ===== Hero: 108-bead Naam Jap demo ===== */
  var tap = document.getElementById('demo-tap');
  var cnt = document.getElementById('demo-count');
  var arc = document.getElementById('demo-arc');
  if (tap && cnt) {
    var n = 27, malaNo = 3, sndOn = false, sndTouched = false;
    var beads = [].slice.call(document.querySelectorAll('.mala svg > g:first-of-type > circle'));
    var dial = tap.parentNode, scr = document.getElementById('demo-screen');
    var snd = document.getElementById('demo-snd'), toast = document.getElementById('demo-toast');
    var malaEl = document.getElementById('demo-mala'), toastT = 0, glowT = 0;
    var MILE = { 36: '36 jap \u00b7 Ram Ram', 54: 'Halfway \u00b7 54 jap \u00b7 Ram Ram', 108: 'Mala complete \u00b7 Jai Shri Ram' };
    beads.forEach(function (b) { b.classList.add('bead'); });
    var draw = function () {
      cnt.textContent = n;
      if (arc) arc.style.strokeDashoffset = String(Math.round(377 * (1 - n / 108)));
      if (malaEl) malaEl.textContent = malaNo;
      beads.forEach(function (b, i) { b.classList.toggle('lit', i < n); });
    };
    var sndPaint = function () {
      if (!snd) return;
      snd.setAttribute('aria-pressed', String(sndOn));
      snd.title = sndOn ? 'Bead sounds on' : 'Bead sounds off';
    };
    var fx = function () {
      if (reduce) return;
      while (dial.querySelectorAll('.fx').length > 14) dial.removeChild(dial.querySelector('.fx'));
      var add = function (cls, txt) {
        var e = document.createElement('span'); e.className = 'fx ' + cls;
        if (txt) { e.textContent = txt; e.lang = 'hi'; }
        e.style.setProperty('--x', Math.round(-34 + Math.random() * 68) + 'px');
        e.style.setProperty('--r', Math.round(-60 + Math.random() * 120) + 'deg');
        dial.appendChild(e);
        e.addEventListener('animationend', function () { if (e.parentNode) e.parentNode.removeChild(e); });
      };
      add('ripple');
      add(Math.random() < 0.45 ? 'spark' : 'petal', Math.random() < 0.45 ? '\u0930\u093e\u092e' : '');
    };
    var celebrate = function (msg) {
      if (toast) { toast.textContent = msg; toast.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { toast.classList.remove('on'); }, 3200); }
      if (scr) { scr.classList.remove('glow'); void scr.offsetWidth; scr.classList.add('glow'); clearTimeout(glowT); glowT = setTimeout(function () { scr.classList.remove('glow'); }, 1900); }
    };
    draw(); sndPaint();
    tap.addEventListener('click', function () {
      if (!sndTouched) { sndTouched = true; sndOn = true; sndPaint(); }
      if (n >= 108) { n = 0; malaNo++; draw(); fx(); if (sndOn) playSfx('tap'); return; }
      n++; draw(); fx();
      var b = beads[n - 1];
      if (b && !reduce) { b.classList.remove('pulse'); void b.getBoundingClientRect(); b.classList.add('pulse'); }
      if (MILE[n]) { celebrate(MILE[n]); if (sndOn) playSfx('chime'); }
      else if (sndOn) playSfx('tap');
    });
    if (snd) snd.addEventListener('click', function () { sndTouched = true; sndOn = !sndOn; sndPaint(); if (sndOn) playSfx('tap'); });
  }

  /* ===== Live theme switcher ===== */
  var tpEl = document.getElementById('theme-preview');
  if (tpEl) {
    var tbtns = [].slice.call(document.querySelectorAll('.themes .theme'));
    var tname = document.getElementById('tp-name');
    var applyTheme = function (b) {
      tbtns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      tpEl.style.setProperty('--tp-a', b.dataset.a);
      tpEl.style.setProperty('--tp-b', b.dataset.b);
      tpEl.style.setProperty('--tp-accent', b.dataset.accent);
      tpEl.style.setProperty('--tp-ink', b.dataset.ink);
      tname.textContent = b.textContent;
    };
    tbtns.forEach(function (b) { b.addEventListener('click', function () { applyTheme(b); }); });
  }

  /* ===== Greetings (5 languages) ===== */
  var LN = { en: 'English', hi: 'Hindi', mr: 'Marathi', gu: 'Gujarati', bn: 'Bengali' };
  var listen = document.getElementById('listen');
  var greets = {}, curG = null;
  function greetPlaying() { return !!curG; }
  function syncListen() {
    if (!listen) return;
    document.getElementById('listen-t').textContent = 'Listen in ' + LN[curLang];
  }
  function endGreet(g) {
    if (curG !== g) return;
    curG = null;
    if (listen) { listen.classList.remove('speaking'); listen.setAttribute('aria-pressed', 'false'); }
    duck('greet', false);
  }
  function stopGreet() { if (curG) { var g = curG; g.pause(); try { g.currentTime = 0; } catch (e) {} endGreet(g); } }
  function playGreet(k) {
    stopGreet(); pauseBhajan();
    var g = greets[k];
    if (!g) { g = greets[k] = mk('greet-' + k + '.mp3'); if (!g) return; g.addEventListener('ended', function () { endGreet(g); }); g.addEventListener('error', function () { endGreet(g); }); }
    curG = g;
    if (listen) { listen.classList.add('speaking'); listen.setAttribute('aria-pressed', 'true'); }
    duck('greet', true);
    var p = g.play(); if (p && p.catch) p.catch(function () { endGreet(g); });
  }
  if (listen) listen.addEventListener('click', function () { if (curG) stopGreet(); else playGreet(curLang); });

  /* ===== Bhajan mini player (streams from R2) ===== */
  var R2 = 'https://pub-939ec200418443cd83021fc6c7b36d8b.r2.dev/bhajan-audio/Nathji/';
  var TRACKS = [
    ['Bam Bam Lahari', '1_bam_bam_lahari_.mp3'],
    ['Hindo To Ghala Do Satguru Mera', '2_hindo_to_ghala_do_satguru_mera.mp3'],
    ['Sanwariya Thara Naam Hazaar', '6_sanwariya_thara_naam_hazaar.mp3']
  ];
  var plEl = document.getElementById('player');
  var pa = document.getElementById('pl-audio'), plRange, plCur, plDur, plStatus, plTitle, plPlay, plItems, ti = 0, seeking = false, plLoaded = false;
  function fmt(s) { if (!isFinite(s) || s < 0) return '0:00'; s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function pauseBhajan() { if (pa && !pa.paused) pa.pause(); }
  function onTabChange() { var p2 = document.getElementById('p2'); if (p2 && p2.hidden) pauseBhajan(); }
  if (plEl && pa) {
    plRange = document.getElementById('pl-range'); plCur = document.getElementById('pl-cur'); plDur = document.getElementById('pl-dur');
    plStatus = document.getElementById('pl-status'); plTitle = document.getElementById('pl-title'); plPlay = document.getElementById('pl-play');
    plItems = [].slice.call(plEl.querySelectorAll('.pl-tr'));
    var STATUS = 'Nath Ji \u00b7 live preview';
    var paintRange = function () {
      var d = pa.duration, c = pa.currentTime || 0, pct = isFinite(d) && d > 0 ? c / d * 100 : 0;
      if (!seeking) plRange.value = String(Math.round(pct * 10));
      plRange.style.setProperty('--p', (seeking ? plRange.value / 10 : pct) + '%');
      plCur.textContent = fmt(seeking ? (plRange.value / 1000) * d : c);
      plDur.textContent = isFinite(d) ? fmt(d) : '0:00';
      plRange.setAttribute('aria-valuetext', fmt(c) + (isFinite(d) ? ' of ' + fmt(d) : ''));
    };
    var load = function (i, autoplay) {
      ti = (i + TRACKS.length) % TRACKS.length;
      pa.src = R2 + TRACKS[ti][1]; plLoaded = true;
      plTitle.textContent = TRACKS[ti][0]; plStatus.textContent = STATUS;
      plItems.forEach(function (b, j) { if (j === ti) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      plRange.value = '0'; paintRange();
      if (autoplay) { var p = pa.play(); if (p && p.catch) p.catch(function () { plStatus.textContent = 'Could not start \u00b7 try again'; }); }
    };
    plPlay.addEventListener('click', function () {
      if (!plLoaded) { load(ti, true); return; }
      if (pa.paused) { var p = pa.play(); if (p && p.catch) p.catch(function () { plStatus.textContent = 'Could not start \u00b7 try again'; }); } else pa.pause();
    });
    document.getElementById('pl-next').addEventListener('click', function () { load(ti + 1, true); });
    plItems.forEach(function (b) { b.addEventListener('click', function () { var i = +b.dataset.i; if (i === ti && plLoaded) { if (pa.paused) pa.play(); else pa.pause(); } else load(i, true); }); });
    pa.addEventListener('play', function () { stopGreet(); duck('bhajan', true); plEl.classList.add('playing'); plPlay.setAttribute('aria-label', 'Pause'); });
    var stopped = function () { duck('bhajan', false); plEl.classList.remove('playing'); plPlay.setAttribute('aria-label', 'Play'); };
    pa.addEventListener('pause', stopped);
    pa.addEventListener('ended', function () { stopped(); load(ti + 1, true); });
    pa.addEventListener('error', function () { stopped(); plStatus.textContent = 'Track unavailable \u00b7 try next'; });
    pa.addEventListener('waiting', function () { plStatus.textContent = 'Buffering\u2026'; });
    pa.addEventListener('playing', function () { plStatus.textContent = STATUS; });
    pa.addEventListener('timeupdate', paintRange);
    pa.addEventListener('loadedmetadata', paintRange);
    plRange.addEventListener('input', function () { seeking = true; paintRange(); });
    plRange.addEventListener('change', function () {
      if (isFinite(pa.duration)) pa.currentTime = (plRange.value / 1000) * pa.duration;
      seeking = false; paintRange();
    });
  }
})();
