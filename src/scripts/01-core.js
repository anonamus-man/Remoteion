/* =====================================================================
   WEB DESIGNER — 01 · CORE RUNTIME
   Viewport units · scroll-progress engine · HUD · rail · reveals
   ===================================================================== */
(function () {
  'use strict';

  var WD = (window.WD = window.WD || {});
  WD.listeners = {};
  WD.on = function (evt, fn) { (WD.listeners[evt] = WD.listeners[evt] || []).push(fn); };
  WD.emit = function (evt, data) {
    var l = WD.listeners[evt] || [];
    for (var i = 0; i < l.length; i++) { try { l[i](data); } catch (e) { console.warn(e); } }
  };

  var docEl = document.documentElement;

  /* matchMedia is absent in a few embedded webviews — degrade, never throw */
  function mq(query) {
    try { return window.matchMedia ? window.matchMedia(query) : { matches: false }; }
    catch (e) { return { matches: false }; }
  }
  var reduced = mq('(prefers-reduced-motion: reduce)').matches;
  WD.reduced = reduced;
  if (reduced) docEl.classList.add('rm');

  var coarse = mq('(pointer: coarse)').matches;
  WD.coarse = coarse;

  /* ---------------------------------------------------------------
     viewport unit — mobile browsers lie about 100vh
     --------------------------------------------------------------- */
  var vh = window.innerHeight;
  function setVH() {
    vh = window.innerHeight;
    docEl.style.setProperty('--vh', (vh / 100).toFixed(3) + 'px');
  }
  setVH();
  WD.vh = function () { return vh; };

  /* ---------------------------------------------------------------
     measured layout cache
     --------------------------------------------------------------- */
  var scenes = [];   // scroll-driven elements  [data-scene]
  var stops = [];    // HUD/rail waypoints       [data-stop]

  function measure() {
    scenes.length = 0;
    var nodes = document.querySelectorAll('[data-scene]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      scenes.push({ el: el, top: 0, h: 0, p: -1 });
    }
    stops.length = 0;
    var sn = document.querySelectorAll('[data-stop]');
    for (var j = 0; j < sn.length; j++) {
      var s = sn[j];
      stops.push({
        el: s,
        top: 0,
        h: 0,
        idx: s.getAttribute('data-idx') || '',
        name: s.getAttribute('data-name') || '',
        from: s.getAttribute('data-from') || '',
        to: s.getAttribute('data-to') || '',
        toIdx: s.getAttribute('data-to-idx') || ''
      });
    }
    resize();
  }

  function resize() {
    setVH();
    var i;
    for (i = 0; i < scenes.length; i++) {
      scenes[i].top = offsetTop(scenes[i].el);
      scenes[i].h = scenes[i].el.offsetHeight;
    }
    for (i = 0; i < stops.length; i++) {
      stops[i].top = offsetTop(stops[i].el);
      stops[i].h = stops[i].el.offsetHeight;
    }
    WD.emit('resize', { vh: vh });
  }

  function offsetTop(el) {
    var y = 0;
    while (el) { y += el.offsetTop; el = el.offsetParent; }
    return y;
  }

  /* ---------------------------------------------------------------
     scroll engine — one rAF, only touch what is near the viewport
     --------------------------------------------------------------- */
  var sy = window.pageYOffset || 0;
  var ticking = false;
  var activeStop = -1;
  var pointer = { x: 0.5, y: 0.5, nx: 0.5, ny: 0.5 };
  WD.pointer = pointer;

  function frame() {
    ticking = false;
    var i, s, travel, p, lo, hi;

    /* scene progress */
    for (i = 0; i < scenes.length; i++) {
      s = scenes[i];
      lo = s.top - vh * 0.4;
      hi = s.top + s.h + vh * 0.4;
      if (sy + vh < lo || sy > hi) continue;
      travel = s.h - vh;
      p = travel > 4 ? (sy - s.top) / travel : (sy + vh > s.top ? 1 : 0);
      p = p < 0 ? 0 : p > 1 ? 1 : p;
      var q = Math.round(p * 1000) / 1000;
      if (q !== s.p) {
        s.p = q;
        s.el.style.setProperty('--p', q.toFixed(3));
      }
    }

    /* active waypoint */
    var mid = sy + vh * 0.5;
    var idx = 0;
    for (i = 0; i < stops.length; i++) {
      if (mid >= stops[i].top && mid < stops[i].top + stops[i].h) { idx = i; break; }
      if (mid >= stops[i].top) idx = i;
    }
    if (idx !== activeStop) { activeStop = idx; paintHUD(stops[idx]); }

    /* global progress */
    var doc = document.documentElement.scrollHeight - vh;
    var g = doc > 0 ? sy / doc : 0;
    if (hudBar) hudBar.style.transform = 'scaleX(' + g.toFixed(4) + ')';
    if (hint) hint.classList.toggle('is-gone', sy > 60);

    WD.emit('scroll', { y: sy, vh: vh, progress: g });
  }

  function onScroll() {
    sy = window.pageYOffset || docEl.scrollTop || 0;
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  }

  /* ---------------------------------------------------------------
     HUD
     --------------------------------------------------------------- */
  var hudBar = document.getElementById('hudBar');
  var hudIdx = document.getElementById('hudIdx');
  var hudName = document.getElementById('hudName');
  var hint = document.getElementById('hint');
  var rail = document.getElementById('rail');
  var railList = rail ? rail.querySelector('.rail__list') : null;
  var railItems = rail ? rail.querySelectorAll('.rail__item') : [];

  function paintHUD(stop) {
    if (!stop) return;
    var label, idx;
    if (stop.from) {
      label = stop.from + ' <span class="hud__arrow">→</span> <span class="hud__next">' + stop.to + '</span>';
      idx = stop.toIdx || '';
    } else {
      label = stop.name;
      idx = stop.idx;
    }
    if (hudName && hudName.dataset.raw !== label) {
      hudName.dataset.raw = label;
      hudName.classList.add('is-swap');
      window.setTimeout(function () {
        hudName.innerHTML = '<span>' + label + '</span>';
        hudName.classList.remove('is-swap');
      }, 220);
    }
    if (hudIdx) hudIdx.textContent = idx;

    var target = stop.from ? stop.toIdx : stop.idx;
    for (var i = 0; i < railItems.length; i++) {
      var on = railItems[i].getAttribute('data-t') === target;
      if (on !== railItems[i].classList.contains('is-active')) {
        railItems[i].classList.toggle('is-active', on);
      }
    }
    if (railList && coarse) {
      var act = railList.querySelector('.is-active');
      if (act) {
        var want = act.offsetLeft - railList.clientWidth / 2 + act.offsetWidth / 2;
        railList.scrollTo ? railList.scrollTo({ left: want, behavior: 'smooth' }) : (railList.scrollLeft = want);
      }
    }
  }

  /* ---------------------------------------------------------------
     anchor navigation
     --------------------------------------------------------------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var id = a.getAttribute('href');
    if (!id || id === '#') return;
    var t = document.querySelector(id);
    if (!t) return;
    e.preventDefault();
    window.scrollTo({ top: offsetTop(t), behavior: reduced ? 'auto' : 'smooth' });
  });

  /* ---------------------------------------------------------------
     reveal on enter
     --------------------------------------------------------------- */
  function initReveals() {
    var nodes = document.querySelectorAll('[data-rv]');
    if (!('IntersectionObserver' in window) || reduced) {
      for (var i = 0; i < nodes.length; i++) nodes[i].classList.add('rv-in');
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      for (var j = 0; j < entries.length; j++) {
        if (entries[j].isIntersecting) {
          entries[j].target.classList.add('rv-in');
          io.unobserve(entries[j].target);
        }
      }
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
    for (var k = 0; k < nodes.length; k++) io.observe(nodes[k]);
  }

  /* ---------------------------------------------------------------
     pointer (normalised) — used by parallax layers
     --------------------------------------------------------------- */
  if (!coarse) {
    window.addEventListener('pointermove', function (e) {
      pointer.x = e.clientX / window.innerWidth;
      pointer.y = e.clientY / window.innerHeight;
    }, { passive: true });
  }

  (function pointerLoop() {
    pointer.nx += (pointer.x - pointer.nx) * 0.07;
    pointer.ny += (pointer.y - pointer.ny) * 0.07;
    WD.emit('pointer', pointer);
    requestAnimationFrame(pointerLoop);
  })();

  /* ---------------------------------------------------------------
     boot
     --------------------------------------------------------------- */
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', debounce(function () { measure(); onScroll(); }, 160));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); onScroll(); });

  function debounce(fn, ms) {
    var t;
    return function () { clearTimeout(t); t = setTimeout(fn, ms); };
  }

  WD.measure = measure;
  WD.scenes = scenes;
  WD.sceneOf = function (el) {
    for (var i = 0; i < scenes.length; i++) if (scenes[i].el === el) return scenes[i];
    return null;
  };

  function boot() {
    measure();
    initReveals();
    onScroll();
    window.setTimeout(function () { resize(); onScroll(); }, 400);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
