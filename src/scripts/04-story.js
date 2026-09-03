/* =====================================================================
   WEB DESIGNER — 04 · STORY FILM (experience 13)
   A frame-accurate cinematic sequence rendered to canvas and scrubbed
   by scroll position: dawn breaks, the camera pushes across a salt
   flat, night falls, the purpose resolves. Only renders while the
   section is on screen.
   ===================================================================== */
(function () {
  'use strict';
  var WD = window.WD;
  var section = document.querySelector('.exp--story');
  if (!section) return;
  var stage = section.querySelector('.st-stage');
  var canvas = section.querySelector('.st-canvas');
  if (!stage || !canvas) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) { canvas.style.display = 'none'; return; }

  var tcEl = document.getElementById('stTc');
  var framesEl = document.getElementById('stFrames');
  var scrub = $$('.st-scrub i');

  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------------- deterministic noise ---------------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function ridge(seed, n) {
    var r = mulberry32(seed), a = new Float32Array(n), i, p;
    var v = 0.5;
    for (i = 0; i < n; i++) { v += (r() - 0.5) * 0.36; v = Math.max(0.06, Math.min(0.96, v)); a[i] = v; }
    for (p = 0; p < 5; p++) {
      for (i = 1; i < n - 1; i++) a[i] = (a[i - 1] + a[i] * 2 + a[i + 1]) / 4;
    }
    return a;
  }
  var N = WD.coarse ? 72 : 128;
  var R1 = ridge(9137, N), R2 = ridge(4421, N), R3 = ridge(777, N);

  var stars = (function () {
    var r = mulberry32(31337), n = WD.coarse ? 70 : 150, out = [];
    for (var i = 0; i < n; i++) out.push({ x: r(), y: r() * 0.62, s: r() * 1.5 + 0.35, tw: r() * 6.28 });
    return out;
  })();

  /* ---------------- colour ramp ---------------- */
  var SKY = [
    { t: 0.00, top: [3, 3, 7], bot: [7, 7, 12] },
    { t: 0.13, top: [22, 18, 48], bot: [86, 46, 68] },
    { t: 0.30, top: [70, 60, 108], bot: [226, 138, 112] },
    { t: 0.52, top: [112, 136, 186], bot: [244, 202, 166] },
    { t: 0.74, top: [34, 40, 82], bot: [128, 78, 98] },
    { t: 0.90, top: [6, 8, 18], bot: [18, 20, 38] },
    { t: 1.00, top: [3, 3, 8], bot: [6, 6, 12] }
  ];
  function lerp(a, b, k) { return a + (b - a) * k; }
  function ramp(p) {
    var i;
    for (i = 0; i < SKY.length - 1; i++) if (p <= SKY[i + 1].t) break;
    var a = SKY[i], b = SKY[Math.min(i + 1, SKY.length - 1)];
    var k = b.t === a.t ? 0 : (p - a.t) / (b.t - a.t);
    return {
      top: [lerp(a.top[0], b.top[0], k), lerp(a.top[1], b.top[1], k), lerp(a.top[2], b.top[2], k)],
      bot: [lerp(a.bot[0], b.bot[0], k), lerp(a.bot[1], b.bot[1], k), lerp(a.bot[2], b.bot[2], k)]
    };
  }
  function rgb(c, a) {
    return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + (a === undefined ? 1 : a) + ')';
  }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  /* ---------------- sizing ---------------- */
  var W = 1, H = 1;
  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, WD.coarse ? 1 : 1.5);
    W = stage.clientWidth || window.innerWidth;
    H = stage.clientHeight || window.innerHeight;
    canvas.width = Math.max(1, Math.floor(W * dpr));
    canvas.height = Math.max(1, Math.floor(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();

  /* ---------------- the frame ---------------- */
  function drawFrame(p, t) {
    var s = ramp(p);
    var horizon = H * (0.62 - p * 0.06);
    var push = 1 + p * 0.14;                      /* camera push */
    var shake = WD.reduced ? 0 : Math.sin(t * 0.9) * 1.1 + Math.sin(t * 2.3) * 0.5;

    ctx.save();
    ctx.translate(0, shake);

    /* sky */
    var g = ctx.createLinearGradient(0, 0, 0, horizon);
    g.addColorStop(0, rgb(s.top));
    g.addColorStop(1, rgb(s.bot));
    ctx.fillStyle = g;
    ctx.fillRect(-4, -20, W + 8, horizon + 22);

    /* stars */
    var starA = clamp01(1 - p * 9) * 0.9 + clamp01((p - 0.78) * 5) * 0.95;
    if (starA > 0.01) {
      for (var i = 0; i < stars.length; i++) {
        var st = stars[i];
        var tw = 0.55 + 0.45 * Math.sin(t * 1.6 + st.tw);
        ctx.globalAlpha = starA * tw;
        ctx.fillStyle = '#fff';
        ctx.fillRect(st.x * W, st.y * horizon, st.s, st.s);
      }
      ctx.globalAlpha = 1;
    }

    /* sun / moon arc */
    var sunT = clamp01((p - 0.05) / 0.86);
    var ang = sunT * Math.PI;
    var sx = W * (0.22 + sunT * 0.56);
    var sy = horizon - Math.sin(ang) * H * 0.42;
    var isMoon = p > 0.8;
    var sunCol = isMoon ? [226, 232, 246] : [255, lerp(150, 226, clamp01(sunT * 1.6)), lerp(120, 190, clamp01(sunT * 1.6))];
    var sunR = (isMoon ? 22 : 30) * push;

    var halo = ctx.createRadialGradient(sx, sy, 0, sx, sy, sunR * 11);
    halo.addColorStop(0, rgb(sunCol, isMoon ? 0.34 : 0.5));
    halo.addColorStop(0.25, rgb(sunCol, 0.16));
    halo.addColorStop(1, rgb(sunCol, 0));
    ctx.fillStyle = halo;
    ctx.fillRect(sx - sunR * 11, sy - sunR * 11, sunR * 22, sunR * 22);

    ctx.beginPath();
    ctx.arc(sx, sy, sunR, 0, Math.PI * 2);
    ctx.fillStyle = rgb(sunCol, 0.94);
    ctx.fill();

    /* ridges — three depths, parallax with the push */
    function ridgeLine(data, amp, base, col, off) {
      ctx.beginPath();
      ctx.moveTo(-4, H + 10);
      for (var k = 0; k <= N; k++) {
        var idx = Math.min(N - 1, k);
        var x = (k / N) * (W + 8) - 4;
        var y = base - data[idx] * amp;
        ctx.lineTo(x + off, y);
      }
      ctx.lineTo(W + 4, H + 10);
      ctx.closePath();
      ctx.fillStyle = col;
      ctx.fill();
    }
    var dark = 1 - clamp01(p * 1.6) * 0.35;
    var fogA = clamp01(1 - Math.abs(p - 0.45) * 3.4);
    ridgeLine(R1, H * 0.16, horizon + 4, 'rgba(' + (18 * dark | 0) + ',' + (18 * dark | 0) + ',' + (28 * dark | 0) + ',.92)', -p * 26);
    ridgeLine(R2, H * 0.11, horizon + 12, 'rgba(' + (12 * dark | 0) + ',' + (13 * dark | 0) + ',' + (20 * dark | 0) + ',.95)', -p * 52);

    /* ground — reflective flat */
    var gg = ctx.createLinearGradient(0, horizon, 0, H);
    gg.addColorStop(0, rgb([s.bot[0] * 0.62, s.bot[1] * 0.58, s.bot[2] * 0.66]));
    gg.addColorStop(1, rgb([s.top[0] * 0.28 + 4, s.top[1] * 0.28 + 4, s.top[2] * 0.3 + 6]));
    ctx.fillStyle = gg;
    ctx.fillRect(-4, horizon, W + 8, H - horizon + 20);

    /* light streak on the flat, converging on the sun */
    var sg = ctx.createLinearGradient(0, horizon, 0, H);
    sg.addColorStop(0, rgb(sunCol, isMoon ? 0.2 : 0.34));
    sg.addColorStop(1, rgb(sunCol, 0));
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(sx - sunR * 0.7, horizon);
    ctx.lineTo(sx + sunR * 0.7, horizon);
    ctx.lineTo(sx + W * 0.22, H + 10);
    ctx.lineTo(sx - W * 0.22, H + 10);
    ctx.closePath();
    ctx.fill();

    /* perspective grain lines */
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.03 + fogA * 0.03) + ')';
    ctx.lineWidth = 1;
    for (var l = 0; l < 9; l++) {
      var ly = horizon + Math.pow(l / 9, 2.1) * (H - horizon);
      ctx.beginPath();
      ctx.moveTo(0, ly);
      ctx.lineTo(W, ly);
      ctx.stroke();
    }

    /* third ridge in front of the ground for depth */
    ridgeLine(R3, H * 0.05, H * 0.94, 'rgba(4,4,8,.96)', -p * 120);

    /* the traveller */
    var figT = clamp01((p - 0.3) / 0.42);
    if (figT > 0.001) {
      var fh = H * (0.028 + figT * 0.085);
      var fx = W * (0.44 + figT * 0.06) + Math.sin(t * 1.4) * 1.2;
      var fy = horizon + (H - horizon) * (0.1 + figT * 0.42);
      ctx.fillStyle = 'rgba(6,6,10,' + (0.72 + figT * 0.24) + ')';
      ctx.beginPath();
      ctx.ellipse(fx, fy - fh * 0.86, fh * 0.11, fh * 0.13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(fx - fh * 0.14, fy);
      ctx.lineTo(fx - fh * 0.07, fy - fh * 0.72);
      ctx.lineTo(fx + fh * 0.07, fy - fh * 0.72);
      ctx.lineTo(fx + fh * 0.14, fy);
      ctx.closePath();
      ctx.fill();
      /* reflection */
      ctx.globalAlpha = 0.16;
      ctx.beginPath();
      ctx.ellipse(fx, fy + fh * 0.14, fh * 0.16, fh * 0.05, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    /* fog bands */
    if (fogA > 0.01) {
      for (var f = 0; f < 4; f++) {
        var fy2 = horizon + f * H * 0.045 + Math.sin(t * 0.4 + f) * 4;
        var fg2 = ctx.createLinearGradient(0, fy2 - H * 0.03, 0, fy2 + H * 0.03);
        fg2.addColorStop(0, 'rgba(255,255,255,0)');
        fg2.addColorStop(0.5, 'rgba(255,240,232,' + (0.1 * fogA) + ')');
        fg2.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = fg2;
        ctx.fillRect(-4, fy2 - H * 0.03, W + 8, H * 0.06);
      }
    }

    /* vignette */
    var vg = ctx.createRadialGradient(W / 2, H * 0.5, Math.min(W, H) * 0.24, W / 2, H * 0.5, Math.max(W, H) * 0.78);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.62)');
    ctx.fillStyle = vg;
    ctx.fillRect(-4, -20, W + 8, H + 40);

    ctx.restore();

    /* film flicker */
    if (!WD.reduced) {
      ctx.fillStyle = 'rgba(255,255,255,' + (Math.random() * 0.014).toFixed(4) + ')';
      ctx.fillRect(0, 0, W, H);
    }
  }

  /* ---------------- furniture ---------------- */
  var DURATION = 160; /* seconds of "film" */
  var lastP = -1, lastFrameIdx = -1;
  function paintFurniture(p) {
    var secs = p * DURATION;
    var mm = Math.floor(secs / 60), ss = Math.floor(secs % 60), ff = Math.floor((secs % 1) * 24);
    var str = ('0' + mm).slice(-2) + ':' + ('0' + ss).slice(-2) + ':' + ('0' + ff).slice(-2);
    if (tcEl && tcEl.textContent !== str) tcEl.textContent = str;
    if (framesEl) framesEl.textContent = String(Math.round(p * 3840)).padStart(5, '0') + ' / 03840';
    var idx = Math.min(scrub.length - 1, Math.floor(p * scrub.length));
    if (idx !== lastFrameIdx) {
      lastFrameIdx = idx;
      for (var i = 0; i < scrub.length; i++) scrub[i].classList.toggle('is-on', i <= idx);
    }
  }

  /* ---------------- loop ---------------- */
  var live = false, raf = 0;
  function loop(now) {
    raf = requestAnimationFrame(loop);
    var sc = WD.sceneOf(section);
    var p = sc ? sc.p : 0;
    var t = now / 1000;
    drawFrame(p, t);
    if (Math.abs(p - lastP) > 0.0008 || (lastP < 0)) { lastP = p; paintFurniture(p); }
  }
  function start() { if (!raf) { resize(); raf = requestAnimationFrame(loop); } }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

  window.addEventListener('resize', function () { if (live) { resize(); } });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      live = es[0].isIntersecting;
      if (live) { lastP = -1; start(); } else stop();
    }, { rootMargin: '250px' }).observe(section);
  } else {
    live = true; start();
  }
})();
