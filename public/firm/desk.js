/* Graycommit v11: what each desk on your floor says.
   Pure sums over the world model of the homepage (model.js, unchanged). Nothing here draws anything.
   Every figure is hypothetical and comes from sample assumptions. It uses kinds of holdings, never real companies. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./model.js'));
  else root.DESK = factory(root.GX);
})(typeof self !== 'undefined' ? self : this, function (G) {
  'use strict';
  var Y0 = G.Y0, Y1 = G.Y1, NY = Y1 - Y0 + 1;
  var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  function S(id, y) { return { log: [{ id: id, y: y }], off: {}, pins: {} }; }
  function tell(units, id, y) { var s = S(id, y); return G.story(units, s, s.log[0]); }
  /* the year in which the page first asks about an event: now for today's events, the model's own year for the imagined ones */
  function due(id) { return G.event(id).kind === 'now' ? Y0 : clamp(Math.round(G.calendar({ log: [], off: {}, pins: {} }).D[id]), Y0, Y1); }
  function held(units) { return G.HOLDINGS.filter(function (h) { return units[h.id]; }); }

  /* the wall: every event in every year, 16 x 24 = 384 answers */
  function wall(units) {
    var rows = G.EVENTS.map(function (e) { return { id: e.id, kind: e.kind, pct: G.byYear(units, S(e.id, Y0), e.id).map(function (b) { return b.pct; }) }; }), max = 0, lo = 0, hi = 0;
    rows.forEach(function (r) { r.pct.forEach(function (v) { if (Math.abs(v) > max) max = Math.abs(v); if (v < lo) lo = v; if (v > hi) hi = v; }); });
    return { rows: rows, max: max, lo: lo, hi: hi, n: rows.length * NY };
  }
  /* for each event the year in which it moves the sample most; then the three that take most and the three that add most */
  function extremes(w) {
    var list = w.rows.map(function (r) { var k = 0; r.pct.forEach(function (v, i) { if (Math.abs(v) > Math.abs(r.pct[k]) + 1e-9) k = i; }); return { id: r.id, y: Y0 + k, pct: r.pct[k] }; });
    return { hurt: list.filter(function (o) { return o.pct < -0.05; }).sort(function (a, b) { return a.pct - b.pct; }).slice(0, 3),
             help: list.filter(function (o) { return o.pct > 0.05; }).sort(function (a, b) { return b.pct - a.pct; }).slice(0, 3) };
  }
  function row(w, id) { for (var i = 0; i < w.rows.length; i++) if (w.rows[i].id === id) return w.rows[i]; return null; }
  function ask(e, y) { return 'if ' + e.then + ' in ' + y; }
  function result(pct, amount, cur) { return Math.abs(pct) < 0.05 ? 'your sample could hardly move' : 'you could be ' + (pct < 0 ? 'down' : 'up') + ' about ' + G.about(Math.abs(amount * pct / 100), cur); }

  /* one question worked by every desk */
  function note(units, id, y, amount, cur, w) {
    var e = G.event(id), p = tell(units, id, y), pct = p.pct, flat = Math.abs(pct) < 0.05, r = row(w, id).pct, k = y - Y0;
    var mine = G.HOLDINGS.map(function (h, i) { return { h: h, d: p.own[i] }; }).filter(function (o) { return units[o.h.id]; });
    var lo = mine.reduce(function (a, b) { return b.d < a.d ? b : a; }), hi = mine.reduce(function (a, b) { return b.d > a.d ? b : a; });
    var hasLo = lo.d < -0.05, hasHi = hi.d > 0.05;

    /* world desk: the first thing that moves */
    var world = 'Nothing on the watch list moves much.';
    if (p.main && p.main.via.length) {
      var via = p.main.via.filter(function (v) { return Math.abs(p.x[G.IX[v]]) > 1e-9; }).slice(0, 2).map(function (v) { return G.phrase(v, p.x[G.IX[v]], true); });
      if (via.length) world = 'First, ' + via.join(', then ') + '.';
    }

    /* holdings desk: which part of the sample takes it and which part gains, and the link that does it for the side that leads */
    var parts = [];
    if (hasLo) parts.push('Hit hardest: ' + lo.h.name + ', ' + G.pct(lo.d) + '.');
    if (hasHi) parts.push('Helped most: ' + hi.h.name + ', ' + G.pct(hi.d) + '.');
    var lead = pct < 0 ? (hasLo ? lo : null) : (hasHi ? hi : null), link = null;
    if (lead) p.paths.forEach(function (q) { if (q.mine && q.ev === id && q.h === lead.h.id && q.why && q.c * lead.d > 0 && (!link || Math.abs(q.c) > Math.abs(link.c))) link = q; });
    var holdings = parts.length ? parts.join(' ') + (link ? ' The link: ' + link.why.charAt(0).toLowerCase() + link.why.slice(1) : '') : 'No part of your sample moves much.';

    /* futures desk: the same question in every year, and what this event does to the dates of later ones */
    var big = 0, small = Infinity; r.forEach(function (v) { big = Math.max(big, Math.abs(v)); small = Math.min(small, Math.abs(v)); });
    var a = 0, z = 0; while (Math.abs(r[a]) < big - 0.05) a++; while (Math.abs(r[z]) > small + 0.05) z++;
    var stays = r.slice(z).every(function (v) { return Math.abs(v - r[z]) <= 0.05; });
    var futures = big - small < 0.4 ? 'Asked for every year to ' + Y1 + ': always close to ' + G.pct(pct) + '.'
      : 'Asked for every year to ' + Y1 + ': strongest in ' + (Y0 + a) + ' at ' + G.pct(r[a]) + ', weakest ' + (stays && z < NY - 1 ? 'from ' : 'in ') + (Y0 + z) + ' at ' + G.pct(r[z]) + '.';
    var mv = null; (p.moved || []).forEach(function (m) { if (m.by === id && Math.abs(m.d) >= 0.5 && (!mv || Math.abs(m.d) > Math.abs(mv.d))) mv = m; });
    if (mv) futures += ' Knock-on: ' + G.event(mv.id).col + ', ' + G.span(mv.d) + '. ' + mv.why;

    /* red team: the case against the answer. Either something that got there first already changed it, or another year would */
    var red, gmax = 0; r.forEach(function (v) { gmax = Math.max(gmax, Math.abs(v - pct)); });
    if (p.first && p.first.why && Math.abs(r[0] - pct) >= 0.3) red = p.first.why + ' In ' + Y0 + ' the same event is ' + G.pct(r[0]) + '.';
    else if (gmax >= Math.max(0.5, 0.25 * Math.abs(pct))) {
      var j = 0; while (Math.abs(r[j] - pct) < gmax - 0.1) j++;
      var t2 = tell(units, id, Y0 + j);
      red = 'Ask again in ' + (Y0 + j) + ' and it is ' + G.pct(r[j]) + '. ' + (t2.first && t2.first.why ? t2.first.why : 'The world around it is different by then.');
    } else red = 'The year hardly changes this answer. The links do, and we chose them.';
    red += flat ? ' Real life could differ.' : pct < 0 ? ' Real life could go further.' : ' Real life could go the other way.';

    return { id: id, y: y, pct: pct, cash: amount * pct / 100, flat: flat, lo: hasLo ? lo.h.id : null, hi: hasHi ? hi.h.id : null,
      lead: 'In this demo, ' + ask(e, y) + ',', big: result(pct, amount, cur),
      tail: (flat ? 'Under 0.05%' : G.pct(pct)) + ' of a ' + G.money(amount, cur) + ' sample',
      world: world, holdings: holdings, futures: futures, red: red };
  }

  return { Y0: Y0, Y1: Y1, NY: NY, cap: cap, due: due, tell: tell, held: held, wall: wall, extremes: extremes, row: row, ask: ask, result: result, note: note };
});
