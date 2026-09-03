/* =====================================================================
   WEB DESIGNER — 02 · MODULES
   Per-experience behaviour + procedural gate geometry.
   Everything is feature-detected and cheap: no work happens off-screen.
   ===================================================================== */
(function () {
  'use strict';
  var WD = window.WD;
  var reduced = WD.reduced;
  var coarse = WD.coarse;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };

  /* run something once, when the element is near the viewport */
  function whenSeen(el, fn, margin) {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { fn(); return; }
    var io = new IntersectionObserver(function (es) {
      for (var i = 0; i < es.length; i++) {
        if (es[i].isIntersecting) { fn(); io.disconnect(); return; }
      }
    }, { rootMargin: margin || '0px 0px -8% 0px', threshold: 0.02 });
    io.observe(el);
  }

  /* keeps a module alive only while its section is on screen */
  function whileSeen(el, on, off) {
    if (!el) return;
    if (!('IntersectionObserver' in window)) { on(); return; }
    var live = false;
    var io = new IntersectionObserver(function (es) {
      var want = es[0].isIntersecting;
      if (want === live) return;
      live = want;
      want ? on() : (off && off());
    }, { rootMargin: '200px' });
    io.observe(el);
  }

  /* -----------------------------------------------------------------
     01 · PORTFOLIO — cursor-tracking work preview
     ----------------------------------------------------------------- */
  (function portfolioPreview() {
    var prev = $('.pf-work__prev');
    var rows = $$('.pf-work__row');
    if (!prev || !rows.length || coarse) return;
    var img = prev.querySelector('img');
    var tx = window.innerWidth / 2, ty = window.innerHeight / 2, cx = tx, cy = ty, on = false;

    rows.forEach(function (row) {
      row.addEventListener('pointerenter', function () {
        var src = row.getAttribute('data-img');
        if (src && img.getAttribute('src') !== src) img.setAttribute('src', src);
        on = true;
        prev.classList.add('is-on');
      });
      row.addEventListener('pointerleave', function () {
        on = false;
        prev.classList.remove('is-on');
      });
    });

    window.addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; }, { passive: true });
    (function loop() {
      cx += (tx - cx) * 0.14;
      cy += (ty - cy) * 0.14;
      if (on) prev.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0) translate(-50%,-50%) scale(1) rotate(-2deg)';
      requestAnimationFrame(loop);
    })();
  })();

  /* -----------------------------------------------------------------
     01 · PORTFOLIO — capability accordion
     ----------------------------------------------------------------- */
  (function accordion() {
    var rows = $$('.pf-svc__row');
    rows.forEach(function (row, i) {
      var btn = row.querySelector('.pf-svc__btn');
      if (!btn) return;
      btn.setAttribute('aria-expanded', i === 0 ? 'true' : 'false');
      if (i === 0) row.classList.add('is-open');
      btn.addEventListener('click', function () {
        var open = row.classList.contains('is-open');
        rows.forEach(function (r) {
          r.classList.remove('is-open');
          var b = r.querySelector('.pf-svc__btn');
          if (b) b.setAttribute('aria-expanded', 'false');
        });
        if (!open) { row.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
      });
    });
  })();

  /* -----------------------------------------------------------------
     02 · BUSINESS — counters, testimonial slider, enquiry form
     ----------------------------------------------------------------- */
  (function counters() {
    $$('[data-count]').forEach(function (el) {
      var target = parseFloat(el.getAttribute('data-count'));
      var dec = parseInt(el.getAttribute('data-dec') || '0', 10);
      var pre = el.getAttribute('data-pre') || '';
      var suf = el.getAttribute('data-suf') || '';
      el.textContent = pre + (dec ? target.toFixed(dec) : target) + suf;
      whenSeen(el, function () {
        if (reduced) return;
        var t0 = performance.now(), dur = 1500;
        (function step(now) {
          var k = Math.min(1, (now - t0) / dur);
          var e = 1 - Math.pow(1 - k, 4);
          var v = target * e;
          el.textContent = pre + (dec ? v.toFixed(dec) : Math.round(v)) + suf;
          if (k < 1) requestAnimationFrame(step);
        })(t0);
      });
    });
  })();

  (function businessQuotes() {
    var box = $('.bz-quotes__box');
    if (!box) return;
    var items = $$('.bz-quote', box);
    var dots = $$('.bz-dots button');
    var i = 0, timer = null;

    function show(n) {
      i = (n + items.length) % items.length;
      items.forEach(function (q, k) { q.classList.toggle('is-on', k === i); });
      dots.forEach(function (d, k) { d.classList.toggle('is-on', k === i); });
    }
    show(0);

    function auto() { if (reduced) return; stop(); timer = setInterval(function () { show(i + 1); }, 6200); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }

    var prev = $('.bz-quotes__prev'), next = $('.bz-quotes__next');
    if (prev) prev.addEventListener('click', function () { show(i - 1); auto(); });
    if (next) next.addEventListener('click', function () { show(i + 1); auto(); });
    dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); auto(); }); });

    whileSeen(box, auto, stop);
  })();

  (function businessForm() {
    var f = $('#bzForm');
    if (!f) return;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      f.classList.add('is-sent');
      var btn = f.querySelector('button[type="submit"]');
      if (btn) { btn.textContent = 'Received'; btn.disabled = true; }
    });
  })();

  /* -----------------------------------------------------------------
     03 · SAAS — window settle, chart, table, pricing, capture
     ----------------------------------------------------------------- */
  (function saasWindow() {
    var w = $('.sa-window');
    if (!w) return;
    whenSeen(w, function () { w.classList.add('is-flat'); });
    if (coarse || reduced) return;
    var live = false;
    whileSeen(w, function () { live = true; }, function () { live = false; });
    WD.on('pointer', function (p) {
      if (!live || w.classList.contains('is-flat')) return;
      w.style.setProperty('--ry', ((p.nx - 0.5) * 8).toFixed(2) + 'deg');
    });
  })();

  (function saasReveals() {
    var chart = $('.sa-chart');
    if (chart) whenSeen(chart, function () { chart.classList.add('is-on'); }, '0px 0px -4% 0px');
    var table = $('.sa-table');
    if (table) whenSeen(table, function () {
      $$('.sa-table__r', table).forEach(function (r, i) { r.style.transitionDelay = (i * 70) + 'ms'; });
      table.classList.add('is-on');
    }, '0px 0px -4% 0px');
    $$('.tc-card, .sa-tile').forEach(function (c) { whenSeen(c, function () { c.classList.add('is-on'); }); });
  })();

  (function saasPricing() {
    var wrap = $('.sa-pricing');
    if (!wrap) return;
    var btns = $$('.sa-toggle button', wrap);
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.classList.remove('is-on'); });
        b.classList.add('is-on');
        var annual = b.getAttribute('data-cycle') === 'annual';
        $$('[data-price]', wrap).forEach(function (el) {
          el.textContent = el.getAttribute(annual ? 'data-annual' : 'data-monthly');
        });
        $$('.sa-plan p[data-note]', wrap).forEach(function (el) {
          el.textContent = el.getAttribute(annual ? 'data-note-a' : 'data-note-m');
        });
      });
    });
  })();

  (function saasCapture() {
    var f = $('.sa-capture');
    if (!f) return;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      f.classList.add('is-ok');
      var btn = f.querySelector('button');
      if (btn) btn.textContent = 'On the list ✓';
    });
  })();

  /* -----------------------------------------------------------------
     04 · GLASSMORPHISM — layered pointer parallax
     ----------------------------------------------------------------- */
  (function glassParallax() {
    var host = $('.exp--glass');
    if (!host || coarse) return;
    var orbs = $$('.gl-orb', host).map(function (o, i) { return { el: o, k: 14 + i * 12 }; });
    var panels = $$('.gl-float', host);
    var live = false;
    whileSeen(host, function () { live = true; }, function () { live = false; });
    WD.on('pointer', function (p) {
      if (!live) return;
      var dx = p.nx - 0.5, dy = p.ny - 0.5;
      for (var i = 0; i < orbs.length; i++) {
        orbs[i].el.style.transform = 'translate3d(' + (dx * orbs[i].k).toFixed(1) + 'px,' + (dy * orbs[i].k).toFixed(1) + 'px,0)';
      }
      for (var j = 0; j < panels.length; j++) {
        var k = 8 + j * 4;
        panels[j].style.transform = 'translate3d(' + (dx * k).toFixed(1) + 'px,' + (dy * k).toFixed(1) + 'px,0) rotateY(' + (dx * 5).toFixed(2) + 'deg) rotateX(' + (-dy * 5).toFixed(2) + 'deg)';
      }
    });
  })();

  /* -----------------------------------------------------------------
     08 · TECH — terminal typing, tabs
     ----------------------------------------------------------------- */
  (function terminal() {
    var t = $('.tc-term pre');
    if (!t) return;
    var lines = [
      { c: 'p', s: '$ ' }, { c: 'd', s: 'remoteion deploy --env production' }, { c: 'n', s: '\n' },
      { c: 'd', s: '› resolving 412 modules ............ ' }, { c: 'p', s: 'ok' }, { c: 'n', s: '\n' },
      { c: 'd', s: '› edge regions ..................... ' }, { c: 'p', s: '18 live' }, { c: 'n', s: '\n' },
      { c: 'd', s: '› cold start ....................... ' }, { c: 'p', s: '38ms' }, { c: 'n', s: '\n' },
      { c: 'd', s: '› observability .................... ' }, { c: 'p', s: 'attached' }, { c: 'n', s: '\n' },
      { c: 'w', s: '! 1 advisory — see runbook RB-114' }, { c: 'n', s: '\n' },
      { c: 'p', s: '✓ deployment complete in 4.21s' }, { c: 'n', s: '\n' },
      { c: 'p', s: '$ ' }
    ];
    if (reduced) {
      t.innerHTML = lines.map(function (l) { return l.c === 'n' ? '<br>' : '<span class="' + l.c + '">' + esc(l.s) + '</span>'; }).join('') + '<span class="tc-caret"></span>';
      return;
    }
    var html = '', i = 0;
    function run() {
      if (i >= lines.length) { t.innerHTML = html + '<span class="tc-caret"></span>'; return; }
      var l = lines[i++];
      if (l.c === 'n') { html += '<br>'; t.innerHTML = html + '<span class="tc-caret"></span>'; setTimeout(run, 90); return; }
      var s = l.s, k = 0;
      (function type() {
        k += 2;
        t.innerHTML = html + '<span class="' + l.c + '">' + esc(s.slice(0, k)) + '</span><span class="tc-caret"></span>';
        if (k < s.length) setTimeout(type, 12);
        else { html += '<span class="' + l.c + '">' + esc(s) + '</span>'; setTimeout(run, 110); }
      })();
    }
    whenSeen(t, run, '0px 0px -12% 0px');
  })();

  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  (function tabs() {
    $$('[data-tabs]').forEach(function (group) {
      var btns = $$('.tc-tabs button', group);
      var panels = $$('.tc-panel', group);
      btns.forEach(function (b, i) {
        b.addEventListener('click', function () {
          btns.forEach(function (x) { x.classList.remove('is-on'); });
          panels.forEach(function (x) { x.classList.remove('is-on'); });
          b.classList.add('is-on');
          if (panels[i]) panels[i].classList.add('is-on');
        });
      });
    });
  })();

  /* -----------------------------------------------------------------
     11 · GLASS + GRADIENT — tilt cards
     ----------------------------------------------------------------- */
  (function tiltCards() {
    var cards = $$('.gg-card');
    if (!cards.length || coarse) return;
    cards.forEach(function (c) {
      var base = c.style.transform || '';
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        var dx = (e.clientX - r.left) / r.width - 0.5;
        var dy = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = base + ' rotateY(' + (dx * 14).toFixed(2) + 'deg) rotateX(' + (-dy * 14).toFixed(2) + 'deg) translateZ(18px)';
      });
      c.addEventListener('pointerleave', function () { c.style.transform = base; });
    });
  })();

  /* -----------------------------------------------------------------
     12 · CREATIVE — accent switcher + pointer blobs
     ----------------------------------------------------------------- */
  (function creative() {
    var host = $('.exp--creative');
    if (!host) return;
    var sw = $$('.cr-nav__sw button', host);
    sw.forEach(function (b) {
      b.addEventListener('click', function () {
        sw.forEach(function (x) { x.classList.remove('is-on'); });
        b.classList.add('is-on');
        host.style.setProperty('--accent', b.getAttribute('data-c'));
        host.classList.toggle('is-dark', b.getAttribute('data-dark') === '1');
      });
    });
    var play = $('.cr-play', host);
    var blobs = $$('.cr-blob', play);
    if (!play || coarse) return;
    var live = false;
    whileSeen(play, function () { live = true; }, function () { live = false; });
    WD.on('pointer', function (p) {
      if (!live) return;
      for (var i = 0; i < blobs.length; i++) {
        var k = 40 + i * 26;
        blobs[i].style.transform = 'translate3d(' + ((p.nx - 0.5) * k).toFixed(1) + 'px,' + ((p.ny - 0.5) * k).toFixed(1) + 'px,0)';
      }
    });
  })();

  /* -----------------------------------------------------------------
     GATES — procedural geometry
     ----------------------------------------------------------------- */
  (function gateGeometry() {
    /* G2 · shattering corporate tiles */
    var t2 = $('.g2__tiles');
    if (t2) {
      var frag = document.createDocumentFragment();
      for (var a = 0; a < 84; a++) {
        var el = document.createElement('i');
        el.style.setProperty('--tx', rnd(-46, 46).toFixed(1) + 'vw');
        el.style.setProperty('--ty', rnd(-40, 40).toFixed(1) + 'vh');
        el.style.setProperty('--rot', rnd(-38, 38).toFixed(1) + 'deg');
        el.style.setProperty('--sc', rnd(.25, .8).toFixed(2));
        frag.appendChild(el);
      }
      t2.appendChild(frag);
    }

    /* G7 · headline letters fly apart */
    $$('.g7__letters').forEach(function (host) {
      var word = host.textContent.trim();
      host.textContent = '';
      for (var i = 0; i < word.length; i++) {
        var s = document.createElement('span');
        s.textContent = word[i];
        s.style.setProperty('--lx', rnd(-420, 420).toFixed(0));
        s.style.setProperty('--ly', rnd(-260, 260).toFixed(0));
        s.style.setProperty('--lr', rnd(-70, 70).toFixed(0));
        host.appendChild(s);
      }
    });

    /* G8 · depth grid */
    var g8 = $('.g8__grid');
    if (g8) {
      var f8 = document.createDocumentFragment();
      for (var b = 0; b < 45; b++) {
        var c = document.createElement('i');
        c.style.setProperty('--z', rnd(-900, 700).toFixed(0));
        f8.appendChild(c);
      }
      g8.appendChild(f8);
    }

    /* G9 · collapsing depth fragments */
    var g9 = $('.g9__bits');
    if (g9) {
      var f9 = document.createDocumentFragment();
      for (var d = 0; d < 26; d++) {
        var e9 = document.createElement('i');
        var x = rnd(8, 92), y = rnd(12, 88);
        e9.style.setProperty('--x', x.toFixed(1) + '%');
        e9.style.setProperty('--y', y.toFixed(1) + '%');
        e9.style.setProperty('--s', rnd(26, 96).toFixed(0) + 'px');
        e9.style.setProperty('--dx', ((50 - x) * 12).toFixed(0));
        e9.style.setProperty('--dy', ((50 - y) * 9).toFixed(0));
        e9.style.setProperty('--r', rnd(-90, 90).toFixed(0));
        f9.appendChild(e9);
      }
      g9.appendChild(f9);
    }

    /* G11 · smearing gradient bands */
    var g11 = $('.g11__smear');
    if (g11) {
      var cols = ['#ff8fb1', '#7ee8fa', '#ffd166', '#c4b5fd', '#ff9f6b', '#a7f3d0'];
      var f11 = document.createDocumentFragment();
      for (var g = 0; g < 10; g++) {
        var e11 = document.createElement('i');
        e11.style.setProperty('--t', (g * 10.5).toFixed(1) + '%');
        e11.style.setProperty('--h', rnd(9, 16).toFixed(1) + '%');
        e11.style.setProperty('--c', cols[g % cols.length]);
        e11.style.setProperty('--dx', rnd(-70, 70).toFixed(0));
        e11.style.setProperty('--sy', rnd(.2, 1.4).toFixed(2));
        f11.appendChild(e11);
      }
      g11.appendChild(f11);
    }

    /* G12 · creative debris scattering into black */
    var g12 = $('.g12__bits');
    if (g12) {
      var palette = ['#d8ff3e', '#2b4bff', '#ff4d1c', '#e9e4d8', '#0e0e0e'];
      var f12 = document.createDocumentFragment();
      for (var h = 0; h < 22; h++) {
        var e12 = document.createElement('i');
        var x12 = rnd(6, 94), y12 = rnd(8, 92);
        e12.style.setProperty('--x', x12.toFixed(1) + '%');
        e12.style.setProperty('--y', y12.toFixed(1) + '%');
        e12.style.setProperty('--w', rnd(40, 220).toFixed(0) + 'px');
        e12.style.setProperty('--h', rnd(28, 150).toFixed(0) + 'px');
        e12.style.setProperty('--c', palette[h % palette.length]);
        e12.style.setProperty('--dx', ((x12 - 50) * 22).toFixed(0));
        e12.style.setProperty('--dy', ((y12 - 50) * 18).toFixed(0));
        e12.style.setProperty('--r', rnd(-160, 160).toFixed(0));
        f12.appendChild(e12);
      }
      g12.appendChild(f12);
    }

    /* G7 · terminal cell grid */
    var g7 = $('.g7__cells');
    if (g7) {
      var f7 = document.createDocumentFragment();
      for (var j = 0; j < 60; j++) f7.appendChild(document.createElement('i'));
      g7.appendChild(f7);
    }

    /* SAAS · node matrix + latency sparkline */
    var nodes = $('.sa-nodes');
    if (nodes) {
      var fn = document.createDocumentFragment();
      for (var k = 0; k < 81; k++) {
        var en = document.createElement('i');
        en.style.animationDelay = (Math.random() * 3.4).toFixed(2) + 's';
        fn.appendChild(en);
      }
      nodes.appendChild(fn);
    }
    var spark = $('.sa-spark');
    if (spark) {
      var fs = document.createDocumentFragment();
      for (var m = 0; m < 26; m++) {
        var es = document.createElement('i');
        var wave = 34 + Math.abs(Math.sin(m * 0.55)) * 52;
        es.style.setProperty('--h', wave.toFixed(0) + '%');
        es.style.animationDelay = (m * 0.09).toFixed(2) + 's';
        fs.appendChild(es);
      }
      spark.appendChild(fs);
    }

    /* GLASS + GRADIENT · ramp sparkline */
    var gspark = $('.gg-card__spark');
    if (gspark) {
      var fg = document.createDocumentFragment();
      for (var n = 0; n < 11; n++) {
        var eg = document.createElement('i');
        eg.style.setProperty('--h', (28 + n * 6.4).toFixed(0) + '%');
        eg.style.animationDelay = (n * 0.12).toFixed(2) + 's';
        fg.appendChild(eg);
      }
      gspark.appendChild(fg);
    }
  })();

  /* -----------------------------------------------------------------
     3D · floating plates fade in with the scene
     ----------------------------------------------------------------- */
  (function plates() {
    var scene = $('.exp--3d');
    if (!scene) return;
    var ps = $$('.td-plate', scene);
    WD.on('scroll', function () {
      var s = WD.sceneOf(scene);
      if (!s) return;
      ps.forEach(function (p, i) { p.classList.toggle('is-on', s.p > 0.06 + i * 0.035 && s.p < 0.94); });
    });
  })();
})();
