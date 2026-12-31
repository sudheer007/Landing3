/* Graycommit landing page: the world model behind the demo.
   It is a chain of causes. A shock moves some readings, readings move each other, readings move kinds of business, businesses move your money.
   Every strength below is a sample assumption chosen for a demonstration. It uses kinds of holdings, never real companies.
   Five readings start from real closing values (see BASE_NOTE). Anything that happens to them on the page is part of the demo. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.GX = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };

  /* ---------- readings, in the order in which they can affect each other ----------
     x is the change from today: per cent, except rates (points) and fear (steps from 0 to 10).
     base: today's real value. ring: how many steps from the shock it sits on the map. big: a change that counts as large. lag: seconds it takes on the page */
  var BASE_NOTE = 'Oil (Brent), US 10-year, rupee and VIX: closes of 24 December 2026. Shipping: Drewry World Container Index, 17 December 2026.';
  var READS = [
    { id: 'chips',   name: 'Chip supply',    ring: 2, big: 45, min: 0,   max: 80,  step: 5,   lag: 0.8 },
    { id: 'seats',   name: 'Software seats', ring: 2, big: 50, min: 0,   max: 80,  step: 5,   lag: 0.9 },
    { id: 'oil',     name: 'Oil',            ring: 2, big: 60, min: -40, max: 120, step: 5,   lag: 0.5, base: 90.80 },
    { id: 'freight', name: 'Shipping',       ring: 2, big: 90, min: -40, max: 200, step: 10,  lag: 0.7, base: 4609 },
    { id: 'food',    name: 'Food costs',     ring: 2, big: 35, min: -20, max: 80,  step: 5,   lag: 0.8 },
    { id: 'fear',    name: 'Market fear',    ring: 3, big: 5,  min: -1,  max: 10,  step: 0.5, lag: 0.3, base: 14.82 },
    { id: 'power',   name: 'Electricity',    ring: 3, big: 25, min: -20, max: 80,  step: 5,   lag: 0.8 },
    { id: 'rates',   name: 'US rates',       ring: 3, big: 2,  min: -2,  max: 4,   step: 0.25, lag: 0.8, base: 5.03 },
    { id: 'rupee',   name: 'Rupee',          ring: 3, big: 5,  min: -5,  max: 15,  step: 0.5, lag: 0.9, base: 93.01 }
  ];
  var K = READS.length, IX = {}; READS.forEach(function (r, i) { IX[r.id] = i; });
  /* one reading moving another: from, to, change in "to" for one unit of "from", days later, why. "from" always comes before "to" in READS */
  var LINKS = [
    ['oil', 'freight', 0.20, 6, 'Ships burn oil.'], ['oil', 'food', 0.10, 14, 'Tractors, fertiliser and trucks all need oil.'], ['oil', 'power', 0.25, 12, 'Some power stations burn it.'],
    ['oil', 'rates', 0.005, 30, 'Dear oil feeds inflation.'], ['oil', 'rupee', 0.05, 5, 'India pays for its oil in dollars.'],
    ['freight', 'food', 0.05, 12, 'Food travels by sea.'], ['freight', 'rates', 0.002, 30, 'Dear shipping feeds inflation.'],
    ['seats', 'power', 0.20, 14, 'The AI that replaced people runs on electricity.'], ['food', 'rates', 0.006, 30, 'Dear food feeds inflation.'],
    ['fear', 'rupee', 0.40, 1, 'Frightened money goes home to the dollar.'], ['rates', 'rupee', 2.0, 3, 'Higher US rates pull money out of India.']
  ];

  /* ---------- shocks: f = {reading: [direct change, first day]}. soft: words for a partial shock ---------- */
  var SHOCKS = [
    { id: 'hormuz',  then: 'Hormuz closes', soft: 'tankers slow at Hormuz', name: 'Close the Strait of Hormuz', col: 'Hormuz closes', place: 'Strait of Hormuz', lat: 26.6, lon: 56.3, f: { oil: [60, 0], fear: [4, 0], freight: [13, 4] } },
    { id: 'taiwan',  then: 'Taiwan’s chip plants stop', soft: 'Taiwan’s chip plants slow down', name: 'Stop Taiwan’s chip plants', col: 'Chip plants stop', place: 'Taiwan', lat: 23.8, lon: 120.9, f: { chips: [45, 9], fear: [5, 0], freight: [5, 6] } },
    { id: 'rates',   then: 'the US cuts rates sharply', soft: 'the US cuts rates a little', name: 'Cut US rates by 2 points', col: 'US rates −2', place: 'New York', lat: 40.7, lon: -74, f: { rates: [-2, 0], fear: [-0.8, 1] } },
    { id: 'suez',    then: 'the Suez Canal is blocked', soft: 'ships queue at Suez', name: 'Block the Suez Canal', col: 'Suez blocked', place: 'Suez Canal', lat: 30.4, lon: 32.4, f: { freight: [88, 2], oil: [8, 1], fear: [1.5, 0] } },
    { id: 'monsoon', then: 'India gets a great monsoon', soft: 'India gets a good monsoon', name: 'Bring a great monsoon', col: 'Great monsoon', place: 'India', lat: 20.5, lon: 78.5, f: { food: [-15, 18], power: [-12, 8], fear: [-0.4, 5] } },
    { id: 'agents',  then: 'AI agents replace office teams', soft: 'AI agents replace some office teams', name: 'Let AI replace half of software seats', col: 'AI takes seats', place: 'San Francisco', lat: 37.8, lon: -122.4, f: { seats: [50, 6], fear: [2, 0] } }
  ];
  var S = SHOCKS.length;

  /* ---------- holdings: s = {reading: [% change per unit, extra days before it bites, why]} ---------- */
  var HOLDINGS = [
    { id: 'airline', name: 'Airline', lat: 28.6, lon: 77.2, units: 1, s: {
      oil: [-0.30, 9, 'Fuel is one of its biggest bills. Hedges run out first, then every flight costs more.'],
      fear: [-1.2, 0, 'People postpone trips when markets fall.'], rates: [-2, 14, 'Aircraft are bought with debt.'], rupee: [-0.5, 6, 'It earns rupees and pays for fuel and aircraft in dollars.'] } },
    { id: 'oil', name: 'Oil producer', lat: 29.8, lon: -95.4, units: 1, s: {
      oil: [0.35, 1, 'It sells the thing that just became scarce.'], fear: [-0.8, 0, 'Everything sells off a little at first.'], rates: [-1, 10, 'New wells cost more to finance.'] } },
    { id: 'chip', name: 'Chip designer', lat: 37.5, lon: 127, units: 1, s: {
      chips: [-0.70, 5, 'It designs chips and buys them from someone else’s plant.'], fear: [-1.6, 0, 'Highly priced shares fall hardest in a scare.'], rates: [-5, 2, 'Most of its value is profit far in the future.'] } },
    { id: 'car', name: 'Carmaker', lat: 31.2, lon: 121.5, units: 0, s: {
      chips: [-0.45, 12, 'A car missing one chip cannot leave the factory.'], rates: [-4, 14, 'Most cars are bought on credit.'], oil: [-0.10, 10, 'Costly fuel slows sales.'],
      freight: [-0.05, 10, 'Parts cross an ocean before they are bolted on.'], fear: [-1.3, 0, 'A car is the first big purchase people delay.'] } },
    { id: 'soft', name: 'Business software', lat: 49.3, lon: -123.1, units: 1, s: {
      seats: [-0.70, 10, 'It charges per person. Fewer people, fewer seats.'], rates: [-7, 2, 'Most of its value is profit far in the future.'], fear: [-1.2, 0, 'Software budgets are the first to be frozen.'] } },
    { id: 'itserv', name: 'IT services', lat: 12.97, lon: 77.6, units: 1, s: {
      seats: [-0.40, 20, 'It sells hours of work that software now does.'], rates: [-3, 20, 'Clients cut projects when money costs more.'], fear: [-1.0, 0, 'Clients delay signing.'], rupee: [0.5, 10, 'It earns dollars and pays salaries in rupees.'] } },
    { id: 'bank', name: 'Bank', lat: 51.5, lon: -0.1, units: 1, s: {
      fear: [-2.0, 0, 'Loan losses are what people fear first.'], rates: [1.5, 10, 'It earns more on every loan it makes.'], food: [-0.08, 20, 'Squeezed households miss payments.'] } },
    { id: 'dc', name: 'Data centres', lat: 1.5, lon: 103.7, units: 1, s: {
      rates: [-6, 5, 'They are built with borrowed money.'], chips: [-0.35, 16, 'Empty racks earn nothing.'], power: [-0.20, 8, 'Electricity is the main running cost.'],
      seats: [0.12, 12, 'The AI that replaced those seats runs here.'], fear: [-1.0, 0, 'Projects pause.'] } },
    { id: 'ship', name: 'Container line', lat: 37.9, lon: 23.6, units: 0, s: {
      freight: [0.35, 2, 'Longer routes and fewer free ships mean higher prices for each box.'], oil: [-0.12, 6, 'Ships burn a lot of fuel.'], fear: [-1.0, 0, 'Less trade is expected.'] } },
    { id: 'food', name: 'Packaged food', lat: -23.5, lon: -46.6, units: 0, s: {
      food: [-0.35, 14, 'Its ingredients just became expensive, and shelf prices move slowly.'], freight: [-0.06, 10, 'Boxes and bottles are bulky to ship.'],
      oil: [-0.05, 14, 'Packaging and trucks both need oil.'], fear: [-0.3, 0, 'People still eat.'] } },
    { id: 'gold', name: 'Gold', lat: -26.2, lon: 28, units: 1, s: {
      fear: [1.8, 0, 'Money looks for somewhere to hide.'], rates: [-4, 3, 'Gold pays no interest, so high rates hurt it.'], rupee: [0.6, 0, 'Gold is priced in dollars, so a weak rupee lifts it.'] } },
    { id: 'bond', name: 'Government bonds', lat: 35.7, lon: 139.7, units: 0, s: {
      rates: [-6.5, 0, 'When new bonds pay more, old ones are worth less.'], fear: [0.8, 0, 'Money looks for somewhere to hide.'], food: [-0.05, 14, 'Food prices push inflation up.'], oil: [-0.03, 10, 'Oil prices push inflation up.'] } }
  ];


  /* ---------- lookups ---------- */
  function by(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function shock(id) { return by(SHOCKS, id); }
  function holding(id) { return by(HOLDINGS, id); }
  function read(id) { return READS[IX[id]]; }
  function incoming() { return READS.map(function (r) { return LINKS.filter(function (l) { return l[1] === r.id; }).map(function (l) { return [IX[l[0]], l[2]]; }); }); }
  var IN = incoming();
  var LOW = -80, HIGH = 80;

  /* ---------- the world settling ----------
     act: {shock: strength}, 1 is the full shock. pins: {reading: change} for readings someone is holding still */
  function direct(act) { return READS.map(function (r) { var x = 0; SHOCKS.forEach(function (s) { if (act[s.id] && s.f[r.id]) x += act[s.id] * s.f[r.id][0]; }); return x; }); }
  function settle(act, pins, noise) {
    var d = direct(act), x = new Array(K);
    for (var k = 0; k < K; k++) { var p = pins && pins[READS[k].id]; if (typeof p === 'number') { x[k] = p; continue; } x[k] = d[k] + (noise ? noise[k] : 0); IN[k].forEach(function (l) { x[k] += l[1] * x[l[0]]; }); }
    return x;
  }
  /* the same world on its way there: every reading closes part of the gap to where its causes are pushing it now */
  function step(x, act, pins, noise, dt) {
    var d = direct(act), was = x.slice();
    for (var k = 0; k < K; k++) { var p = pins && pins[READS[k].id], t; if (typeof p === 'number') t = p; else { t = d[k] + (noise ? noise[k] : 0); IN[k].forEach(function (l) { t += l[1] * was[l[0]]; }); } x[k] += (t - x[k]) * (1 - Math.exp(-dt / READS[k].lag)); }
    return x;
  }
  function impact(hid, x) { var h = holding(hid), t = 0; for (var f in h.s) t += x[IX[f]] * h.s[f][0]; return clamp(t, LOW, HIGH); }

  /* ---------- what you own: the money is split equally between the kinds you hold ---------- */
  function units0() { var u = {}; HOLDINGS.forEach(function (h) { u[h.id] = h.units; }); return u; }
  function weights(units) { var sum = 0, w = {}; HOLDINGS.forEach(function (h) { sum += units[h.id] || 0; }); HOLDINGS.forEach(function (h) { w[h.id] = sum ? (units[h.id] || 0) / sum : 0; }); return w; }
  function total(units, x) { var w = weights(units), t = 0; HOLDINGS.forEach(function (h) { if (w[h.id]) t += w[h.id] * impact(h.id, x); }); return t; }

  /* ---------- every chain from a cause to your money, strongest first ----------
     c: points of your money that travel down it. via: readings in order. day: the day each step begins */
  function paths(units, act, pins) {
    var w = weights(units), out = [];
    function go(ev, via, days, amt) {
      var r = via[via.length - 1], day = days[days.length - 1];
      HOLDINGS.forEach(function (h) { var s = h.s[r]; if (w[h.id] && s) { var c = amt * s[0] * w[h.id]; if (Math.abs(c) > 0.004) out.push({ ev: ev, via: via, h: h.id, c: c, days: days.concat(day + s[1]), why: s[2] }); } });
      LINKS.forEach(function (l) { if (l[0] === r && !(pins && typeof pins[l[1]] === 'number')) go(ev, via.concat(l[1]), days.concat(day + l[3]), amt * l[2]); });
    }
    SHOCKS.forEach(function (s) { if (act[s.id]) for (var f in s.f) if (!(pins && typeof pins[f] === 'number')) go(s.id, [f], [s.f[f][1]], act[s.id] * s.f[f][0]); });
    if (pins) for (var p in pins) if (typeof pins[p] === 'number' && pins[p]) go(null, [p], [0], pins[p]);
    return out.sort(function (a, b) { return Math.abs(b.c) - Math.abs(a.c); });
  }
  /* the one chain worth telling: the strongest that pulls the same way as the total */
  function story(units, act, pins) {
    /* plain market fear touches everything, so a chain about something real wins unless fear is far stronger */
    var x = settle(act, pins), pct = total(units, x), ps = paths(units, act, pins), main = null, best = 0;
    ps.forEach(function (p) { var v = Math.abs(p.c) * (p.via[0] === 'fear' ? 0.55 : 1); if ((p.c < 0) === (pct < 0) && v > best) { best = v; main = p; } });
    return { x: x, pct: pct, paths: ps, main: main || ps[0] || null };
  }

  /* ---------- many futures ----------
     One future = how strongly each of the six shocks happens in it, plus ordinary ups and downs in every reading, all sent through the same chain.
     Its place on the globe decides which shock dominates: futures near Taiwan are about chips, futures near New York about rates.
     The mix is a sample for the demo. It says nothing about how likely any of it is. */
  var NOISE = { chips: 0, seats: 2, oil: 13, freight: 8.5, food: 6.8, fear: 1.5, power: 6.5, rates: 0.4, rupee: 0.8 }, CALM = -1.3;
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function dir(lat, lon) { var r = Math.PI / 180; return [Math.cos(lat * r) * Math.sin(lon * r), Math.sin(lat * r), Math.cos(lat * r) * Math.cos(lon * r)]; }
  function pushes() { return SHOCKS.map(function (s) { return READS.map(function (r) { return s.f[r.id] ? s.f[r.id][0] : 0; }); }); }
  var FD = pushes();
  /* dirs: x, y, z of every future on the globe */
  function makeFutures(dirs, seed) {
    var n = dirs.length / 3, R = rng(seed || 7), P = SHOCKS.map(function (s) { return dir(s.lat, s.lon); }), a = new Float32Array(n * S), lv = new Float32Array(n * K);
    function gauss() { return Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.2831853 * R()); }
    for (var i = 0; i < n; i++) {
      var best = 0, bd = -2;
      for (var s = 0; s < S; s++) { var d = dirs[i * 3] * P[s][0] + dirs[i * 3 + 1] * P[s][1] + dirs[i * 3 + 2] * P[s][2] + (R() - 0.5) * 0.06; if (d > bd) { bd = d; best = s; } }
      a[i * S + best] = 1.85 * Math.exp(-Math.pow(Math.acos(clamp(bd, -1, 1)) / 0.55, 1.4)) * (0.35 + 0.85 * R());
      if (R() < 0.32) a[i * S + Math.floor(R() * S)] += 0.15 + 0.7 * R();
      if (R() < 0.1) a[i * S + Math.floor(R() * S)] += 0.4 + 0.9 * R();
      for (var k = 0; k < K; k++) {
        var x = gauss() * NOISE[READS[k].id] + (READS[k].id === 'fear' ? CALM : 0);
        for (s = 0; s < S; s++) x += a[i * S + s] * FD[s][k];
        for (var q = 0; q < IN[k].length; q++) x += IN[k][q][1] * lv[i * K + IN[k][q][0]];
        lv[i * K + k] = x;
      }
    }
    return { n: n, a: a, lv: lv };
  }
  /* what each future does to this money after 90 days */
  function runFutures(F, units) {
    var w = weights(units), own = HOLDINGS.filter(function (h) { return w[h.id]; }), H = own.length, ww = own.map(function (h) { return w[h.id]; });
    var M = own.map(function (h) { return READS.map(function (r) { return h.s[r.id] ? h.s[r.id][0] : 0; }); }), out = new Float32Array(F.n), lv = F.lv;
    for (var i = 0; i < F.n; i++) { var t = 0, o = i * K; for (var h = 0; h < H; h++) { var x = 0, m = M[h]; for (var k = 0; k < K; k++) x += lv[o + k] * m[k]; t += ww[h] * (x < LOW ? LOW : x > HIGH ? HIGH : x); } out[i] = t; }
    return out;
  }
  /* which futures still agree with the readings right now. x: readings, tol: how far each may be off */
  var TOL = { chips: 11, seats: 12, oil: 27, freight: 32, food: 17, fear: 2.9, power: 16, rates: 0.85, rupee: 0 };
  function fits(F, x, pct, mask) {
    var T = READS.map(function (r) { return TOL[r.id] ? 1 / TOL[r.id] : 0; }), n = 0, lv = F.lv, got = [];
    for (var i = 0; i < F.n; i++) { var d = 0, o = i * K; for (var k = 0; k < K && d <= 1.6; k++) { var q = (lv[o + k] - x[k]) * T[k]; d += q * q; } var y = d <= 1.6 ? 1 : 0; mask[i] = y; if (y) { n++; got.push(pct[i]); } }
    got.sort(function (a, b) { return a - b; });
    return { n: n, lo: n ? got[Math.floor(n * 0.1)] : 0, hi: n ? got[Math.floor(n * 0.9)] : 0 };
  }

  /* the same test one reading at a time, the most disturbed first: rows say how many are left after each, out[i] is the row that ruled future i out (9 = still fits) */
  function narrow(F, x, pct, out, top) {
    var ord = READS.map(function (r, k) { return k; }).filter(function (k) { return TOL[READS[k].id]; }).sort(function (a, b) { return Math.abs(x[b]) / READS[b].big - Math.abs(x[a]) / READS[a].big; }), rows = ord.slice(0, top).map(function (k) { return { id: READS[k].id, n: 0 }; }), got = [], lv = F.lv; rows.push({ id: null, n: 0 });
    for (var i = 0; i < F.n; i++) { var d = 0, o = i * K, at = 9; for (var j = 0; j < ord.length; j++) { var k = ord[j], q = (lv[o + k] - x[k]) / TOL[READS[k].id]; d += q * q; if (d > 1.6) { at = Math.min(j, top); break; } } out[i] = at; for (var r = 0; r < rows.length; r++) if (at > r) rows[r].n++; if (at === 9) got.push(pct[i]); }
    got.sort(function (a, b) { return a - b; }); var n = got.length;
    return { rows: rows, n: n, lo: n ? got[Math.floor(n * 0.1)] : 0, hi: n ? got[Math.floor(n * 0.9)] : 0 };
  }

  /* ---------- readings in words ---------- */
  function level(id, x) { var b = read(id).base; return id === 'rates' ? b + x : id === 'fear' ? Math.max(9, b + 5.2 * x) : b * (1 + x / 100); }
  function show(id, x) {
    if (id === 'oil') return '$' + level(id, x).toFixed(level(id, x) >= 100 ? 0 : 1);
    if (id === 'freight') return '$' + group(Math.round(level(id, x) / 10) * 10, 'USD');
    if (id === 'rates') return level(id, x).toFixed(2) + '%';
    if (id === 'rupee' && !US) return '₹' + level(id, x).toFixed(1);
    if (id === 'fear') return level(id, x).toFixed(1);
    if (Math.abs(x) < 0.5) return 'normal';
    return pct(id === 'chips' || id === 'seats' ? -x : x, 0);
  }
  /* may: "oil could go to" instead of "oil goes to" */
  function phrase(id, x, may) {
    var n = Math.round(Math.abs(x)), up = x >= 0, c = may ? 'could ' : '', cost = may ? 'could cost ' : 'costs ';
    switch (id) {
      case 'oil': return 'oil ' + (may ? c + (up ? 'go' : 'fall') : up ? 'goes' : 'falls') + ' to ' + show(id, x) + ' a barrel';
      case 'freight': return 'a container ' + cost + (up ? '' : 'only ') + show(id, x);
      case 'rates': return 'US borrowing costs ' + c + (up ? 'go' : 'fall') + ' to ' + level(id, x).toFixed(1) + '%';
      case 'rupee': return US ? 'the dollar ' + (may ? 'could get ' : 'gets ') + n + '% ' + (up ? 'stronger' : 'weaker') : 'a dollar ' + cost + (up ? '' : 'only ') + show(id, x);
      case 'fear': return 'markets ' + c + (x >= 3 ? 'panic' : up ? 'get nervous' : 'relax');
      case 'chips': return n + '% of chips ' + c + 'go missing';
      case 'seats': return (n === 50 ? 'half' : n + '%') + ' of software seats ' + c + 'go';
      case 'food': return 'food ' + cost + n + '% ' + (up ? 'more' : 'less');
      default: return 'electricity ' + cost + n + '% ' + (up ? 'more' : 'less');
    }
  }
  function cause(act) { return SHOCKS.filter(function (s) { return act[s.id]; }).sort(function (a, b) { return act[b.id] - act[a.id]; }).map(function (s) { return act[s.id] >= 0.7 ? s.then : s.soft; }); }

  /* ---------- words ---------- */
  function group(n, cur) {
    var s = String(Math.round(Math.abs(n)));
    if (cur !== 'INR' || s.length < 4) return s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + s.slice(-3);
  }
  function money(n, cur) { return (Math.round(n) < 0 ? '−' : '') + (cur === 'INR' ? '₹' : '$') + group(n, cur); }
  /* ---------- every link, open to the visitor: v() reads it in plain units, set() changes it, base is ours ---------- */
  var PER = { chips: [10, '10% of chips go missing'], seats: [10, '10% of software seats go'], oil: [10, 'Oil rises 10%'], freight: [10, 'Shipping costs rise 10%'], food: [10, 'Food costs rise 10%'], fear: [1, 'Market fear rises one step'], power: [10, 'Electricity costs rise 10%'], rates: [1, 'US rates rise 1 point'], rupee: [1, 'A dollar costs 1% more'] };
  var TO = { chips: 'Chips missing', seats: 'Software seats lost', rupee: 'Dollar in rupees' }, UNIT = { rates: 'points', fear: 'steps' };
  var KNOBS = [], US = false;
  function knob(g, when, what, unit, a, i, k) { var o = { g: g, when: when, what: what, unit: unit, base: +(a[i] * k).toFixed(3), v: function () { return +(a[i] * k).toFixed(3); }, set: function (n) { a[i] = clamp(n, -100, 100) / k; IN = incoming(); FD = pushes(); } }; KNOBS.push(o); }
  SHOCKS.forEach(function (s) { for (var r in s.f) knob(0, s.then.charAt(0).toUpperCase() + s.then.slice(1), TO[r] || read(r).name, UNIT[r] || '%', s.f[r], 0, 1); });
  LINKS.forEach(function (l) { knob(1, PER[l[0]][1], TO[l[1]] || read(l[1]).name, UNIT[l[1]] || '%', l, 2, PER[l[0]][0]); });
  HOLDINGS.forEach(function (h) { for (var r in h.s) { knob(2, PER[r][1], h.name, '%', h.s[r], 0, PER[r][0]); if (h.id === 'gold' && r === 'rupee') KNOBS[KNOBS.length - 1].turn = true; } });

  /* ---------- the India version and the US version: same sums, different examples, money and spelling ---------- */
  var RAIN = { IN: { then: 'India gets a great monsoon', soft: 'India gets a good monsoon', name: 'Bring a great monsoon', col: 'Great monsoon', place: 'India', lat: 20.5, lon: 78.5 },
    US: { then: 'good rain reaches US farms and dams', soft: 'the US gets a little more rain', name: 'Bring good rain to the US', col: 'Good US rain', place: 'US Midwest', lat: 41.9, lon: -93.6 } };
  var SPELL = [[/centre/g, 'center'], [/Carmaker/g, 'Automaker'], [/ertiliser/g, 'ertilizer'], [/Aeroplane/g, 'Airplane'], [/programme/g, 'program'], [/favour/g, 'favor'], [/colour/g, 'color'], [/labour/g, 'labor']];
  function said(o, k) { var key = '_' + k; if (o[key] === undefined) o[key] = o[k]; o[k] = US ? SPELL.reduce(function (t, r) { return t.replace(r[0], r[1]); }, o[key]) : o[key]; }
  function region(us) {
    US = !!us; var r = shock('monsoon'), v = US ? RAIN.US : RAIN.IN; for (var k in v) r[k] = v[k];
    read('rupee').name = US ? 'US dollar' : 'Rupee'; TO.rupee = US ? 'US dollar' : 'Dollar in rupees'; PER.rupee[1] = US ? 'The dollar gets 1% stronger' : 'A dollar costs 1% more';
    LINKS.forEach(function (l) { said(l, 4); }); HOLDINGS.forEach(function (h) { said(h, 'name'); for (var f in h.s) said(h.s[f], 2); });
    /* a stronger dollar means something else to someone who saves in dollars. Gold is priced in dollars, so there it turns round */
    var d = US ? { airline: 'Tickets sold abroad bring home fewer dollars.', itserv: 'It earns dollars and pays most staff in other currencies.', gold: 'Gold is priced in dollars, so a stronger dollar weighs on it.' } : null;
    if (d) { for (var q in d) holding(q).s.rupee[2] = d[q]; LINKS.forEach(function (l) { if (l[1] === 'rupee' && l[0] === 'oil') l[4] = 'Buyers need dollars to pay for oil.'; if (l[1] === 'rupee' && l[0] === 'rates') l[4] = 'Higher US rates pull money into the dollar.'; }); }
    KNOBS.forEach(function (o) { if (o.turn && (o.base > 0) === US) { var own = o.v() === o.base; o.base = -o.base; if (own) o.set(o.base); } });
    var i = 0, put = function (when, what) { KNOBS[i].when = when; KNOBS[i++].what = what; };
    SHOCKS.forEach(function (s) { for (var f in s.f) put(s.then.charAt(0).toUpperCase() + s.then.slice(1), TO[f] || read(f).name); });
    LINKS.forEach(function (l) { put(PER[l[0]][1], TO[l[1]] || read(l[1]).name); }); HOLDINGS.forEach(function (h) { for (var f in h.s) put(PER[f][1], h.name); });
  }

  /* for sentences: three figures are enough */
  function about(n, cur) { var a = Math.abs(n), p = a < 1 ? 1 : Math.pow(10, Math.max(0, Math.floor(Math.log10(a)) - 2)); return money(Math.round(a / p) * p, cur); }
  function pct(x, d) { var v = Math.abs(x).toFixed(d === undefined ? 1 : d); return (parseFloat(v) === 0 ? '' : x < 0 ? '−' : '+') + v + '%'; }

  /* page colour for a gain or a loss: ice when calm, then yellow, orange, red */
  var STOPS = [[-20, [245, 58, 44]], [-13, [255, 96, 44]], [-8, [255, 150, 46]], [-4, [255, 216, 98]], [-1.6, [250, 236, 184]], [0, [220, 232, 237]], [6, [190, 238, 212]]];
  function heat(x) {
    if (x <= STOPS[0][0]) return STOPS[0][1].slice();
    for (var i = 1; i < STOPS.length; i++) if (x <= STOPS[i][0]) {
      var a = STOPS[i - 1], b = STOPS[i], k = (x - a[0]) / (b[0] - a[0]);
      return a[1].map(function (v, j) { return Math.round(v + (b[1][j] - v) * k); });
    }
    return STOPS[STOPS.length - 1][1].slice();
  }

  return { READS: READS, IX: IX, LINKS: LINKS, SHOCKS: SHOCKS, HOLDINGS: HOLDINGS, STOPS: STOPS, BASE_NOTE: BASE_NOTE, KNOBS: KNOBS, region: region,
    shock: shock, holding: holding, read: read, settle: settle, step: step, impact: impact, units0: units0, weights: weights, total: total, paths: paths, story: story,
    dir: dir, makeFutures: makeFutures, runFutures: runFutures, fits: fits, narrow: narrow, level: level, show: show, phrase: phrase, cause: cause, money: money, about: about, group: group, pct: pct, heat: heat };
});
