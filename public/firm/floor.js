/* Graycommit v11: the floor. A drawing of five desks of agents around one client.
   It only draws. Every figure on the page comes from desk.js and the world model.
   Each desk has the shape of its job: a turning globe (world), a ring of what you hold (holdings),
   a fan of paths (futures), a ring that strikes inwards (red team) and lines of writing (chief of staff). */
(function (root) {
  'use strict';
  var DESKS = [
    { id: 'world', n: 900, x: 0.18, y: 0.33 },
    { id: 'holdings', n: 600, x: 0.5, y: 0.24 },
    { id: 'futures', n: 1000, x: 0.82, y: 0.33 },
    { id: 'red', n: 300, x: 0.8, y: 0.75 },
    { id: 'chief', n: 200, x: 0.2, y: 0.75 }
  ], YOU = { x: 0.5, y: 0.61 }, N = 0;
  DESKS.forEach(function (d) { N += d.n; });
  /* the way a question travels: you, world, holdings, futures, red team, chief of staff, you. [kind, from, to, milliseconds]; -1 is you */
  var SEG = [['go', -1, 0, 300], ['work', 0, 0, 450], ['go', 0, 1, 260], ['work', 1, 1, 450], ['go', 1, 2, 260], ['work', 2, 2, 520], ['go', 2, 3, 260], ['work', 3, 3, 450], ['go', 3, 4, 260], ['work', 4, 4, 400], ['go', 4, -1, 340]];
  var ENDS = [], sum = 0; SEG.forEach(function (s) { sum += s[3]; ENDS.push(sum); });
  var T = { world: ENDS[1], holdings: ENDS[3], futures: ENDS[5], red: ENDS[7], chief: ENDS[9], done: ENDS[10] };
  var TAU = Math.PI * 2, BURST = 1700;

  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function init(panel, canvas, opt) {
    opt = opt || {};
    var ctx = canvas.getContext('2d'); if (!ctx) return null;
    var still = !!opt.still, R0 = rng(11), W = 0, H = 0, dpr = 1, R = 50;
    var px = new Float32Array(N), py = new Float32Array(N), pa = new Float32Array(N), pb = new Float32Array(N), pc = new Float32Array(N), bk = new Uint8Array(N), from = [], i, d;
    var desks = DESKS.map(function (o) { return { id: o.id, n: o.n, x: o.x, y: o.y, cx: 0, cy: 0, heat: 0, to: 0, rot: 0, prog: 1 }; });
    for (d = 0, i = 0; d < desks.length; d++) { from.push(i); i += desks[d].n; } from.push(N);
    for (i = 0; i < N; i++) { pa[i] = R0(); pb[i] = R0(); pc[i] = R0(); }
    /* chief of staff: dots set like lines of a short note, with a paragraph break */
    var LINES = [1, 0.9, 0.96, 0.58, 0, 0.94, 0.86, 0.42], COLS = 35, cr = new Uint8Array(desks[4].n), cc = new Uint8Array(desks[4].n);
    (function () { var j = 0, n = desks[4].n, r, c; for (r = 0; r < LINES.length && j < n; r++) for (c = 0; c < Math.round(LINES[r] * COLS) && j < n; c++) { cr[j] = r; cc[j] = c; j++; } c = Math.round(LINES[LINES.length - 1] * COLS); while (j < n) { cr[j] = LINES.length - 1; cc[j] = c++; j++; } })();
    var slots = opt.slots || 11, lo = -1, hi = -1;
    /* couriers: the lights that carry work from one desk to the next */
    var CN = 360, c0x = new Float32Array(CN), c0y = new Float32Array(CN), c1x = new Float32Array(CN), c1y = new Float32Array(CN), cmx = new Float32Array(CN), cmy = new Float32Array(CN), cu = new Float32Array(CN), cv = new Float32Array(CN), ch = new Uint8Array(CN), cl = new Uint8Array(CN), cnext = 0;
    var labels = {}, youEl = panel.querySelector('[data-you]');
    Array.prototype.forEach.call(panel.querySelectorAll('[data-desk]'), function (el) { labels[el.getAttribute('data-desk')] = el; });

    var t0 = 0, playing = false, seg = -1, spawnAcc = 0, ambAcc = 0, pulse = 0, born = 0, last = 0, raf = 0, seen = true, shown = true, time = 0;

    function node(k) { return k < 0 ? { x: YOU.x * W, y: YOU.y * H } : { x: desks[k].cx, y: desks[k].cy }; }
    function size() {
      var w = panel.clientWidth, h = panel.clientHeight; if (!w || !h) return false;
      W = w; H = h; dpr = Math.min(2, root.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      R = Math.max(32, Math.min(84, Math.min(W, H) * 0.145));
      desks.forEach(function (o) { o.cx = o.x * W; o.cy = o.y * H; var el = labels[o.id]; if (el) { el.style.left = o.cx + 'px'; el.style.top = (o.cy + R + 7) + 'px'; } });
      if (youEl) { youEl.style.left = (YOU.x * W) + 'px'; youEl.style.top = (YOU.y * H) + 'px'; }
      return true;
    }
    function spawn(a, b, hot) {
      var A = node(a), B = node(b), k = cnext; cnext = (cnext + 1) % CN;
      var ra = a < 0 ? R * 0.25 : R * 0.55, rb = b < 0 ? R * 0.2 : R * 0.55, t1 = R0() * TAU, t2 = R0() * TAU, q1 = Math.sqrt(R0()), q2 = Math.sqrt(R0());
      c0x[k] = A.x + Math.cos(t1) * ra * q1; c0y[k] = A.y + Math.sin(t1) * ra * q1; c1x[k] = B.x + Math.cos(t2) * rb * q2; c1y[k] = B.y + Math.sin(t2) * rb * q2;
      var dx = c1x[k] - c0x[k], dy = c1y[k] - c0y[k], bend = (R0() - 0.5) * 0.5;
      cmx[k] = (c0x[k] + c1x[k]) / 2 - dy * bend; cmy[k] = (c0y[k] + c1y[k]) / 2 + dx * bend;
      cu[k] = 0.0001; cv[k] = 1 / (hot ? 230 + R0() * 170 : 1300 + R0() * 900); ch[k] = hot ? 1 : 0; cl[k] = 1;
    }
    /* where agent i of desk d belongs at this moment, and which tone it is drawn in: 0 plain, 1 far side or not yet written, 2 loss, 3 gain */
    var tx = 0, ty = 0, tb = 0;
    function target(d, j, i, o, t) {
      var a, rr, u, s;
      if (d === 0) {
        var yv = 1 - 2 * (j + 0.5) / o.n, rad = Math.sqrt(1 - yv * yv); a = j * 2.399963 + o.rot;
        var sx = rad * Math.cos(a), sz = rad * Math.sin(a), y2 = yv * 0.921 - sz * 0.389, z2 = yv * 0.389 + sz * 0.921;
        tx = o.cx + R * sx; ty = o.cy - R * y2; tb = z2 < 0 ? 1 : 0;
      } else if (d === 1) {
        s = j % slots; a = TAU * s / slots - Math.PI / 2 + o.rot; rr = Math.sqrt(pa[i]) * 0.17 * R * (1 + 0.3 * o.heat * Math.sin(t * 0.007 + s)); u = TAU * pb[i];
        tx = o.cx + 0.66 * R * Math.cos(a) + rr * Math.cos(u); ty = o.cy + 0.66 * R * Math.sin(a) + rr * Math.sin(u); tb = s === lo ? 2 : s === hi ? 3 : 0;
      } else if (d === 2) {
        var path = j % 40; u = pa[i] + o.rot; u -= Math.floor(u); s = (path / 39 - 0.5) * 2;
        tx = o.cx + (u - 0.5) * 1.9 * R; ty = o.cy + s * 0.8 * R * Math.pow(u, 1.3) + Math.sin(u * 8 + path * 1.7) * 0.03 * R; tb = 0;
      } else if (d === 3) {
        a = TAU * pa[i] + o.rot; rr = R * (0.5 + 0.3 * pc[i]) * (1 + 0.16 * Math.cos(5 * TAU * pa[i])) * (1 - o.heat * 0.55 * Math.pow(0.5 + 0.5 * Math.sin(t * 0.009 + pb[i] * TAU), 3));
        tx = o.cx + rr * Math.cos(a); ty = o.cy + rr * Math.sin(a); tb = 0;
      } else {
        tx = o.cx + (cc[j] - (COLS - 1) / 2) * (1.7 * R / (COLS - 1)); ty = o.cy + (cr[j] - 3.5) * (1.25 * R / 7); tb = j / o.n > o.prog ? 1 : 0;
      }
    }
    function tone(d, heat, b) {
      if (b === 2) return 'rgb(255,87,87)'; if (b === 3) return 'rgb(43,227,139)';
      var r, g, bl, al;
      /* the red team is pink, so it is never read as a loss. Every other desk is white at rest and turns green while it works */
      if (d === 3) { r = 255; g = 104 + 56 * heat; bl = 172 + 40 * heat; al = 0.74 + 0.26 * heat; }
      else { r = 204 - 104 * heat; g = 216 + 39 * heat; bl = 210 - 40 * heat; al = 0.6 + 0.4 * heat; }
      if (b === 1) al *= d === 4 ? 0.3 : 0.36;
      return 'rgba(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(bl) + ',' + al.toFixed(3) + ')';
    }
    function link(a, b, hot) {
      var A = node(a), B = node(b), mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, ox = mx - W / 2, oy = my - H * 0.5, L = Math.sqrt(ox * ox + oy * oy) || 1, k = 0.1 * Math.sqrt((B.x - A.x) * (B.x - A.x) + (B.y - A.y) * (B.y - A.y));
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.quadraticCurveTo(mx + ox / L * k, my + oy / L * k, B.x, B.y);
      ctx.strokeStyle = hot ? 'rgba(43,227,139,.6)' : 'rgba(255,255,255,.09)'; ctx.lineWidth = hot ? 1.5 : 1; ctx.stroke();
    }
    function draw(now, dt) {
      var d, o, i, j, a, b, k, e, s = 1.8, h = s / 2, ease = 0, t = time;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      for (k = 0; k < SEG.length; k++) if (SEG[k][0] === 'go') link(SEG[k][1], SEG[k][2], playing && k === seg);
      var age = born ? now - born : 0;
      for (d = 0; d < desks.length; d++) {
        o = desks[d]; a = from[d]; b = from[d + 1];
        ease = still || age > BURST ? 1 : age < d * 90 ? 0 : 1 - Math.exp(-dt * 0.007);
        for (i = a, j = 0; i < b; i++, j++) { target(d, j, i, o, t); if (ease === 1) { px[i] = tx; py[i] = ty; } else { px[i] += (tx - px[i]) * ease; py[i] += (ty - py[i]) * ease; } bk[i] = tb; }
        for (e = 1; e >= 0; e--) { ctx.fillStyle = tone(d, o.heat, e); for (i = a; i < b; i++) if (bk[i] === e) ctx.fillRect(px[i] - h, py[i] - h, s, s); }
        if (d === 1 && (lo >= 0 || hi >= 0)) for (e = 2; e <= 3; e++) { ctx.fillStyle = tone(d, o.heat, e); for (i = a; i < b; i++) if (bk[i] === e) ctx.fillRect(px[i] - 1, py[i] - 1, 2, 2); }
      }
      /* couriers, drawn three times each for a short tail */
      for (e = 0; e < 3; e++) {
        for (var hot = 0; hot < 2; hot++) {
          ctx.fillStyle = hot ? 'rgba(' + (140 - e * 30) + ',255,' + (196 - e * 14) + ',' + [0.95, 0.5, 0.22][e] + ')' : 'rgba(226,236,231,' + [0.6, 0.28, 0.12][e] + ')';
          for (k = 0; k < CN; k++) {
            if (!cl[k] || ch[k] !== hot) continue;
            var u = cu[k] - e * 0.045; if (u <= 0) continue; if (u > 1) u = 1;
            var v = 1 - u, x = v * v * c0x[k] + 2 * v * u * cmx[k] + u * u * c1x[k], y = v * v * c0y[k] + 2 * v * u * cmy[k] + u * u * c1y[k], z = hot ? 2.4 : 1.8;
            ctx.fillRect(x - z / 2, y - z / 2, z, z);
          }
        }
      }
      /* you */
      var yx = YOU.x * W, yy = YOU.y * H, r0 = Math.max(19, Math.min(30, R * 0.42));
      ctx.beginPath(); ctx.arc(yx, yy, r0, 0, TAU); ctx.fillStyle = 'rgba(43,227,139,.14)'; ctx.fill();
      ctx.save(); ctx.shadowColor = 'rgba(43,227,139,.9)'; ctx.shadowBlur = 20; ctx.strokeStyle = '#2BE38B'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
      if (pulse > 0) { ctx.beginPath(); ctx.arc(yx, yy, r0 + (1 - pulse) * R * 1.25, 0, TAU); ctx.strokeStyle = 'rgba(43,227,139,' + (pulse * 0.7).toFixed(3) + ')'; ctx.lineWidth = 2; ctx.stroke(); }
    }
    function step(now) {
      raf = 0; if (!seen || !shown) return;
      if (!born) born = now;
      var dt = last ? Math.min(60, now - last) : 16, k, o; last = now; time += dt;
      if (playing) {
        var el = now - t0; k = 0; while (k < ENDS.length && el >= ENDS[k]) k++;
        if (k >= SEG.length) { playing = false; seg = -1; pulse = 1; desks.forEach(function (q) { q.to = 0; q.prog = 1; }); }
        else {
          if (k !== seg) { seg = k; spawnAcc = 0; }
          var sg = SEG[k], st = k ? ENDS[k - 1] : 0, f = (el - st) / sg[3];
          desks.forEach(function (q) { q.to = 0; });
          if (sg[0] === 'go') { if (f < 0.75) { spawnAcc += dt * 0.24; while (spawnAcc >= 1) { spawn(sg[1], sg[2], true); spawnAcc -= 1; } } if (sg[2] >= 0) desks[sg[2]].to = 0.55; if (sg[1] >= 0) desks[sg[1]].to = 0.3; }
          else { desks[sg[1]].to = 1; if (sg[1] === 4) desks[4].prog = f; }
          if (k > 9) desks[4].prog = 1;
        }
      } else { ambAcc += dt; if (ambAcc > 330 && born && now - born > BURST) { ambAcc = 0; var a = Math.floor(R0() * 6) - 1, b = Math.floor(R0() * 6) - 1; if (a !== b) spawn(a, b, false); } }
      for (k = 0; k < desks.length; k++) { o = desks[k]; o.heat += (o.to - o.heat) * (1 - Math.exp(-dt / 130)); o.rot += dt * [0.00022 + 0.0009 * o.heat, 0.00006 + 0.0005 * o.heat, 0.00005 + 0.00032 * o.heat, 0.00016 + 0.0008 * o.heat, 0][k]; }
      for (k = 0; k < CN; k++) if (cl[k]) { cu[k] += cv[k] * dt; if (cu[k] > 1.1) cl[k] = 0; }
      if (pulse > 0) pulse = Math.max(0, pulse - dt / 750);
      draw(now, dt);
      raf = root.requestAnimationFrame(step);
    }
    function kick() { if (still) { if (W) draw(0, 16); return; } if (!raf && seen && shown) { last = 0; raf = root.requestAnimationFrame(step); } }
    var placed = false;
    function lay() { if (!size()) return; if (!placed) { placed = true; for (var i = 0; i < N; i++) { px[i] = YOU.x * W + (pa[i] - 0.5) * 6; py[i] = YOU.y * H + (pb[i] - 0.5) * 6; } } kick(); }

    lay();
    if ('ResizeObserver' in root) new root.ResizeObserver(lay).observe(panel); else root.addEventListener('resize', lay);
    if ('IntersectionObserver' in root) new root.IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; kick(); }).observe(panel);
    document.addEventListener('visibilitychange', function () { shown = document.visibilityState !== 'hidden'; kick(); });

    return {
      /* a question goes round the floor once */
      play: function () { if (still) return; lo = hi = -1; desks[4].prog = 0; t0 = root.performance.now(); playing = true; seg = -1; pulse = 0.6; kick(); },
      /* an answer that needs no show: every desk lights up for a moment */
      flash: function () { if (still) { kick(); return; } playing = false; seg = -1; desks.forEach(function (q) { q.heat = Math.max(q.heat, 0.7); q.to = 0; q.prog = 1; }); pulse = 0.5; kick(); },
      tint: function (a, b) { lo = a; hi = b; kick(); },
      busy: function () { return playing; }
    };
  }
  root.FLOOR = { init: init, T: T, N: N, DESKS: DESKS };
})(typeof self !== 'undefined' ? self : this);
