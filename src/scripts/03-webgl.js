/* =====================================================================
   WEB DESIGNER — 03 · WEBGL SCENE (experience 09 · 3D)
   A hand-written WebGL renderer: shaded icosphere, wireframe shell,
   orbiting torus and a depth particle field. The camera dollies with
   scroll and the object can be dragged. Lazily initialised, and it
   only renders while its section is on screen.
   ===================================================================== */
(function () {
  'use strict';
  var WD = window.WD;
  var section = document.querySelector('.exp--3d');
  if (!section) return;
  var canvas = section.querySelector('.td-canvas');
  var space = section.querySelector('.td-space');
  if (!canvas) return;

  /* ---------------- linear algebra ---------------- */
  function m4() { return new Float32Array(16); }
  function ident(o) { o.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); return o; }
  function perspective(o, fovy, aspect, near, far) {
    var f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
    o[0] = f / aspect; o[1] = 0; o[2] = 0; o[3] = 0;
    o[4] = 0; o[5] = f; o[6] = 0; o[7] = 0;
    o[8] = 0; o[9] = 0; o[10] = (far + near) * nf; o[11] = -1;
    o[12] = 0; o[13] = 0; o[14] = 2 * far * near * nf; o[15] = 0;
    return o;
  }
  function lookAt(o, ex, ey, ez, cx, cy, cz) {
    var zx = ex - cx, zy = ey - cy, zz = ez - cz;
    var l = Math.hypot(zx, zy, zz) || 1; zx /= l; zy /= l; zz /= l;
    /* right = normalise(cross(up, z)) with up = (0,1,0) */
    var xx = zz, xy = 0, xz = -zx;
    l = Math.hypot(xx, xy, xz) || 1; xx /= l; xy /= l; xz /= l;
    var yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    o[0] = xx; o[1] = yx; o[2] = zx; o[3] = 0;
    o[4] = xy; o[5] = yy; o[6] = zy; o[7] = 0;
    o[8] = xz; o[9] = yz; o[10] = zz; o[11] = 0;
    o[12] = -(xx * ex + xy * ey + xz * ez);
    o[13] = -(yx * ex + yy * ey + yz * ez);
    o[14] = -(zx * ex + zy * ey + zz * ez);
    o[15] = 1;
    return o;
  }
  function mul(o, a, b) {
    for (var c = 0; c < 4; c++) {
      var b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3];
      o[c * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
      o[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
      o[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
      o[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
    }
    return o;
  }
  function rotY(o, a) {
    var c = Math.cos(a), s = Math.sin(a);
    ident(o); o[0] = c; o[2] = -s; o[8] = s; o[10] = c; return o;
  }
  function rotX(o, a) {
    var c = Math.cos(a), s = Math.sin(a);
    ident(o); o[5] = c; o[6] = s; o[9] = -s; o[10] = c; return o;
  }

  /* ---------------- geometry ---------------- */
  function icosphere(sub) {
    var t = (1 + Math.sqrt(5)) / 2;
    var v = [
      [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
      [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
      [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]
    ].map(function (p) { var l = Math.hypot(p[0], p[1], p[2]); return [p[0] / l, p[1] / l, p[2] / l]; });
    var f = [
      [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
      [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
      [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
      [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]
    ];
    var cache = {};
    function mid(a, b) {
      var k = a < b ? a + '_' + b : b + '_' + a;
      if (cache[k] !== undefined) return cache[k];
      var p = [(v[a][0] + v[b][0]) / 2, (v[a][1] + v[b][1]) / 2, (v[a][2] + v[b][2]) / 2];
      var l = Math.hypot(p[0], p[1], p[2]);
      v.push([p[0] / l, p[1] / l, p[2] / l]);
      return (cache[k] = v.length - 1);
    }
    for (var s = 0; s < sub; s++) {
      var nf = [];
      cache = {};
      for (var i = 0; i < f.length; i++) {
        var a = f[i][0], b = f[i][1], c = f[i][2];
        var ab = mid(a, b), bc = mid(b, c), ca = mid(c, a);
        nf.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
      }
      f = nf;
    }
    return { verts: v, faces: f };
  }

  /* displace the sphere into an organic, faceted body */
  function shellData(sub, amp, freq) {
    var g = icosphere(sub);
    var pos = [], nor = [];
    function disp(p) {
      var n = 1 + amp * (
        Math.sin(p[0] * freq) * Math.cos(p[1] * freq * 1.3) +
        Math.sin(p[2] * freq * .8 + 1.7) * .6
      );
      return [p[0] * n, p[1] * n, p[2] * n];
    }
    for (var i = 0; i < g.faces.length; i++) {
      var f = g.faces[i];
      var a = disp(g.verts[f[0]]), b = disp(g.verts[f[1]]), c = disp(g.verts[f[2]]);
      var ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      var vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      var l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
      [a, b, c].forEach(function (p) { pos.push(p[0], p[1], p[2]); nor.push(nx, ny, nz); });
    }
    return { pos: new Float32Array(pos), nor: new Float32Array(nor), count: pos.length / 3 };
  }

  function wireFromShell(sub, amp, freq) {
    var g = icosphere(sub);
    var out = [], seen = {};
    function disp(p) {
      var n = 1 + amp * (
        Math.sin(p[0] * freq) * Math.cos(p[1] * freq * 1.3) +
        Math.sin(p[2] * freq * .8 + 1.7) * .6
      );
      return [p[0] * n * 1.012, p[1] * n * 1.012, p[2] * n * 1.012];
    }
    for (var i = 0; i < g.faces.length; i++) {
      var f = g.faces[i];
      for (var k = 0; k < 3; k++) {
        var a = f[k], b = f[(k + 1) % 3];
        var key = a < b ? a + '_' + b : b + '_' + a;
        if (seen[key]) continue;
        seen[key] = 1;
        var pa = disp(g.verts[a]), pb = disp(g.verts[b]);
        out.push(pa[0], pa[1], pa[2], pb[0], pb[1], pb[2]);
      }
    }
    return new Float32Array(out);
  }

  function torus(R, r, seg, ring) {
    var out = [];
    for (var i = 0; i < seg; i++) {
      for (var j = 0; j < ring; j++) {
        var u = i / seg * Math.PI * 2, v = j / ring * Math.PI * 2;
        var u2 = (i + 1) / seg * Math.PI * 2, v2 = (j + 1) / ring * Math.PI * 2;
        function P(uu, vv) {
          return [(R + r * Math.cos(vv)) * Math.cos(uu), r * Math.sin(vv), (R + r * Math.cos(vv)) * Math.sin(uu)];
        }
        var a = P(u, v), b = P(u2, v), c = P(u, v2);
        out.push(a[0], a[1], a[2], b[0], b[1], b[2]);
        out.push(a[0], a[1], a[2], c[0], c[1], c[2]);
      }
    }
    return new Float32Array(out);
  }

  function points(n, spread) {
    var out = new Float32Array(n * 3);
    for (var i = 0; i < n; i++) {
      var r = spread * (0.35 + Math.random() * 0.65);
      var th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
      out[i * 3] = r * Math.sin(ph) * Math.cos(th);
      out[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th) * 0.7;
      out[i * 3 + 2] = r * Math.cos(ph);
    }
    return out;
  }

  /* ---------------- gl boot ---------------- */
  var gl = null;
  try {
    gl = canvas.getContext('webgl', { antialias: true, alpha: true, powerPreference: 'high-performance' }) ||
         canvas.getContext('experimental-webgl', { antialias: true, alpha: true });
  } catch (e) { gl = null; }
  if (!gl) { canvas.style.display = 'none'; return; }

  function sh(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
    return s;
  }
  function prog(vs, fs) {
    var p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(p)); return null; }
    return p;
  }

  var VS_MESH = [
    'attribute vec3 aPos; attribute vec3 aNor;',
    'uniform mat4 uProj, uView, uModel;',
    'varying vec3 vN; varying vec3 vP;',
    'void main(){',
    '  vec4 wp = uModel * vec4(aPos, 1.0);',
    '  vP = wp.xyz;',
    '  vN = normalize(mat3(uModel) * aNor);',
    '  gl_Position = uProj * uView * wp;',
    '}'
  ].join('\n');

  var FS_MESH = [
    'precision mediump float;',
    'varying vec3 vN; varying vec3 vP;',
    'uniform vec3 uColA, uColB, uEye; uniform float uOp;',
    'void main(){',
    '  vec3 N = normalize(vN);',
    '  vec3 L1 = normalize(vec3(0.55, 0.85, 0.6));',
    '  vec3 L2 = normalize(vec3(-0.75, -0.25, 0.35));',
    '  float d1 = max(dot(N, L1), 0.0);',
    '  float d2 = max(dot(N, L2), 0.0);',
    '  vec3 V = normalize(uEye - vP);',
    '  float rim = pow(1.0 - max(dot(N, V), 0.0), 2.6);',
    '  vec3 c = uColA * (0.10 + d1 * 0.9) + uColB * d2 * 0.55 + vec3(0.43, 0.89, 1.0) * rim * 0.85;',
    '  gl_FragColor = vec4(c, uOp);',
    '}'
  ].join('\n');

  var VS_LINE = [
    'attribute vec3 aPos;',
    'uniform mat4 uProj, uView, uModel;',
    'void main(){ gl_Position = uProj * uView * uModel * vec4(aPos, 1.0); }'
  ].join('\n');

  var FS_LINE = [
    'precision mediump float; uniform vec4 uCol;',
    'void main(){ gl_FragColor = uCol; }'
  ].join('\n');

  var VS_PT = [
    'attribute vec3 aPos; uniform mat4 uProj, uView, uModel; uniform float uSize;',
    'varying float vD;',
    'void main(){',
    '  vec4 mv = uView * uModel * vec4(aPos, 1.0);',
    '  vD = -mv.z;',
    '  gl_PointSize = uSize * (14.0 / max(vD, 0.6));',
    '  gl_Position = uProj * mv;',
    '}'
  ].join('\n');

  var FS_PT = [
    'precision mediump float; uniform vec3 uCol; varying float vD;',
    'void main(){',
    '  vec2 d = gl_PointCoord - vec2(0.5);',
    '  float a = smoothstep(0.5, 0.06, length(d));',
    '  gl_FragColor = vec4(uCol, a * clamp(1.6 - vD * 0.07, 0.0, 1.0) * 0.9);',
    '}'
  ].join('\n');

  var pMesh = prog(VS_MESH, FS_MESH);
  var pLine = prog(VS_LINE, FS_LINE);
  var pPt = prog(VS_PT, FS_PT);
  if (!pMesh || !pLine || !pPt) { canvas.style.display = 'none'; return; }

  var shell = shellData(2, 0.14, 3.1);
  var wire = wireFromShell(2, 0.14, 3.1);
  var ring = torus(2.15, 0.055, 44, 12);
  var dust = points(WD.coarse ? 320 : 700, 9);

  function buf(data) {
    var b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    return b;
  }
  var bPos = buf(shell.pos), bNor = buf(shell.nor), bWire = buf(wire), bRing = buf(ring), bDust = buf(dust);

  /* ---------------- sizing ---------------- */
  var W = 1, H = 1, dpr = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, WD.coarse ? 1.5 : 2);
    W = canvas.clientWidth || window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.max(1, Math.floor(W * dpr));
    canvas.height = Math.max(1, Math.floor(H * dpr));
  }
  resize();
  window.addEventListener('resize', function () { if (live) resize(); });

  /* ---------------- interaction ---------------- */
  var dragX = 0, dragY = 0, velX = 0, velY = 0, dragging = false, lx = 0, ly = 0;
  canvas.addEventListener('pointerdown', function (e) {
    dragging = true; lx = e.clientX; ly = e.clientY;
    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = 'grabbing';
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    velX += (e.clientX - lx) * 0.0055;
    velY += (e.clientY - ly) * 0.0042;
    lx = e.clientX; ly = e.clientY;
  });
  function endDrag() { dragging = false; canvas.style.cursor = 'grab'; }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('pointerleave', endDrag);
  if (!WD.coarse) canvas.style.cursor = 'grab';

  /* ---------------- render loop ---------------- */
  var live = false, started = false, raf = 0, t0 = performance.now();
  var proj = m4(), view = m4(), model = m4(), tmpA = m4(), tmpB = m4();
  var fpsEl = document.getElementById('tdFps'), fpsFrames = 0, fpsMark = 0;

  function bindAttr(p, name, buffer, size) {
    var loc = gl.getAttribLocation(p, name);
    if (loc < 0) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
  }

  function draw(now) {
    raf = requestAnimationFrame(draw);
    var t = (now - t0) / 1000;
    var sc = WD.sceneOf(section);
    var p = sc ? sc.p : 0;

    fpsFrames++;
    if (now - fpsMark > 600) {
      if (fpsEl && fpsMark) fpsEl.textContent = Math.round(fpsFrames * 1000 / (now - fpsMark)) + ' fps';
      fpsMark = now;
      fpsFrames = 0;
    }

    dragX += velX; dragY += velY;
    velX *= 0.93; velY *= 0.93;
    dragY = Math.max(-0.9, Math.min(0.9, dragY));

    var spin = WD.reduced ? 0 : t * 0.16;
    var mx = (WD.pointer.nx - 0.5), my = (WD.pointer.ny - 0.5);

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    perspective(proj, 0.9, W / H, 0.1, 120);
    var camZ = 7.6 - p * 4.4;
    var camX = mx * 1.5 + Math.sin(t * 0.12) * 0.3;
    var camY = -my * 1.1 + p * 0.9;
    lookAt(view, camX, camY, camZ, 0, 0, 0);

    /* --- shaded body --- */
    gl.useProgram(pMesh);
    gl.uniformMatrix4fv(gl.getUniformLocation(pMesh, 'uProj'), false, proj);
    gl.uniformMatrix4fv(gl.getUniformLocation(pMesh, 'uView'), false, view);
    rotY(tmpA, spin + dragX);
    rotX(tmpB, 0.42 + dragY + p * 0.5);
    mul(model, tmpB, tmpA);
    gl.uniformMatrix4fv(gl.getUniformLocation(pMesh, 'uModel'), false, model);
    gl.uniform3f(gl.getUniformLocation(pMesh, 'uEye'), camX, camY, camZ);
    gl.uniform3f(gl.getUniformLocation(pMesh, 'uColA'), 0.09, 0.14, 0.30);
    gl.uniform3f(gl.getUniformLocation(pMesh, 'uColB'), 0.36, 0.30, 0.78);
    gl.uniform1f(gl.getUniformLocation(pMesh, 'uOp'), 1);
    bindAttr(pMesh, 'aPos', bPos, 3);
    bindAttr(pMesh, 'aNor', bNor, 3);
    gl.drawArrays(gl.TRIANGLES, 0, shell.count);

    /* --- wireframe shell --- */
    gl.useProgram(pLine);
    gl.uniformMatrix4fv(gl.getUniformLocation(pLine, 'uProj'), false, proj);
    gl.uniformMatrix4fv(gl.getUniformLocation(pLine, 'uView'), false, view);
    gl.uniformMatrix4fv(gl.getUniformLocation(pLine, 'uModel'), false, model);
    gl.uniform4f(gl.getUniformLocation(pLine, 'uCol'), 0.44, 0.89, 1, 0.34);
    bindAttr(pLine, 'aPos', bWire, 3);
    gl.drawArrays(gl.LINES, 0, wire.length / 3);

    /* --- orbit ring --- */
    rotY(tmpA, -spin * 1.9 + dragX * 0.6);
    rotX(tmpB, 1.15 + dragY * 0.5 + Math.sin(t * 0.2) * 0.12);
    mul(model, tmpB, tmpA);
    gl.uniformMatrix4fv(gl.getUniformLocation(pLine, 'uModel'), false, model);
    gl.uniform4f(gl.getUniformLocation(pLine, 'uCol'), 0.62, 0.55, 1, 0.4);
    bindAttr(pLine, 'aPos', bRing, 3);
    gl.drawArrays(gl.LINES, 0, ring.length / 3);

    /* --- dust --- */
    gl.depthMask(false);
    gl.useProgram(pPt);
    gl.uniformMatrix4fv(gl.getUniformLocation(pPt, 'uProj'), false, proj);
    gl.uniformMatrix4fv(gl.getUniformLocation(pPt, 'uView'), false, view);
    rotY(tmpA, spin * 0.25 + dragX * 0.2);
    gl.uniformMatrix4fv(gl.getUniformLocation(pPt, 'uModel'), false, tmpA);
    gl.uniform1f(gl.getUniformLocation(pPt, 'uSize'), WD.coarse ? 5 : 7);
    gl.uniform3f(gl.getUniformLocation(pPt, 'uCol'), 0.55, 0.86, 1);
    bindAttr(pPt, 'aPos', bDust, 3);
    gl.drawArrays(gl.POINTS, 0, dust.length / 3);
    gl.depthMask(true);

    /* CSS depth layers follow the same pointer */
    if (space) {
      space.style.setProperty('--ry', (mx * 9 + dragX * 6).toFixed(2) + 'deg');
      space.style.setProperty('--rx', (-my * 6 + dragY * 4).toFixed(2) + 'deg');
    }
  }

  function start() {
    if (started) return;
    started = true;
    canvas.classList.add('is-live');
  }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      var on = es[0].isIntersecting;
      live = on;
      if (on) { start(); resize(); if (!raf) { t0 = performance.now(); raf = requestAnimationFrame(draw); } }
      else { stop(); }
    }, { rootMargin: '300px' }).observe(section);
  } else {
    live = true;
    start(); resize(); raf = requestAnimationFrame(draw);
  }
})();
