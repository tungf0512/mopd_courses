/* Scenes in space. A scene describes what is there (balls, boxes, rods, surfaces, words, grips) on every frame;
   three.js draws it. One renderer serves every picture of the page, because browsers allow only a few WebGL
   contexts: each frame is rendered once, then copied to the canvas of its own stage.
   Axes: x to the right, y away from the reader, z up. three.js loads when the first scene comes near the screen. */
const THREE_FILE_V5 = null;
const SPACE_V5 = (() => {
  const W = 400, H = 300, FOV = 30, K = ANIM_V5.kit, e = ANIM_V5.esc, D = Math.PI / 180;
  const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), unit = a => { const n = len(a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const lerp = (a, b, u) => [K.mix(a[0], b[0], u), K.mix(a[1], b[1], u), K.mix(a[2], b[2], u)];

  /* ---------- what a scene can say: plain records, so tests can read a frame without drawing it ---------- */
  const minus = s => String(s).replace(/(^|[\s(=])-(?=\d)/g, '$1−');
  function words(now = 0) {
    const out = [];
    const w = {out, now, lerp, add, sub, len, unit, cross, dot,
      ball(p, r, c, o = {}) { out.push({t: 'ball', p, r, c, ...o}); },
      box(p, size, c, o = {}) { out.push({t: 'box', p, size, c, ...o}); },
      rod(a, b, r, c, o = {}) { out.push({t: 'rod', a, b, r, c, ...o}); },
      cone(a, b, r, c, o = {}) { out.push({t: 'cone', a, b, r, c, ...o}); },
      arrow(a, b, c, o = {}) { const n = len(sub(b, a)); if (n < 1e-6) return; const r = o.r || .035, h = Math.min(n * .6, o.head || r * 6), m = lerp(b, a, h / n); w.rod(a, m, r, c, {...o, r}); w.cone(m, b, r * 2.6, c, {...o, r: r * 2.6}); },
      line(pts, c, o = {}) { const r = o.r || .025; for (let i = 1; i < pts.length; i++) if (!o.da || i % 2) w.rod(pts[i - 1], pts[i], r, c, {...o, da: undefined}); if (!o.da && r > .012) for (let i = 1; i < pts.length - 1; i++) out.push({t: 'ball', p: pts[i], r, c, o: o.o, flat: 1}); },
      dash(a, b, c, o = {}) { const n = Math.max(2, Math.round(len(sub(b, a)) / (o.gap || .16))); for (let i = 0; i < n; i++) w.rod(lerp(a, b, i / n), lerp(a, b, (i + .55) / n), o.r || .02, c, o); },
      /* fn(u, v) with u, v in 0..1 gives a point; the colour runs from c to c2 with height, or with `shade(u, v)` in 0..1. */
      skin(fn, o = {}) { const n = o.n || 32, [nx, ny] = Array.isArray(n) ? n : [n, n]; const P = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) P.push(fn(i / nx, j / ny)); const S = o.shade ? P.map((_, q) => o.shade((q % (nx + 1)) / nx, Math.floor(q / (nx + 1)) / ny)) : null; out.push({t: 'skin', P, nx, ny, S, c: 'b', wire: 4, ...o, shade: undefined}); },
      surf(f, o = {}) { const [a, b] = o.x || [-1, 1], [c, d] = o.y || [-1, 1]; w.skin((u, v) => { const x = K.mix(a, b, u), y = K.mix(c, d, v); return [x, y, f(x, y)]; }, o); },
      sheet(p, u, v, c, o = {}) { w.skin((a, b) => add(add(p, u, a), v, b), {n: 1, wire: 0, c, ...o}); },
      disc(p, r, n, c, o = {}) { const z = unit(n), a = unit(cross(z, Math.abs(z[2]) < .9 ? [0, 0, 1] : [1, 0, 0])), b = cross(z, a); w.skin((u, v) => add(add(p, a, r * v * Math.cos(u * 2 * Math.PI)), b, r * v * Math.sin(u * 2 * Math.PI)), {n: [48, 1], wire: 0, c, ...o}); },
      ring(p, r, n, c, o = {}) { const z = unit(n), a = unit(cross(z, Math.abs(z[2]) < .9 ? [0, 0, 1] : [1, 0, 0])), b = cross(z, a), m = o.m || 48; w.line(K.seq(m + 1, i => add(add(p, a, r * Math.cos(i / m * 2 * Math.PI)), b, r * Math.sin(i / m * 2 * Math.PI))), c, o); },
      grid(o = {}) { const [a, b] = o.x || [-2, 2], [c, d] = o.y || [-2, 2], z = o.z || 0, s = o.step || .5, r = o.r || .006; for (let x = a; x <= b + 1e-9; x += s) w.rod([x, c, z], [x, d, z], r, 'l', {o: o.o ?? 1, soft: 1}); for (let y = c; y <= d + 1e-9; y += s) w.rod([a, y, z], [b, y, z], r, 'l', {o: o.o ?? 1, soft: 1}); },
      axes(o = {}) { const at = o.at || [0, 0, 0]; for (const [i, k] of ['x', 'y', 'z'].entries()) if (o[k]) { const [a, b, name] = o[k], p = [...at], q = [...at]; p[i] = a; q[i] = b; w.arrow(p, q, 'd', {r: .014, head: .13}); if (name) { const t = [...q]; t[i] += (b - a) * .06; w.text(t, name, {c: 'd'}); } } },
      text(p, s, o = {}) { out.push({t: 'text', p, s: minus(s), c: 't', z: 13, ...o}); },
      hud(x, y, s, o = {}) { out.push({t: 'hud', x, y, s: minus(s), c: 't', z: 13, ...o}); },
      /* A thing the reader can take hold of. move: 'floor' (x, y), 'wall' (facing the reader), 'x', 'y', 'z', or a direction. */
      grip(id, p, o = {}) { out.push({t: 'grip', id, p, c: 'o', r: .12, move: 'floor', ...o}); w.ball(p, o.r || .12, o.c || 'o', {tip: o.tip}); }};
    return w;
  }
  const COLORS = {b: '--halo', g: '--ok', o: '--mimo', r: '--dsk', p: '--kimi', t: '--text', d: '--text-dim', l: '--line', s: '--surface', s2: '--surface-2', s3: '--surface-3'};

  /* ---------- camera ---------- */
  function look(view, cam, sway = 0) {
    const v = {at: [0, 0, 0], span: 4, yaw: -28, pitch: 24, ...view}, yaw = (v.yaw + cam.yaw + sway) * D, pitch = K.clamp(v.pitch + cam.pitch, -8, 88) * D, span = v.span / cam.zoom;
    const far = span / 2 / Math.tan(FOV / 2 * D), eye = add(v.at, [Math.sin(yaw) * Math.cos(pitch), -Math.cos(yaw) * Math.cos(pitch), Math.sin(pitch)], far);
    const f = unit(sub(v.at, eye)), r = [Math.cos(yaw), Math.sin(yaw), 0], u = cross(r, f), F = H / 2 / Math.tan(FOV / 2 * D);
    return {eye, at: v.at, span, far, r, u, f, floor: v.floor,
      put(p) { const d = sub(p, eye), z = Math.max(1e-3, dot(d, f)); return [W / 2 + dot(d, r) / z * F, H / 2 - dot(d, u) / z * F, z, F / z]; },
      ray(x, y) { return unit(add(add([f[0] * F, f[1] * F, f[2] * F], r, x - W / 2), u, H / 2 - y)); }};
  }
  /* Where the pointer is, for a grip that moves on a plane or along a line. */
  function reach(c, p, move, x, y) {
    const d = c.ray(x, y), axis = {x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1]}[move] || (Array.isArray(move) ? unit(move) : null);
    if (axis) { const m = sub(p, c.eye), b = dot(axis, d), q = 1 - b * b; if (q < 1e-3) return p; return add(p, axis, (b * dot(m, d) - dot(m, axis)) / q); }
    const n = move === 'wall' ? unit([c.f[0], c.f[1], 0]) : [0, 0, 1], k = dot(n, d);
    if (Math.abs(k) < .03) return p;
    const t = dot(sub(p, c.eye), n) / k; return t > 0 ? add(c.eye, d, t) : p;
  }

  /* ---------- drawing ---------- */
  let T = null, loading = null, gl, scene, camera, sun, shade, batch, pool, skins, used;
  const CAP = 6000;
  function ready() {
    if (T) return Promise.resolve();
    if (!loading) loading = new Promise((done, fail) => {
      const start = () => { try { setup(); done(); } catch (err) { fail(err); } }, inside = document.getElementById('three-v5');
      if (window.THREE_V5) start();
      else if (inside) { const s = document.createElement('script'); s.textContent = inside.textContent; document.head.append(s); start(); }
      else if (THREE_FILE_V5) loadFile(THREE_FILE_V5).then(start, fail); else fail(new Error('three.js is not here'));
    }).catch(err => { loading = null; throw err; });
    return loading;
  }
  function setup() {
    const B = window.THREE_V5; gl = new B.WebGLRenderer({antialias: true, alpha: true}); gl.setPixelRatio(1); gl.shadowMap.enabled = true; gl.shadowMap.type = B.PCFShadowMap;
    gl.domElement.addEventListener('webglcontextlost', ev => ev.preventDefault());
    gl.domElement.addEventListener('webglcontextrestored', () => stages.forEach(s => s.paint()));
    scene = new B.Scene(); camera = new B.PerspectiveCamera(FOV, W / H, .1, 200); camera.up.set(0, 0, 1);
    scene.add(new B.HemisphereLight(0xffffff, 0xc3cce2, 2.45)); sun = new B.DirectionalLight(0xffffff, 1.9); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; sun.shadow.radius = 5; scene.add(sun, sun.target);
    shade = new B.Mesh(new B.PlaneGeometry(1, 1), new B.ShadowMaterial({opacity: .15})); shade.receiveShadow = true; scene.add(shade);
    const rough = {roughness: .5, metalness: .02}, shapes = {ball: new B.SphereGeometry(1, 28, 18), box: new B.BoxGeometry(1, 1, 1), rod: new B.CylinderGeometry(1, 1, 1, 16), cone: new B.ConeGeometry(1, 1, 24)};
    batch = {}; pool = {};
    for (const k in shapes) {
      const m = batch[k] = new B.InstancedMesh(shapes[k], new B.MeshStandardMaterial(rough), CAP); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.count = 0; m.setColorAt(0, new B.Color(1, 1, 1)); scene.add(m);
      pool[k] = {n: 0, list: [], make: () => { const x = new B.Mesh(shapes[k], new B.MeshStandardMaterial({...rough, transparent: true, depthWrite: false})); x.matrixAutoUpdate = false; scene.add(x); return x; }};
    }
    skins = {n: 0, list: []}; T = B;
  }
  const M = {};
  function frame(list, c, col) {
    const ground = c.floor ?? Math.min(...list.map(o => (o.p || o.a || (o.P && o.P[0]) || [0, 0, 1e9])[2]));
    const B = T; if (!M.m) Object.assign(M, {m: new B.Matrix4(), q: new B.Quaternion(), p: new B.Vector3(), s: new B.Vector3(), up: new B.Vector3(0, 1, 0), d: new B.Vector3(), c: new B.Color()});
    for (const k in batch) { batch[k].count = 0; pool[k].n = 0; } skins.n = 0;
    const paint = (name, k = 1) => { const x = Array.isArray(name) ? name : col[name] || col.b; return M.c.setRGB(x[0] / 255 * k, x[1] / 255 * k, x[2] / 255 * k, B.SRGBColorSpace); };
    const mid = o => o.p || (o.a ? lerp(o.a, o.b, .5) : o.P[(o.P.length - 1) >> 1]), rank = o => { if (o.P && o.P.every(p => Math.abs(p[2] - o.P[0][2]) < .02) && o.P[0][2] <= ground + .06) return -1e5; return -len(sub(mid(o), c.eye)) * 100; };
    const put = (kind, o) => {
      M.m.compose(M.p, M.q, M.s); const a = o.o ?? 1; if (a <= .004) return;
      if (a > .985) { const b = batch[kind]; if (b.count >= CAP) return; b.setMatrixAt(b.count, M.m); b.setColorAt(b.count, paint(o.c, o.dim)); b.count++; return; }
      const q = pool[kind], x = q.list[q.n] || (q.list[q.n] = q.make()); q.n++; x.visible = true; x.renderOrder = rank(o); x.matrix.copy(M.m); x.material.opacity = a; x.material.color.copy(paint(o.c, o.dim)); x.castShadow = a > .5 && !o.soft;
    };
    const along = (a, b, r) => { M.d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const n = M.d.length(); if (n < 1e-7) return false; M.q.setFromUnitVectors(M.up, M.d.divideScalar(n)); M.p.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); M.s.set(r, n, r); return true; };
    for (const o of list) {
      if (o.t === 'ball') { if (o.r <= 0) continue; M.p.set(...o.p); M.q.identity(); M.s.set(o.r, o.r, o.r); put('ball', o); }
      else if (o.t === 'box') { M.p.set(...o.p); M.q.identity(); if (o.spin) { M.q.setFromAxisAngle(M.d.set(0, 0, 1), o.spin); } M.s.set(...o.size.map(x => Math.max(1e-4, Math.abs(x)))); put('box', o); }
      else if (o.t === 'rod') { if (along(o.a, o.b, o.r)) put('rod', o); }
      else if (o.t === 'cone') { if (along(o.a, o.b, o.r)) put('cone', o); }
      else if (o.t === 'skin') skin(o, paint, rank(o));
    }
    for (const k in batch) { const b = batch[k]; for (const [a, n] of [[b.instanceMatrix, 16], [b.instanceColor, 3]]) { a.clearUpdateRanges(); a.addUpdateRange(0, b.count * n); a.needsUpdate = b.count > 0; } pool[k].list.forEach((x, i) => { if (i >= pool[k].n) x.visible = false; }); }
    skins.list.forEach((x, i) => { x.mesh.visible = i < skins.n; x.wire.visible = i < skins.n && x.wired; });
    camera.position.set(...c.eye); camera.near = c.far / 20; camera.far = c.far * 6; camera.updateProjectionMatrix(); camera.lookAt(...c.at);
    const s = c.span; sun.position.set(c.at[0] - s * .55, c.at[1] - s * .75, c.at[2] + s * 1.5); sun.target.position.set(...c.at); sun.target.updateMatrixWorld();
    const q = sun.shadow.camera; q.left = q.bottom = -s; q.right = q.top = s; q.near = .1; q.far = s * 5; q.updateProjectionMatrix();
    shade.visible = c.floor !== undefined && c.floor !== null; if (shade.visible) { shade.position.set(c.at[0], c.at[1], c.floor); shade.scale.set(s * 4, s * 4, 1); }
  }
  function skin(o, paint, order) {
    const B = T, need = (o.nx + 1) * (o.ny + 1); let x = skins.list[skins.n];
    if (!x) { const mesh = new B.Mesh(new B.BufferGeometry(), new B.MeshStandardMaterial({vertexColors: true, side: B.DoubleSide, roughness: .62, metalness: 0, transparent: true})), wire = new B.LineSegments(new B.BufferGeometry(), new B.LineBasicMaterial({transparent: true, opacity: .3})); mesh.frustumCulled = wire.frustumCulled = false; mesh.receiveShadow = true; scene.add(mesh, wire); x = skins.list[skins.n] = {mesh, wire, key: ''}; }
    skins.n++; const key = o.nx + '/' + o.ny + '/' + o.wire, g = x.mesh.geometry;
    if (x.key !== key) {
      const idx = []; for (let j = 0; j < o.ny; j++) for (let i = 0; i < o.nx; i++) { const a = j * (o.nx + 1) + i, b = a + 1, c = a + o.nx + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
      g.setIndex(idx); g.setAttribute('position', new B.BufferAttribute(new Float32Array(need * 3), 3)); g.setAttribute('color', new B.BufferAttribute(new Float32Array(need * 3), 3)); g.deleteAttribute('normal');
      const line = []; if (o.wire) { for (let j = 0; j <= o.ny; j += o.wire) for (let i = 0; i < o.nx; i++) line.push(j * (o.nx + 1) + i, j * (o.nx + 1) + i + 1); for (let i = 0; i <= o.nx; i += o.wire) for (let j = 0; j < o.ny; j++) line.push(j * (o.nx + 1) + i, (j + 1) * (o.nx + 1) + i); }
      x.wire.geometry.setIndex(line); x.wire.geometry.setAttribute('position', g.getAttribute('position')); x.key = key;
    }
    const pos = g.getAttribute('position'), cl = g.getAttribute('color'); let lo = o.lo ?? Infinity, hi = o.hi ?? -Infinity;
    if (o.lo === undefined || o.hi === undefined) for (const p of o.P) { if (o.lo === undefined) lo = Math.min(lo, p[2]); if (o.hi === undefined) hi = Math.max(hi, p[2]); }
    const c1 = paint(o.c).clone(), c2 = paint(o.c2 || o.c).clone(), mid = c1.clone();
    o.P.forEach((p, i) => { pos.setXYZ(i, p[0], p[1], p[2]); const u = K.clamp(o.S ? o.S[i] : hi > lo ? (p[2] - lo) / (hi - lo) : 0, 0, 1); mid.copy(c1).lerp(c2, u); cl.setXYZ(i, mid.r, mid.g, mid.b); });
    x.mesh.renderOrder = order; x.wire.renderOrder = order + .5; pos.needsUpdate = cl.needsUpdate = true; g.computeVertexNormals();
    const a = o.o ?? .94; x.mesh.material.opacity = a; x.mesh.material.depthWrite = a > .6; x.mesh.castShadow = a > .6; x.wired = !!o.wire; x.wire.material.color.copy(paint('t')); x.wire.material.opacity = .2 * Math.min(1, a * 1.3);
  }

  /* No WebGL, or three.js did not arrive: the same records, drawn far to near on a plain canvas. */
  let plain = false;
  function sketch(ctx, list, c, col) {
    const todo = [], sun = unit([-.55, -.75, 1.5]), ink = (name, k) => `rgb(${(Array.isArray(name) ? name : col[name] || col.b).map(x => Math.min(255, Math.round(x * k))).join(',')})`;
    const face = (P, name, o, both) => { const n = unit(cross(sub(P[1], P[0]), sub(P[2], P[0]))), m = lerp(P[0], P[2], .5), l = dot(n, sun), Q = P.map(c.put); if (!both && dot(n, sub(c.eye, m)) <= 0) return; todo.push([len(sub(m, c.eye)), o, () => { ctx.beginPath(); Q.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); ctx.fillStyle = ctx.strokeStyle = ink(name, .8 + .3 * (both ? Math.abs(l) : l)); ctx.lineWidth = .6; ctx.fill(); ctx.stroke(); }]); };
    for (const x of list) {
      const o = x.o ?? 1; if (o < .02) continue;
      if (x.t === 'ball' && x.r > 0) { const [a, b, , k] = c.put(x.p), r = x.r * k; todo.push([len(sub(x.p, c.eye)), o, () => { const g = ctx.createRadialGradient(a - r * .35, b - r * .4, r * .1, a, b, r); g.addColorStop(0, ink(x.c, 1.25)); g.addColorStop(1, ink(x.c, .72)); ctx.beginPath(); ctx.arc(a, b, r, 0, 7); ctx.fillStyle = g; ctx.fill(); }]); }
      else if (x.t === 'rod') { const p = c.put(x.a), q = c.put(x.b); todo.push([len(sub(lerp(x.a, x.b, .5), c.eye)), o, () => { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.lineCap = 'round'; ctx.lineWidth = Math.max(.7, x.r * (p[3] + q[3])); ctx.strokeStyle = ink(x.c, .95); ctx.stroke(); }]); }
      else if (x.t === 'cone') { const p = c.put(x.a), q = c.put(x.b), n = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, r = x.r * p[3], u = -(q[1] - p[1]) / n * r, v = (q[0] - p[0]) / n * r; todo.push([len(sub(x.a, c.eye)), o, () => { ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(p[0] + u, p[1] + v); ctx.lineTo(p[0] - u, p[1] - v); ctx.closePath(); ctx.fillStyle = ink(x.c, 1); ctx.fill(); }]); }
      else if (x.t === 'box') {
        const s = Math.sin(x.spin || 0), k = Math.cos(x.spin || 0), h = x.size.map(z => Math.abs(z) / 2), at = (i, j, l) => add(x.p, [i * h[0] * k - j * h[1] * s, i * h[0] * s + j * h[1] * k, l * h[2]]);
        for (const f of [[[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]], [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]], [[1, 1, -1], [-1, 1, -1], [-1, 1, 1], [1, 1, 1]], [[-1, 1, -1], [-1, -1, -1], [-1, -1, 1], [-1, 1, 1]], [[-1, 1, -1], [1, 1, -1], [1, -1, -1], [-1, -1, -1]]]) face(f.map(q => at(...q)), x.c, o);
      } else if (x.t === 'skin') {
        const lo = x.lo ?? Math.min(...x.P.map(p => p[2])), hi = x.hi ?? Math.max(...x.P.map(p => p[2])), row = x.nx + 1, rgb = n => Array.isArray(n) ? n : col[n] || col.b, a = rgb(x.c), b = x.c2 ? rgb(x.c2) : a;
        for (let j = 0; j < x.ny; j++) for (let i = 0; i < x.nx; i++) { const q = j * row + i, u = K.clamp(x.S ? x.S[q] : hi > lo ? (x.P[q][2] - lo) / (hi - lo) : 0, 0, 1); face([x.P[q], x.P[q + 1], x.P[q + row + 1], x.P[q + row]], a.map((z, m) => K.mix(z, b[m], u)), x.o ?? .94, true); }
      }
    }
    todo.sort((a, b) => b[0] - a[0]).forEach(([, o, draw]) => { ctx.globalAlpha = o; draw(); }); ctx.globalAlpha = 1;
  }

  /* ---------- a stage on the page ---------- */
  const stages = new Set();
  let dye; // one pixel, to read any CSS colour as numbers
  function palette(node) {
    const st = getComputedStyle(node), out = {}; dye = dye || Object.assign(document.createElement('canvas'), {width: 1, height: 1}).getContext('2d', {willReadFrequently: true});
    const base = st.getPropertyValue('--surface-2').trim() || '#fff';
    for (const k in COLORS) { dye.fillStyle = base; dye.fillRect(0, 0, 1, 1); dye.fillStyle = st.getPropertyValue(COLORS[k]).trim() || base; dye.fillRect(0, 0, 1, 1); out[k] = [...dye.getImageData(0, 0, 1, 1).data].slice(0, 3); }
    out.font = st.fontFamily; return out;
  }
  function stage(el, o) {
    el.classList.add('sp'); el.innerHTML = `<canvas class="sp-c" tabindex="0" role="img" aria-label="${e(o.label)}. Kéo để xoay, phím mũi tên cũng xoay được."></canvas><div class="sp-over"></div><div class="sp-tip" hidden></div><div class="sp-btn"><button type="button" data-sp="in" aria-label="Phóng to">+</button><button type="button" data-sp="out" aria-label="Thu nhỏ">−</button><button type="button" data-sp="home" aria-label="Về góc nhìn ban đầu">⟲</button></div><p class="sp-hint">Kéo để xoay</p>`;
    const canvas = el.querySelector('canvas'), ctx = canvas.getContext('2d'), over = el.querySelector('.sp-over'), tip = el.querySelector('.sp-tip'), cam = o.cam || {yaw: 0, pitch: 0, zoom: 1, touched: false};
    const eyes = []; let near = false, here = false, raf = 0, t0 = 0, eye = null, seenAt = 0, col = null, theme = '', hot = null, list = [], held = null, gone = false;
    const swayAt = now => { if (cam.still || cam.touched || calm() || !t0) return 0; const s = (now - t0) / 1000; return s > 15 ? 0 : 6 * Math.sin(s * 2 * Math.PI / 5) * Math.min(1, s, (15 - s) / 2); };
    const api = {el, cam, paint, get eye() { return eye; }, get list() { return list; }, stop() { gone = true; cancelAnimationFrame(raf); stages.delete(api); eyes.forEach(x => x.disconnect()); }};
    function paint(now = performance.now()) {
      if (!(T || plain) || gone || !el.offsetWidth) return;
      const wide = el.clientWidth, px = Math.min(1240, Math.round(wide * Math.min(2, window.devicePixelRatio || 1))), py = Math.round(px * H / W), scale = px / W;
      if (canvas.width !== px || canvas.height !== py) { canvas.width = px; canvas.height = py; }
      const day = document.documentElement.dataset.theme || ''; if (!col || theme !== day) { col = palette(canvas); theme = day; }
      const w = words(calm() ? 0 : now / 1000); o.draw(w); list = w.out; eye = look(typeof o.view === 'function' ? o.view() : o.view, cam, swayAt(now));
      if (plain) { ctx.setTransform(scale, 0, 0, scale, 0, 0); ctx.clearRect(0, 0, W, H); sketch(ctx, list, eye, col); letters(); grips(); return; }
      if (gl.domElement.width < px || gl.domElement.height < py) gl.setSize(Math.max(px, gl.domElement.width), Math.max(py, gl.domElement.height), false);
      frame(list, eye, col); const full = gl.domElement.height; gl.setViewport(0, 0, px, py); gl.setScissor(0, 0, px, py); gl.setScissorTest(true); gl.render(scene, camera);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, px, py); ctx.drawImage(gl.domElement, 0, full - py, px, py, 0, 0, px, py); ctx.setTransform(scale, 0, 0, scale, 0, 0);
      letters(); grips();
    }
    function letters() {
      const rgb = c => `rgb(${(col[c] || col.t).join(',')})`; ctx.lineJoin = 'round';
      if (hot) { const q = list.find(x => x.tip && x.tip === hot); if (q) { const [x, y, , k] = eye.put(q.p || lerp(q.a, q.b, .5)); const s = q.size; ctx.beginPath(); if (s) { const P = [-1, 1].flatMap(i => [-1, 1].flatMap(j => [-1, 1].map(l => { const c = Math.cos(q.spin || 0), n = Math.sin(q.spin || 0), u = i * s[0] / 2, v = j * s[1] / 2; return eye.put(add(q.p, [u * c - v * n, u * n + v * c, l * s[2] / 2])); }))), X = P.map(z => z[0]), Y = P.map(z => z[1]); ctx.roundRect(Math.min(...X) - 3, Math.min(...Y) - 3, Math.max(...X) - Math.min(...X) + 6, Math.max(...Y) - Math.min(...Y) + 6, 6); } else ctx.arc(x, y, (q.p ? q.r : .06) * k + 4, 0, 7); ctx.strokeStyle = rgb('t'); ctx.lineWidth = 1.6; ctx.stroke(); } }
      const all = list.filter(x => x.t === 'text' || x.t === 'hud').map(x => x.t === 'hud' ? {...x, d: 0} : (([a, b, d]) => ({...x, x: a + (x.dx || 0), y: b + (x.dy || 0) + 4, d}))(eye.put(x.p))).sort((a, b) => b.d - a.d);
      for (const x of all) { if ((x.o ?? 1) < .02) continue; ctx.globalAlpha = x.o ?? 1; ctx.font = `${x.w || 500} ${x.z}px ${col.font}`; ctx.textAlign = {start: 'left', end: 'right'}[x.a] || 'center'; ctx.lineWidth = 3.4; const n = ctx.measureText(x.s).width, left = x.a === 'start' ? 0 : x.a === 'end' ? n : n / 2; x.x = K.clamp(x.x, left + 4, Math.max(left + 4, W - 4 - n + left)); x.y = K.clamp(x.y, x.z, H - 4); // turning never pushes a word off the picture
        ctx.strokeStyle = rgb('s2'); ctx.strokeText(x.s, x.x, x.y); ctx.fillStyle = rgb(x.c); ctx.fillText(x.s, x.x, x.y); }
      ctx.globalAlpha = 1;
    }
    /* Grips are real buttons above the picture, so touch, mouse and keyboard all reach them. */
    function grips() {
      const now = list.filter(x => x.t === 'grip'), k = el.clientWidth / W;
      const taps = new Map(list.filter(x => x.tap).map(x => [String(x.tap), x])); // things to tap get a button too, for the keyboard
      for (const old of [...over.querySelectorAll('.sp-press')]) if (!taps.has(old.dataset.t)) old.remove();
      for (const [id, x] of taps) { let b = over.querySelector(`[data-t="${id}"]`); if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'sp-press'; b.dataset.t = id; over.append(b); } const [px, py] = eye.put(x.p || lerp(x.a, x.b, .5)), n = x.label || id; b.style.transform = `translate(${(px * k).toFixed(1)}px,${(py * k).toFixed(1)}px)`; if (b.getAttribute('aria-label') !== n) b.setAttribute('aria-label', n); }
      for (const old of [...over.querySelectorAll('.sp-grip')]) if (!now.some(g => g.id === old.dataset.g)) old.remove();
      for (const g of now) {
        let b = over.querySelector(`[data-g="${g.id}"]`);
        if (!b) { b = document.createElement('button'); b.type = 'button'; b.className = 'sp-grip'; b.dataset.g = g.id; b.setAttribute('role', 'slider'); b.setAttribute('aria-valuenow', '0'); over.append(b); }
        const [x, y] = eye.put(g.p); b.style.transform = `translate(${(x * k).toFixed(1)}px,${(y * k).toFixed(1)}px)`; b.style.setProperty('--c', `rgb(${(col[g.c] || col.o).join(',')})`);
        const name = g.label || 'Điểm kéo', val = String(g.val ?? g.p.map(q => K.N(q, 1)).join('; ')); if (b.getAttribute('aria-label') !== name) b.setAttribute('aria-label', name); if (b.getAttribute('aria-valuetext') !== val) b.setAttribute('aria-valuetext', val);
      }
    }
    el.addEventListener('pointerenter', () => { if (!cam.still && !cam.touched && eye) { cam.yaw += swayAt(performance.now()); cam.still = true; } }); // hold still for the hand
    const at = ev => { const r = canvas.getBoundingClientRect(); return [(ev.clientX - r.left) / r.width * W, (ev.clientY - r.top) / r.height * H]; };
    const touch = () => { if (!cam.touched) { cam.touched = true; stages.forEach(s => { if (s.cam === cam) s.el.classList.add('sp-used'); }); } };
    const all = () => stages.forEach(s => { if (s.cam === cam) s.paint(); });
    function pick(x, y) {
      const ray = eye.ray(x, y); let best = null;
      for (const q of list) if (q.tip || q.tap) {
        const p = q.p || (q.a ? lerp(q.a, q.b, .5) : null); if (!p) continue; const [a, b, d, k] = eye.put(p); let t = null, r = 9;
        if (q.t === 'box') { // straight through the box itself, however tall it is
          const s = Math.sin(q.spin || 0), c = Math.cos(q.spin || 0), m = sub(eye.eye, p), o = [m[0] * c + m[1] * s, m[1] * c - m[0] * s, m[2]], v = [ray[0] * c + ray[1] * s, ray[1] * c - ray[0] * s, ray[2]]; let lo = -Infinity, hi = Infinity;
          for (let i = 0; i < 3; i++) { const h = Math.abs(q.size[i]) / 2 + 3 / k, e = Math.abs(v[i]) < 1e-9 ? 1e-9 : v[i], n = (-h - o[i]) / e, f = (h - o[i]) / e; lo = Math.max(lo, Math.min(n, f)); hi = Math.min(hi, Math.max(n, f)); }
          if (lo < hi && hi > 0) t = lo; r = Math.abs(q.size[2]) * k / 2;
        } else if (q.a) { const [x1, y1] = eye.put(q.a), [x2, y2] = eye.put(q.b), n = (x2 - x1) ** 2 + (y2 - y1) ** 2 || 1, u = K.clamp(((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / n, 0, 1); if (Math.hypot(x1 + (x2 - x1) * u - x, y1 + (y2 - y1) * u - y) < Math.max(7, (q.r || 0) * k)) t = len(sub(lerp(q.a, q.b, u), eye.eye)); }
        else { r = Math.max(9, (q.r || .1) * k); if (Math.hypot(a - x, b - y) < r) t = len(sub(p, eye.eye)) - (q.r || 0); }
        if (t !== null && (!best || t < best.t)) best = {q, t, d, a, b, r};
      }
      return best;
    }
    function show(hit) {
      const next = hit && hit.q.tip || null; if (next === hot && !hit) return; hot = next; tip.hidden = !next; canvas.style.cursor = hit ? 'pointer' : '';
      if (next) { tip.innerHTML = STAGE_V5.math(hit.q.tip); const k = el.clientWidth / W, half = tip.offsetWidth / 2 + 6; tip.style.left = K.clamp(hit.a * k, half, Math.max(half, el.clientWidth - half)) + 'px'; const up = (hit.b - hit.r) * k - 8; tip.classList.toggle('low', up < tip.offsetHeight + 4); tip.style.top = (up < tip.offsetHeight + 4 ? (hit.b + hit.r) * k + 8 : up) + 'px'; }
      paint();
    }
    over.addEventListener('pointerdown', ev => {
      const b = ev.target.closest('.sp-grip'); if (!b || ev.button > 0 || !eye) return; ev.preventDefault(); ev.stopPropagation(); b.focus({preventScroll: true}); held = b.dataset.g; touch(); b.classList.add('held'); try { b.setPointerCapture(ev.pointerId); } catch (_) {}
      const g = list.find(x => x.t === 'grip' && x.id === held), c = eye, p0 = at(ev), s0 = c.put(g.p), off = [s0[0] - p0[0], s0[1] - p0[1]]; let next = null, queued = 0;
      const flush = () => { queued = 0; if (next) { const p = reach(c, g.p, g.move, next[0] + off[0], next[1] + off[1]); next = null; o.grab(g.id, p); } };
      const move = q => { next = at(q); if (!queued) queued = requestAnimationFrame(flush); };
      const up = () => { flush(); held = null; b.classList.remove('held'); b.removeEventListener('pointermove', move); b.removeEventListener('pointerup', up); b.removeEventListener('pointercancel', up); if (o.drop) o.drop(g.id); };
      b.addEventListener('pointermove', move); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    });
    over.addEventListener('keydown', ev => {
      const b = ev.target.closest('.sp-grip'), d = {ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1]}[ev.key]; if (!b || !d || !eye) return; ev.preventDefault(); touch();
      const g = list.find(x => x.t === 'grip' && x.id === b.dataset.g), step = eye.span * (ev.shiftKey ? .08 : .02), line = {x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1]}[g.move] || (Array.isArray(g.move) ? unit(g.move) : null);
      for (let m = step; m < eye.span; m *= 1.6) { // a grip that jumps between places needs a longer push
        o.grab(g.id, line ? add(g.p, line, m * (d[0] + d[1])) : g.move === 'wall' ? add(add(g.p, eye.r, m * d[0]), [0, 0, 1], m * d[1]) : add(g.p, [d[0], d[1], 0], m));
        const now = list.find(x => x.t === 'grip' && x.id === g.id); if (!now || len(sub(now.p, g.p)) > 1e-4) break;
      }
      if (o.drop) o.drop(g.id);
    });
    over.addEventListener('click', ev => { const b = ev.target.closest('.sp-press'); if (b) { touch(); o.press(b.dataset.t); } });
    const fingers = new Map();
    canvas.addEventListener('pointerdown', ev => {
      if (ev.button > 0 || !eye) return; fingers.set(ev.pointerId, [ev.clientX, ev.clientY]); try { canvas.setPointerCapture(ev.pointerId); } catch (_) {}
      const x0 = ev.clientX, y0 = ev.clientY, c0 = {...cam}; let moved = false; const wide = canvas.getBoundingClientRect().width;
      const move = q => {
        if (!fingers.has(q.pointerId)) return; const old = [...fingers.values()], d0 = old.length > 1 ? Math.hypot(old[0][0] - old[1][0], old[0][1] - old[1][1]) : 0; fingers.set(q.pointerId, [q.clientX, q.clientY]);
        if (fingers.size > 1) { const f = [...fingers.values()], d1 = Math.hypot(f[0][0] - f[1][0], f[0][1] - f[1][1]); if (d0 > 5) cam.zoom = K.clamp(cam.zoom * d1 / d0, .6, 3); moved = true; touch(); all(); return; }
        if (q.pointerId !== ev.pointerId) return; const dx = q.clientX - x0, dy = q.clientY - y0; if (!moved && Math.hypot(dx, dy) < 5) return; if (!moved) { moved = true; touch(); show(null); canvas.classList.add('held'); }
        cam.yaw = c0.yaw - dx / wide * 200; cam.pitch = K.clamp(c0.pitch + dy / wide * 150, -90, 90); all();
      };
      const up = q => { if (q.pointerId !== ev.pointerId) { fingers.delete(q.pointerId); return; } fingers.delete(ev.pointerId); canvas.classList.remove('held'); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', up); if (!moved && q.type === 'pointerup') { const hit = pick(...at(q)); if (hit) { touch(); if (hit.q.tap) o.press(String(hit.q.tap)); show(hit.q.tip ? hit : null); } else { show(null); if (o.tap) o.tap(); } } };
      canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    });
    canvas.addEventListener('pointermove', ev => { if (ev.pointerType === 'mouse' && !ev.buttons && eye) { const h = pick(...at(ev)); if ((h && h.q.tip || null) !== hot) show(h); else canvas.style.cursor = h ? 'pointer' : ''; } });
    canvas.addEventListener('pointerleave', ev => { if (ev.pointerType === 'mouse' && hot) show(null); });
    canvas.addEventListener('keydown', ev => { const d = {ArrowRight: [12, 0], ArrowLeft: [-12, 0], ArrowUp: [0, 8], ArrowDown: [0, -8]}[ev.key]; if (d) { ev.preventDefault(); touch(); cam.yaw += d[0]; cam.pitch += d[1]; all(); } else if (ev.key === '+' || ev.key === '=' || ev.key === '-') { ev.preventDefault(); touch(); zoom(ev.key === '-' ? 1 / 1.2 : 1.2); } });
    const zoom = k => { cam.zoom = K.clamp(cam.zoom * k, .6, 3); all(); };
    el.querySelector('.sp-btn').addEventListener('click', ev => { const b = ev.target.closest('[data-sp]'); if (!b) return; touch(); if (b.dataset.sp === 'home') { cam.yaw = cam.pitch = 0; cam.zoom = 1; all(); } else zoom(b.dataset.sp === 'in' ? 1.2 : 1 / 1.2); });
    const loop = now => { raf = 0; if (gone || !el.isConnected) { api.stop(); return; } if (!here || !(T || plain)) return; if (!t0) t0 = now; if ((o.alive && !calm()) || (!cam.touched && now - t0 < 15200 && !calm())) { if (now - seenAt > 24) { seenAt = now; paint(now); } raf = requestAnimationFrame(loop); } };
    const wake = () => { if (!raf && here && (T || plain)) raf = requestAnimationFrame(loop); };
    api.wake = wake;
    const open = () => { if (near) return; near = true; el.classList.add('sp-wait'); ready().catch(() => { plain = true; }).then(() => { el.classList.remove('sp-wait'); paint(); wake(); }); }; if (cam.touched) el.classList.add('sp-used');
    if (window.IntersectionObserver) { eyes.push(new IntersectionObserver(q => { if (q.at(-1).isIntersecting) open(); }, {rootMargin: '500px'}), new IntersectionObserver(q => { here = q.at(-1).isIntersecting; if (here) wake(); }, {threshold: .15})); } else { here = true; open(); }
    if (window.ResizeObserver) eyes.push(new ResizeObserver(() => paint()));
    eyes.forEach(x => x.observe(el));
    stages.forEach(s => { if (!s.el.isConnected) s.stop(); }); stages.add(api); return api;
  }
  new MutationObserver(() => stages.forEach(s => s.el.isConnected ? s.paint() : s.stop())).observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});

  /* One frame without drawing: what is wrong with it, and where the words land. For tests and the authoring tool. */
  let ruler;
  function probe(view, draw) {
    const w = words(1.3), bad = []; draw(w); const c = look(view, {yaw: 0, pitch: 0, zoom: 1}); ruler = ruler || document.createElement('canvas').getContext('2d');
    const seen = {n: 0, fit: 1, texts: [], grips: w.out.filter(x => x.t === 'grip').map(x => x.id)};
    for (const o of w.out) {
      const nums = [o.p, o.a, o.b, o.size, o.r, o.o, o.x, o.y, ...(o.P || [])].flat().filter(x => x !== undefined && typeof x !== 'string'); if (nums.some(x => !Number.isFinite(x))) { bad.push(`${o.t}: số hỏng`); continue; }
      if (o.c && !Array.isArray(o.c) && !COLORS[o.c]) bad.push(`${o.t}: màu lạ ${o.c}`);
      if (o.tip && /NaN|undefined|Infinity/.test(o.tip)) bad.push('tip hỏng: ' + o.tip);
      if (o.t === 'ball' || o.t === 'grip' || o.t === 'box') { const [x, y] = c.put(o.p); if ((o.o ?? 1) > .05 && (x < -12 || x > W + 12 || y < -12 || y > H + 12)) { bad.push(`${o.t} ra ngoài khung (${Math.round(x)}, ${Math.round(y)})`); seen.fit = Math.max(seen.fit, Math.abs(x - W / 2) / (W / 2 - 8), Math.abs(y - H / 2) / (H / 2 - 8)); } }
      if (o.t === 'text' || o.t === 'hud') { if ((o.o ?? 1) < .05) continue; const [x, y] = o.t === 'hud' ? [o.x, o.y] : (q => [q[0] + (o.dx || 0), q[1] + (o.dy || 0) + 4])(c.put(o.p)); ruler.font = `${o.w || 500} ${o.z}px Inter, sans-serif`; const n = ruler.measureText(o.s).width, l = o.a === 'start' ? x : o.a === 'end' ? x - n : x - n / 2;
        if (/NaN|undefined|\$/.test(o.s) || !o.s) bad.push('chữ hỏng: ' + o.s); if (o.z < 11) bad.push('chữ quá nhỏ: ' + o.s); if (l < -14 || l + n > W + 14 || n > W - 8 || y - o.z < -8 || y > H + 8) bad.push('chữ tràn khung: ' + o.s);
        for (const t of seen.texts) if (Math.min(l + n, t.r) - Math.max(l, t.l) > 3 && Math.min(y, t.y) - Math.max(y - o.z * .75, t.y - t.z * .75) > 3) bad.push(`chữ đè nhau: “${o.s}” và “${t.s}”`); seen.texts.push({s: o.s, l, r: l + n, y, z: o.z}); }
      seen.n++;
    }
    if (seen.n > 5000) bad.push('quá nhiều vật: ' + seen.n);
    return {...seen, bad: [...new Set(bad)]};
  }
  return {W, H, stage, ready, words, look, reach, probe, calm, get on() { return !!T; }, get plain() { return plain; }};
})();
