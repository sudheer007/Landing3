/* Ties the scroll, the visitor's money and the world model to the one picture in scene.js. Every figure comes from model.js.
   Three stages, then the page ends. 1: inside one world, out to 25,000, down to the few that still fit. 2: along the chain to your money, the whole map.
   3: time speeds up, the map falls into your money, and every future runs at once. */
(function () {
  'use strict';
  const G = window.GX, SC = window.GCScene; if (!G) return;
  const root = document.documentElement, $ = s => document.querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, wrap = x => ((x + 180) % 360 + 360) % 360 - 180;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), low = n => /^IT /.test(n) ? n : n.toLowerCase(), cls = x => Math.abs(x) < 0.05 ? '' : x < 0 ? 'dn' : 'up';
  const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1), num = n => n.toLocaleString('en-US'), still = root.classList.contains('still'), N = SC ? SC.N : 0, K = G.READS.length;

  /* two versions of the page. The first one shown follows the clock on this computer; nothing is looked up. #in or #us in the address picks one */
  const START = { INR: 1000000, USD: 100000 }, firstV = () => { const m = /[?&#](in|us)\b/.exec(location.search + location.hash); if (m) return m[1] === 'us' ? 'USD' : 'INR'; try { return /^Asia\/(Kolkata|Calcutta)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone) ? 'INR' : 'USD'; } catch (e) { return 'INR'; } };
  const v0 = firstV(); G.region(v0 === 'USD');
  const st = { units: G.units0(), amount: START[v0], cur: v0, act: {}, pins: {}, touched: false, paused: still };
  const cash = pct => st.amount * pct / 100, held = () => G.HOLDINGS.filter(h => st.units[h.id]), ev0 = () => Object.keys(st.act).filter(k => st.act[k]).sort((a, b) => st.act[b] - st.act[a]);

  /* ================= the world, settling all the time ================= */
  let x = new Array(K).fill(0), xs = x.slice(), noise = new Array(K).fill(0), plan = null, fit = { n: N, lo: 0, hi: 0, rows: [] }, live = 0, sig = {};       // x: readings now, xs: the same with market jitter, plan: where they are heading
  const JIT = { oil: 0.7, freight: 0.7, rates: 0.03, food: 0.25, seats: 0, chips: 0, power: 0.4, rupee: 0.06, fear: 0.07 };
  let F = SC ? G.makeFutures(SC.dirs, 7) : null; const mask = new Uint8Array(N), TOP = 3; let pct = F ? G.runFutures(F, st.units) : null;

  /* ================= the picture ================= */
  const cv = $('#sky'); let sc = null;
  if (SC) try { sc = SC.make(cv); } catch (e) { console.warn('The moving picture is off:', e.message); }
  if (sc) root.classList.add('gl');
  const labs = $('#labs'), globeEl = $('#globe'), nodesEl = $('#nodes');
  let W = 1, H = 1, vh = 1, narrow = false, dpr = 1, geo = {}, slow = 0;
  const L = {}, E = {};
  if (sc) {
    G.HOLDINGS.forEach(h => { const d = document.createElement('div'); d.className = 'lab'; d.innerHTML = esc(h.name) + '<b></b>'; labs.appendChild(d); L[h.id] = { el: d, b: d.lastChild, v: G.dir(h.lat, h.lon), w: 0 }; });
    G.SHOCKS.forEach(s => { const d = document.createElement('div'); d.className = 'epi'; d.innerHTML = `<i></i><span>${esc(s.place)}</span>`; labs.appendChild(d); E[s.id] = { el: d, v: G.dir(s.lat, s.lon), w: 0, on: 0, s: s }; });
  }
  /* which way the planet faces */
  const FACE = { INR: { lon: 79, lat: 18 }, USD: { lon: -92, lat: 26 } }; let lon = FACE[v0].lon - 17, lat = 16, tLon = lon, tLat = 16, face = FACE[v0], mode = 'idle', aimT = 0, drag = null, lead = null;

  /* colour of the page, and the rings a shock sends out */
  let page = G.heat(0), old = page, flood = [0, 0, 1e5], floodT = 0, floodMax = 1, changedT = -1e9;
  const waves = [[0, 0, 1, 9, 0], [0, 0, 1, 9, 0], [0, 0, 1, 9, 0]], waveT = [0, 0, 0], ripT = [-1e9, -1e9, -1e9]; let wi = 0;

  let stageNow = -1; const fitnEl = $('#fitn'), ruleEl = $('#rule');
  function stage(k) { if (k === stageNow) return; stageNow = k; fitnEl.textContent = num(k < 1 ? N : fit.rows[Math.min(k, fit.rows.length) - 1].n); $$('li', ruleEl).forEach((li, i) => li.classList.toggle('on', i < k)); }

  /* ================= words ================= */
  const downBy = (p, a) => Math.abs(p) < 0.05 ? 'back where you started' : `${p < 0 ? 'down' : 'up'} about ${a}`;
  const many = id => /s$/.test(G.holding(id).name), moves = (id, v, may) => `your ${low(G.holding(id).name)} ${may ? 'could ' + (v < 0 ? 'fall' : 'gain') : v < 0 ? (many(id) ? 'fall' : 'falls') : many(id) ? 'gain' : 'gains'} ${Math.round(Math.abs(v))}%`, spot = k => { const p = G.shock(k).place; return p === 'India' ? 'the fields of India' : p === 'US Midwest' ? 'the US Midwest' : /^(Strait|Suez)/.test(p) ? 'the ' + p : p; };
  const because = () => { const c = G.cause(st.act); return c.length < 3 ? c.join(' and ') : ['three', 'four', 'five', 'six'][c.length - 3] + ' things happen at once'; };
  function sentence(b) {
    const B = t => b ? `<b>${esc(t)}</b>` : t, m = plan.main; if (!m) return 'Nothing has happened yet, so the demo stays flat. Real markets move on quiet days too.';
    const hx = G.impact(m.h, plan.x), start = m.ev ? because() : m.via.slice(0, 1).map(v => G.phrase(v, plan.x[G.IX[v]])).join(''), rest = m.ev ? m.via : m.via.slice(1);
    return `In this demo, if ${B(start)}, ${rest.map(v => esc(G.phrase(v, plan.x[G.IX[v]])) + ', ').join('')}${esc(moves(m.h, hx))} and you are ${B(downBy(plan.pct, G.about(Math.abs(cash(plan.pct)), st.cur)))} in 90 days.`;
  }
  const set = (id, t) => { const e = $(id); if (e.innerHTML !== t) e.innerHTML = t; };
  function words() {
    const m = plan.main, c = st.cur, own = held();
    $('#say').innerHTML = m ? sentence(true) : 'Oil, chips, ships, rates and rain can all reach your money. Pick one and watch it travel.';
    set('#rule', fit.rows.map(r => `<li><span>${r.id ? esc(G.read(r.id).name) : 'Everything else holds'}</span><b>${r.id ? G.show(r.id, plan.x[G.IX[r.id]]) : ''}</b><i>${num(r.n)} left</i></li>`).join('')); stageNow = -1; const a = G.about(st.amount * (1 + fit.lo / 100), c), z = G.about(st.amount * (1 + fit.hi / 100), c);
    set('#fitp', !m ? 'On a quiet day the world could still go anywhere. The next event decides where to look.' : fit.n < 12 ? 'Hardly any of the 25,000 look like this. You are somewhere new.' : `${m.ev ? `If ${esc(because())}, the` : 'The'} rest no longer agree with the world. In most of the ones left, this demo ends between about <b>${a}</b> and <b>${z}</b>.`);
    set('#p5', m ? `${esc(sentence(false))}` : 'Pick an event, a reading or a business and watch it travel.');
    if (!m) { set('#l1', 'If nothing happens,'); set('#l2', 'the readings hold,'); set('#l3', 'your businesses hold,'); set('#l4', 'and the demo stays flat.'); ['#p1', '#p2', '#p3'].forEach(i => set(i, '')); set('#p4', 'Real markets move on quiet days too.'); set('#w2', 'Day 30'); set('#w3', 'Day 60'); return; }
    const pin = !m.ev, v = pin ? m.via.slice(1) : m.via, hx = G.impact(m.h, plan.x), nHit = own.filter(h => Math.abs(G.impact(h.id, plan.x)) >= 1).length, lastDay = m.days[m.days.length - 1];
    set('#l1', `If ${esc(pin ? G.phrase(m.via[0], plan.x[G.IX[m.via[0]]]) : because())},`); set('#p1', pin ? 'You are holding this reading. The world has to live with it.' : `It starts in ${ev0().length > 1 ? ['two', 'three', 'four', 'five', 'six'][ev0().length - 2] + ' places' : 'one place'}: ${esc(ev0().map(spot).join(', ').replace(/, ([^,]*)$/, ' and $1'))}.`);
    const say2 = v.map(r => G.phrase(r, plan.x[G.IX[r]], true)).join(' and ') || (nHit === own.length ? 'your whole sample could feel it' : `${nHit} of your ${own.length} businesses could feel it`); set('#l2', esc(cap1(say2)) + ','); { const d = v.length ? m.days[m.via.length - 1] : 1; set('#w2', d < 1 ? 'Hours later' : 'Day ' + d); }
    const others = G.READS.filter((r, k) => m.via.indexOf(r.id) < 0 && Math.abs(plan.x[k]) / r.big > 0.18).sort((a, b) => Math.abs(plan.x[G.IX[b.id]]) / b.big - Math.abs(plan.x[G.IX[a.id]]) / a.big).slice(0, 2);
    set('#p2', others.length ? `At the same time ${esc(others.map(r => G.phrase(r.id, plan.x[G.IX[r.id]], true)).join(' and '))}.` : '');
    set('#l3', esc(moves(m.h, hx, true)) + ','); set('#w3', 'Day ' + Math.max(1, lastDay)); set('#p3', esc(m.why));
    set('#l4', `and you could be ${downBy(plan.pct, G.about(Math.abs(cash(plan.pct)), c))}.`); set('#p4', `${nHit} of your ${own.length} businesses moved in this demo. The sample started at ${G.money(st.amount, c)}. ${plan.pct < 0 ? 'Real life could go further.' : 'Real life could go the other way.'}`);
  }

  /* ================= something changed ================= */
  let goT = 0;
  /* a step of the feed is worked out over a few frames so nothing stutters; a press does it all at once */
  const later = []; const doLater = all => { while (later.length) { later.shift()(); if (!all) return; } };
  function changed(from, user, quiet) {
    doLater(true); const bit = from && !user && sc && !still ? f => later.push(f) : f => f();
    plan = G.story(st.units, st.act, st.pins); if (F) { fit = G.narrow(F, plan.x, pct, mask, TOP); }
    sig = {}; plan.paths.forEach(p => { sig[p.ev] = (sig[p.ev] || 0) + p.c; });
    if (!sc) stage(TOP + 1); if (still || !sc) { x = plan.x.slice(); xs = x.slice(); } changedT = performance.now();
    bit(() => { aim(); if (sc) routes(); }); if (!quiet) { bit(words); bit(() => { paintControls(); paintLive(); }); } if (user) $('#tell').textContent = sentence(false).replace(/&amp;/g, '&');
    clearTimeout(goT); const c = G.heat(plan.pct), go = () => {
      old = page.slice(); page = c; const now = performance.now();
      if (!sc || still) { old = c; flood = [0, 0, 1e5]; if (!sc) root.style.background = `rgb(${c})`; kick(); return; }
      const p = from && E[from] ? proj(E[from].v) : { z: 1, x: LK ? LK.x : 0, y: LK ? LK.y : 0 }; flood = p.z > 0.1 ? [p.x, p.y, 0] : [LK ? LK.x : 0, LK ? LK.y : 0, 0];
      floodMax = Math.hypot(W / 2 + Math.abs(flood[0]), H / 2 + Math.abs(flood[1])) + 40; floodT = now;
      if (from && E[from]) { const v = E[from].v; waves[wi] = [v[0], v[1], v[2], 0, 0.13]; waveT[wi] = now; ripT[wi] = now; wi = (wi + 1) % 3; } kick();
    };
    if (still || !sc || !from) go(); else goT = setTimeout(go, 380);
  }
  function aim() {
    if (!sc) return; const evs = ev0(); lead = plan.main ? plan.main.h : null;
    const own = held(), list = []; evs.forEach(s => own.map(h => ({ h, c: plan.paths.filter(p => p.ev === s && p.h === h.id).reduce((a, p) => a + p.c, 0) * own.length })).filter(o => Math.abs(o.c) >= 1).sort((a, b) => Math.abs(b.c) - Math.abs(a.c)).forEach((o, i) => list.push({ from: E[s].v, to: L[o.h.id].v, r: 9 + i * 5, big: clamp(Math.abs(o.c) / 24, 0.25, 1) }))); sc.setHits(list);
    if (!evs.length) { mode = 'idle'; return; }
    const v = [0, 0, 0], add = (p, k) => { v[0] += p[0] * k; v[1] += p[1] * k; v[2] += p[2] * k; }; evs.forEach(s => add(E[s].v, st.act[s] / evs.length)); if (lead) add(L[lead].v, 1.05 * st.act[evs[0]]);
    const n = Math.hypot(v[0], v[1], v[2]) || 1; tLat = clamp(Math.asin(v[1] / n) * 57.29578, -8, 34); tLon = Math.atan2(v[0], v[2]) * 57.29578; mode = 'aim'; aimT = performance.now(); if (still) { lon = tLon; lat = tLat; }
  }

  /* ---- the demo feed: the world changes by itself until someone takes over ---- */
  const FEED = [{ rates: 1 }, { hormuz: 0.45 }, { hormuz: 1 }, { monsoon: 1 }, { taiwan: 1 }, { rates: 0.5 }, { suez: 1 }, { agents: 1 }, { rates: 1, monsoon: 0.5 }, { taiwan: 1, suez: 0.5 }]; let fi = -1, feedT = 0, holdT = 0;
  function feedNext() { fi = (fi + 1) % FEED.length; feedT = 0; const was = st.act; st.act = Object.assign({}, FEED[fi]); st.pins = {}; changed(Object.keys(st.act).find(k => !(was[k] >= st.act[k])) || ev0()[0]); }
  const hands = () => { st.touched = true; holdT = 22; feedT = 0; };
  const feedB = $$('.feed'), paintFeed = () => feedB.forEach(b => { b.textContent = st.paused ? 'Run the demo feed' : 'Pause the demo feed'; b.classList.toggle('on', !st.paused); });
  feedB.forEach(b => b.addEventListener('click', () => { st.paused = !st.paused; holdT = 0; paintFeed(); if (!st.paused) feedNext(); }));

  /* ================= controls ================= */
  const sbtns = $('#sbtns'), val = $('#val'), chg = $('#chg'), amt = $('#amt'), vers = $$('.ver button'), reads = $('#reads'), chips = $('#chips'), rv = $('#rv'), rx = $('#rx'), free = $('#free');
  sbtns.innerHTML = G.SHOCKS.map(s => `<button class="sb" type="button" data-s="${s.id}" aria-pressed="false" aria-label="${esc(s.name)}"><span class="l">${esc(s.name)}</span><span class="s">${esc(s.col)}</span></button>`).join('');
  const ORDER = ['oil', 'freight', 'chips', 'rates', 'rupee', 'fear', 'food', 'power', 'seats'], SHORT = { chips: 'Chips', seats: 'Seats', freight: 'Shipping' };
  reads.innerHTML = ORDER.map(id => `<div class="rd" data-r="${id}"><span class="n">${esc(id === 'chips' ? 'Chips' : G.read(id).name)}</span><canvas width="168" height="44" aria-hidden="true"></canvas><b></b></div>`).join('');
  const rd = $$('.rd').map(el => ({ el, id: el.dataset.r, k: G.IX[el.dataset.r], b: el.querySelector('b'), g: el.querySelector('canvas').getContext('2d'), h: new Float32Array(72) }));
  let tab = 's', sel = 'oil';
  function toggleShock(id) { hands(); const on = st.act[id]; st.act = on ? {} : { [id]: 1 }; st.pins = {}; changed(id, true); }
  function addShock(id) { hands(); if (st.act[id]) delete st.act[id]; else st.act[id] = 1; changed(id, true); }
  function pick(id) { hands(); sel = id; paintControls(); }
  function own(id) { const on = st.units[id]; if (on && held().length === 1) return; hands(); st.units[id] = on ? 0 : 1; if (F) { pct = G.runFutures(F, st.units); valDirty = valDirty3 = true; } changed(null, true); }
  sbtns.addEventListener('click', e => { const b = e.target.closest('.sb'); if (b) toggleShock(b.dataset.s); });
  $$('.tabs button').forEach(b => b.addEventListener('click', () => { tab = b.dataset.t; chips.scrollLeft = 0; paintControls(); }));
  chips.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; const id = b.dataset.id; tab === 's' ? addShock(id) : tab === 'r' ? pick(id) : own(id); });
  rv.addEventListener('input', () => { hands(); st.pins[sel] = +rv.value * (sel === 'chips' || sel === 'seats' ? -1 : 1); changed(null, false); });
  rv.addEventListener('change', () => { $('#tell').textContent = sentence(false); });
  free.addEventListener('click', () => { hands(); delete st.pins[sel]; changed(null, true); });
  let chipKey = '';
  function paintControls() {
    $$('.sb').forEach(b => b.setAttribute('aria-pressed', !!st.act[b.dataset.s])); $('#cue').classList.toggle('on', !!plan.main);
    $$('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === tab));
    if (chipKey !== tab) { chipKey = tab; chips.innerHTML = (tab === 's' ? G.SHOCKS.map(s => [s.id, s.col]) : tab === 'r' ? ORDER.map(id => [id, G.read(id).name]) : G.HOLDINGS.map(h => [h.id, h.name])).map(o => `<button class="chip" type="button" data-id="${o[0]}">${esc(o[1])}</button>`).join(''); }
    $$('.chip', chips).forEach(b => b.setAttribute('aria-pressed', tab === 's' ? !!st.act[b.dataset.id] : tab === 'r' ? sel === b.dataset.id : !!st.units[b.dataset.id]));
    const r = G.read(sel), neg = sel === 'chips' || sel === 'seats', k = G.IX[sel], v = plan.x[k]; rv.min = neg ? -r.max : r.min; rv.max = neg ? -r.min : r.max; rv.step = r.step; if (document.activeElement !== rv || typeof st.pins[sel] !== 'number') rv.value = neg ? -v : v;
    const lo = +rv.min, hi = +rv.max; rv.style.setProperty('--f', clamp(((neg ? -v : v) - lo) / (hi - lo), 0, 1) * 100 + '%'); $('#rn').textContent = r.name; rx.textContent = G.show(sel, v); rv.setAttribute('aria-valuetext', G.show(sel, v)); free.disabled = typeof st.pins[sel] !== 'number';
    nodes.forEach(n => { if (n.t === 's') n.el.setAttribute('aria-pressed', !!st.act[n.id]); if (n.t === 'h') n.el.setAttribute('aria-pressed', !!st.units[n.id]); n.el.classList.toggle('sel', n.t === 'r' && n.id === sel); });
  }
  function paintLive() {
    live = G.total(st.units, x); val.textContent = G.money(st.amount * (1 + (live + (G.total(st.units, xs) - live) * 0.12) / 100), st.cur);
    const calm = Math.abs(live) < 0.35 && !plan.main; chg.textContent = calm ? 'Steady' : Math.abs(live) < 0.05 ? 'No change yet' : `${G.pct(live)}, ${live < 0 ? 'down' : 'up'} about ${G.about(Math.abs(cash(live)), st.cur)}`; chg.className = calm ? '' : cls(live);
    reads.classList.toggle('good', plan.pct > 0); rd.forEach(r => { r.b.textContent = G.show(r.id, xs[r.k]); r.el.classList.toggle('hot', Math.abs(x[r.k]) / G.READS[r.k].big > 0.2); });
  }
  let sparkT = 0;
  function sparks(t) {
    if (t - sparkT < 0.12) return; sparkT = t;
    rd.forEach(r => { r.h.copyWithin(0, 1); r.h[71] = xs[r.k] / G.READS[r.k].big; if (!r.el.offsetParent) return; const g = r.g, hot = Math.abs(r.h[71]) > 0.2; g.clearRect(0, 0, 168, 44); g.lineWidth = 3; g.lineJoin = 'round'; g.strokeStyle = hot ? (plan.pct > 0 ? '#0B6E45' : '#B81F0C') : '#0D1417'; g.beginPath(); for (let i = 0; i < 72; i++) { const v = r.h[i], y = 34 - 28 * clamp(v, -0.25, 1.15) / 1.15; i ? g.lineTo(i * 2.3, y) : g.moveTo(0, y); } g.stroke(); });
  }
  const readAmt = () => { const n = parseInt(amt.value.replace(/[^\d]/g, ''), 10); return n > 0 ? Math.min(n, 999999999999) : 0; };
  amt.addEventListener('focus', () => { holdT = 60; amt.select(); });
  amt.addEventListener('input', () => { const n = readAmt(); hands(); if (n) { st.amount = n; moneyChanged(); } });
  amt.addEventListener('blur', () => { amt.value = G.money(st.amount, st.cur); });
  amt.addEventListener('keydown', e => { if (e.key === 'Enter') amt.blur(); });
  function moneyChanged() { words(); paintLive(); kick(); }
  /* India or US: money, examples, spelling and which notice comes first. Both notices always show */
  function dress() { const us = st.cur === 'USD'; root.classList.toggle('us', us); root.lang = us ? 'en-US' : 'en-IN'; vers.forEach(b => b.setAttribute('aria-pressed', b.dataset.v === st.cur)); const n = $('#nus'), p = n.parentNode; us ? p.prepend(n, ' ') : p.append(' ', n); amt.value = G.money(st.amount, st.cur); }
  function setVersion(cur) {
    if (cur === st.cur) return; if (st.amount === START[st.cur]) st.amount = START[cur]; st.cur = cur; G.region(cur === 'USD'); face = FACE[cur]; dress();
    G.SHOCKS.forEach(s => { const b = $(`.sb[data-s="${s.id}"]`); b.setAttribute('aria-label', s.name); b.querySelector('.l').textContent = s.name; b.querySelector('.s').textContent = s.col; const e = E[s.id]; if (e) { e.el.lastChild.textContent = s.place; e.v = G.dir(s.lat, s.lon); e.w = 0; } });
    G.HOLDINGS.forEach(h => { const l = L[h.id]; if (l) { l.el.firstChild.nodeValue = h.name; l.w = 0; } }); rd.forEach(r => { r.el.querySelector('.n').textContent = r.id === 'chips' ? 'Chips' : G.read(r.id).name; });
    nodes.forEach(n => { const o = n.t === 's' ? G.shock(n.id).col : n.t === 'r' ? G.read(n.id).name : n.t === 'h' ? G.holding(n.id).name : null; if (o) { n.el.firstChild.nodeValue = o + ' '; n.w = 0; } }); chipKey = ''; rulesEl.textContent = ''; if ($('#open').open) paintRules();
    if (SC) { F = G.makeFutures(SC.dirs, 7); pct = G.runFutures(F, st.units); valDirty = valDirty3 = true; one = -1; }
  }
  vers.forEach(b => b.addEventListener('click', () => { if (b.dataset.v === st.cur) return; hands(); setVersion(b.dataset.v); changed(ev0()[0] || null, true); moneyChanged(); }));

  /* ================= how it works: the rules of the demo, the notices, and every link open to change ================= */
  const how = $('#how'), rulesEl = $('#rules'), backB = $('#ours');
  document.addEventListener('click', e => { if (e.target.closest('[data-how]')) { if (!how.open) how.showModal(); how.scrollTop = 0; } else if (e.target === how || e.target.closest('[data-shut]')) how.close(); });
  /* the links themselves. Changing one works everything out again, all 25,000 futures included */
  const edited = () => G.KNOBS.some(k => k.v() !== k.base); let reT = 0;
  function relink() { clearTimeout(reT); reT = setTimeout(() => { if (SC) { F = G.makeFutures(SC.dirs, 7); pct = G.runFutures(F, st.units); valDirty = valDirty3 = true; } one = -1; const e = edited(); backB.disabled = !e; $('#whose').textContent = e ? 'your own assumptions' : 'sample assumptions'; changed(null, true); }, 160); }
  $('#open').addEventListener('toggle', function () { if (this.open && !rulesEl.firstChild) paintRules(); });
  function paintRules() {
    rulesEl.innerHTML = ['What each event does', 'How the readings move each other', 'How each kind of holding reacts'].map((h, g) => `<h4>${h}</h4>` + G.KNOBS.map((k, i) => k.g === g ? `<label class="kn"><span>${esc(k.when)}</span><span>${esc(k.what)}</span><input type="number" step="any" min="-100" max="100" data-k="${i}" value="${k.v()}"><i>${k.unit}</i></label>` : '').join('')).join('');
  }
  rulesEl.addEventListener('input', e => { const k = G.KNOBS[e.target.dataset.k], n = parseFloat(e.target.value); if (k && isFinite(n)) { k.set(n); hands(); relink(); } });
  rulesEl.addEventListener('change', e => { const k = G.KNOBS[e.target.dataset.k]; if (k) e.target.value = k.v(); });
  backB.addEventListener('click', () => { G.KNOBS.forEach(k => k.set(k.base)); $$('input', rulesEl).forEach(i => { i.value = G.KNOBS[i.dataset.k].v(); }); relink(); });

  /* ================= the map: planet, shocks, readings, businesses, you ================= */
  const nodes = [], NB = {};
  if (sc) {
    const add = (t, id, ring, name) => { const el = document.createElement('button'); el.type = 'button'; el.className = 'nd' + (t === 'you' ? ' you' : ''); el.innerHTML = `${esc(name)} <b></b>`; nodesEl.appendChild(el); const n = { t, id, ring, el, b: el.lastChild, x: 0, y: 0, r: 4, v: 0, sx: 0, sy: 0, w: 0, h: 0, col: [0.2, 0.28, 0.32], key: t === 'you' ? 'you' : t + ':' + id }; nodes.push(n); NB[n.key] = n; };
    G.SHOCKS.forEach(s => add('s', s.id, 1, s.col)); G.READS.forEach(r => add('r', r.id, r.ring, r.name)); G.HOLDINGS.forEach(h => add('h', h.id, 4, h.name)); add('you', 'you', 5, 'You, in this demo');
    nodesEl.addEventListener('click', e => { const n = nodes.find(q => q.el === e.target.closest('.nd')); if (!n) return; n.t === 's' ? addShock(n.id) : n.t === 'r' ? pick(n.id) : n.t === 'h' ? own(n.id) : amt.focus(); });
  }
  /* order in each ring, chosen so that branches cross as little as possible */
  const RING = { 1: ['agents', 'taiwan', 'rates', 'hormuz', 'suez', 'monsoon'], 2: ['seats', 'chips', 'oil', 'freight', 'food'], 3: ['rates', 'fear', 'rupee', 'power'], 4: ['soft', 'itserv', 'chip', 'car', 'bond', 'bank', 'gold', 'airline', 'oil', 'dc', 'ship', 'food'] };
  function layout() {
    const m = geo.map, put = (t, ring, span, bulge) => { const ids = RING[ring], n = ids.length; ids.forEach((id, i) => { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, a = NB[t + ':' + id], off = u * span / 2, back = bulge * u * u; if (narrow) { a.x = off; a.y = m.r[ring] - back + ((i & 1) && ring === 4 ? m.zig : 0); } else { a.x = m.r[ring] - back; a.y = off; } }); };
    put('s', 1, narrow ? m.span * 0.9 : m.s1, m.bulge * 0.62); put('r', 2, m.span * (narrow ? 0.8 : 0.8), m.bulge); put('r', 3, m.span * (narrow ? 0.62 : 0.66), m.bulge * 0.7); put('h', 4, m.span, m.bulge * (narrow ? 0.5 : 1.1)); const y = NB.you; if (narrow) { y.x = 0; y.y = m.r[5]; } else { y.x = m.r[5]; y.y = 0; }
    /* thin branches: everything that can reach something else */
    const out = [], seg = (a, b) => { const p = bez(a, b, a.ring === b.ring); let q = null; for (let i = 0; i <= 22; i++) { const o = at3(p, i / 22); if (q) out.push(q[0], q[1], mix(a.ring, b.ring, (i - 1) / 22), o[0], o[1], mix(a.ring, b.ring, i / 22)); q = o; } };
    G.SHOCKS.forEach(s => Object.keys(s.f).forEach(r => seg(NB['s:' + s.id], NB['r:' + r]))); G.LINKS.forEach(l => seg(NB['r:' + l[0]], NB['r:' + l[1]])); G.HOLDINGS.forEach(h => { Object.keys(h.s).forEach(r => seg(NB['r:' + r], NB['h:' + h.id])); seg(NB['h:' + h.id], NB.you); }); sc.setLines(new Float32Array(out));
  }
  function bez(a, b, same) {
    const dx = b.x - a.x, dy = b.y - a.y; if (narrow) { if (same) { const o = geo.map.gap * 0.45; return [a.x, a.y, a.x, a.y + o, b.x, b.y + o, b.x, b.y]; } return [a.x, a.y, a.x, a.y + dy * 0.52, b.x, b.y - dy * 0.52, b.x, b.y]; }
    if (same) { const o = geo.map.gap * 0.42; return [a.x, a.y, a.x + o, a.y + dy * 0.1, b.x + o, b.y - dy * 0.1, b.x, b.y]; } return [a.x, a.y, a.x + dx * 0.52, a.y, b.x - dx * 0.52, b.y, b.x, b.y];
  }
  const at3 = (p, t) => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; return [a * p[0] + b * p[2] + c * p[4] + d * p[6], a * p[1] + b * p[3] + c * p[5] + d * p[7]]; };

  /* ---- which grain travels which chain. The number of grains on a chain follows the money that travels down it ---- */
  const SN = 80, MAXP = 96, PX = new Float32Array(MAXP * SN), PY = new Float32Array(MAXP * SN), QX = new Float32Array(MAXP * SN), QY = new Float32Array(MAXP * SN), QA = new Float32Array(MAXP * SN), smax = new Float32Array(MAXP), pv = new Float32Array(MAXP), pk = new Float32Array(MAXP), ps = new Float32Array(MAXP);
  const X = new Float32Array(N * 3), V = new Float32Array(N), LU = new Float32Array(N), of = new Uint8Array(N), ph = new Float32Array(N), s1 = new Float32Array(N), s2 = new Float32Array(N), s3 = new Float32Array(N); { let q = 1; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < N; i++) { s1[i] = r(); s2[i] = r(); s3[i] = (r() + r() + r() - 1.5) * 1.25; ph[i] = s2[i]; } }
  const every = Object.fromEntries(G.HOLDINGS.map(h => [h.id, 1])), allEv = Object.fromEntries(G.SHOCKS.map(s => [s.id, 1])), BASE = (() => { const all = G.paths(every, allEv), out = [], c = {}; all.forEach(p => { const k = p.ev + p.via[0], q = 'h' + p.h; if ((c[k] || 0) < 1 || (c[q] || 0) < 1) { c[k] = (c[k] || 0) + 1; c[q] = (c[q] || 0) + 1; out.push(p); } }); return out.slice(0, 34); })();
  let lanes = [], flux = {}, fluxT = {}, snap = true, valDirty = true;
  const chain = p => (p.ev ? ['place:' + p.ev, 's:' + p.ev] : []).concat(p.via.map(r => 'r:' + r), 'h:' + p.h, 'you');
  function routes() {
    const act = plan.paths.filter(p => Math.abs(p.c) > 0.02).slice(0, MAXP - BASE.length), sum = act.reduce((a, p) => a + Math.pow(Math.abs(p.c), 0.8), 0), share = act.length ? 0.86 * clamp(sum / 3, 0.35, 1) : 0, cum = []; let c = 0; lanes = []; fluxT = {};
    act.forEach(p => { const k = chain(p); lanes.push({ k, on: 1, v: p.c < 0 ? -clamp(5 + Math.abs(G.impact(p.h, plan.x)) * 0.42, 5, 20) : 6 }); c += share * Math.pow(Math.abs(p.c), 0.8) / sum; cum.push(c); for (let i = 1; i < k.length; i++) fluxT[k[i - 1] + '>' + k[i]] = (fluxT[k[i - 1] + '>' + k[i]] || 0) + Math.abs(p.c); });
    BASE.forEach(p => { lanes.push({ k: chain(p), on: 0, v: 0 }); c += (1 - share) / BASE.length; cum.push(c); });
    for (let i = 0; i < N; i++) { let a = 0, b = cum.length - 1; while (a < b) { const m = (a + b) >> 1; cum[m] > s1[i] ? b = m : a = m + 1; } of[i] = a; }
  }

  /* ================= measuring the page ================= */
  const secs = {}, caps = $$('[data-a]').map(el => ({ el, a: +el.dataset.a, b: +el.dataset.b, s: el.closest('section').id, o: -1 })), hero = $('.hero'), leftEl = $('#left'), swapEl = $$('#swap p'), oneEl = $('#one'), oneB = $('#one b'), finEl = $('#fin'), marks = $$('.three a').map((a, i) => [a, $$('.bar i')[i]]); let over = 0, finTop = 300;
  function measure() {
    W = sc ? cv.clientWidth : innerWidth; H = sc ? cv.clientHeight : innerHeight; vh = innerHeight; narrow = W <= 1100;
    hero.style.setProperty('--ht', Math.min(0, vh - hero.offsetHeight) + 'px'); over = Math.max(0, hero.offsetHeight - vh); hero.style.setProperty('--over', over + 'px'); { const f = finEl.getBoundingClientRect(), t = $('#fin h2').getBoundingClientRect(); finTop = Math.round(t.top - f.top); $('#st3').style.setProperty('--ft', finTop + 'px'); } ['top', 'many', 'map', 'now'].forEach(id => { const r = document.getElementById(id).getBoundingClientRect(); secs[id] = { y: r.top + scrollY, h: r.height }; });
    if (!sc) return; nodesEl.classList.toggle('mid', narrow);
    dpr = clamp(devicePixelRatio || 1, 1, 2); dpr = Math.min(dpr, Math.sqrt(5.4e6 / (W * H))) * Math.pow(0.8, slow); sc.resize(W, H, dpr);
    const g = globeEl.getBoundingClientRect(), left = $('.left').getBoundingClientRect(), R = narrow ? Math.min(g.width * 0.42, g.height * 0.42) : Math.min(g.width * 0.86, H * 0.4, 440), side = parseFloat(getComputedStyle($('.dock')).paddingLeft);
    geo = { hx: g.left + g.width / 2 - W / 2, hyP: g.top - hero.getBoundingClientRect().top + g.height * (narrow ? 0.55 : 0.5), R, fade: narrow ? [-1e5, -9e4] : [left.right - 8, left.right + 84], bx: $('.brand').getBoundingClientRect().right - 40, tx: $('.top .btn').getBoundingClientRect().left + 40, side };
    geo.hy = H / 2 - geo.hyP; geo.Rf = Math.min(H * (narrow ? 0.29 : 0.37), W * (narrow ? 0.41 : 0.27)); geo.far = 3.2 * R * SC.RG / geo.Rf - SC.RG;
    const F0 = 3.2 * R, camD = SC.RG + geo.far; geo.Rg = F0 * SC.RG / Math.sqrt(camD * camD - SC.RG * SC.RG) / SC.EDGE;
    /* the whole map, in its own pixels, with the planet at 0,0 */
    const st2 = $('#st2').getBoundingClientRect(), hd = $('#h5').offsetTop + $('#h5').offsetHeight, dk = $('#dock').offsetTop;
    if (narrow) { const re = Math.min(W * 0.16, 74), top = hd + 14, room = Math.max(232, dk - top - 76), gap = (room - re * 1.1) / 5; geo.map = { re, ex: W / 2, ey: top + re * 0.75, gap, span: Math.min(W * 0.86, 620), bulge: gap * 0.55, zig: gap * 0.34, r: [0, 1, 2, 3, 4, 5].map(i => re * 0.5 + gap * (i + 0.15)) }; }
    else { const re = Math.min(H * 0.185, W * 0.115), ex = side + re * 1.02, ey = mix(96, dk, 0.51), you = W - side - 158, m0 = Math.min(dk - 180, 760) * 0.62, r1 = re * 1.42, gap = (you - ex - r1) / 4; geo.map = { re, ex, ey, gap, span: Math.min(dk - 40 - 140, 760), s1: clamp(2 * (ey - hd - 52), 210, m0), bulge: gap * 0.42, r: [0, r1, r1 + gap, r1 + gap * 2, r1 + gap * 3, r1 + gap * 4] }; }
    Object.values(L).concat(Object.values(E), nodes).forEach(l => { l.w = 0; }); layout(); snap = true;
  }

  /* ================= every frame ================= */
  let sNow = scrollY, last = 0, raf = 0, focus = 0, LK = null, view = null, cosList = null, lumDirty = true;
  const foc = {}, heroFocus = (() => { if (!SC) return 0; let b = 0, bd = -2; const p = G.dir(23, 79); for (let i = 0; i < N; i++) { const d = SC.dirs[i * 3] * p[0] + SC.dirs[i * 3 + 1] * p[1] + SC.dirs[i * 3 + 2] * p[2]; if (d > bd) { bd = d; b = i; } } return b; })();
  function proj(v) { const m = SC.spin(lon, lat), p = SC.turn(m, v), k = 3.2 / (3.2 - p[2]), l = LK || { x: geo.hx, y: geo.hy, R: geo.R }; return { x: l.x + p[0] * k * l.R, y: l.y + p[1] * k * l.R, z: p[2] }; }
  function inView(cam, Fp) {
    if (!cosList) { cosList = new Float32Array(N); const d = SC.dirs, f = heroFocus * 3; for (let i = 0; i < N; i++) cosList[i] = d[i * 3] * d[f] + d[i * 3 + 1] * d[f + 1] + d[i * 3 + 2] * d[f + 2]; cosList.sort(); cosList.reverse(); }
    let a = 0, b = N; const half = Math.hypot(W, H) / 2, hz = Math.acos(SC.RG / cam); let lo = 0, hi = hz; for (let i = 0; i < 24; i++) { const q = (lo + hi) / 2; Fp * SC.RG * Math.sin(q) / (cam - Math.cos(q) * SC.RG) < half ? lo = q : hi = q; }
    const c = Math.cos(Math.min(Math.PI, lo * Math.PI / Math.acos(SC.RG / (SC.RG + geo.far)) * 1.04)); while (a < b) { const m = (a + b) >> 1; cosList[m] > c ? a = m + 1 : b = m; } return Math.max(1, a);
  }
  const setO = (c, o, y) => { if (Math.abs(o - c.o) < 0.004 && o !== 0 && o !== 1 && y === c.y) return; if (o === c.o && y === c.y) return; c.o = o; c.y = y; c.el.style.setProperty('--o', o.toFixed(3)); c.el.style.setProperty('--y', y.toFixed(1) + 'px'); c.el.style.visibility = o < 0.01 ? 'hidden' : 'visible'; };

  /* the camera over the map: where it looks (f, map pixels), where on screen that sits (a), how close (z) */
  function camera(p, pf, ease) {
    const m = geo.map, mn = plan.main, tgt = mn ? { a: mn.ev ? 's:' + mn.ev : 'r:' + mn.via[0], b: 'r:' + mn.via[mn.via.length - 1], c: 'h:' + mn.h } : { a: 's:hormuz', b: 'r:oil', c: 'h:airline' };
    ['a', 'b', 'c'].forEach(k => { const n = NB[tgt[k]], f = foc[k] || (foc[k] = { x: n.x, y: n.y }); f.x += (n.x - f.x) * ease; f.y += (n.y - f.y) * ease; });
    const ax = W * (narrow ? 0.5 : 0.66), ay = H * (narrow ? 0.36 : 0.36), Z = narrow ? 1.75 : 1.7, you = NB.you, off = narrow ? 0 : 0.12 * W;
    const keys = [[0, { x: 0, y: 0 }, W / 2 + (narrow ? 0 : W * 0.17), H / 2 - (narrow ? H * 0.12 : 0), geo.Rg / m.re], [0.12, foc.a, ax, ay, Z], [0.21, foc.a, ax - off * 0.3, ay, Z], [0.29, foc.b, ax, ay, Z], [0.38, foc.b, ax - off * 0.4, ay, Z], [0.46, foc.c, ax, ay, Z], [0.55, foc.c, ax - off * 0.3, ay, Z], [0.63, you, ax, ay, Z * 1.05], [0.71, you, ax - off * 0.2, ay, Z * 1.05], [0.80, { x: 0, y: 0 }, m.ex, m.ey, 1], [2, { x: 0, y: 0 }, m.ex, m.ey, 1]];
    let i = 0; while (i < keys.length - 2 && p > keys[i + 1][0]) i++; const A = keys[i], B = keys[i + 1], t = still ? (p >= B[0] - 0.02 ? 1 : 0) : smooth(A[0], B[0], p);
    /* mix two views: find what each shows at the anchor of the mixed one */
    const z = Math.exp(mix(Math.log(A[4]), Math.log(B[4]), t)), sx = mix(A[2], B[2], t), sy = mix(A[3], B[3], t); let fx = mix(A[1].x, B[1].x, t), fy = mix(A[1].y, B[1].y, t);
    let c = { z, x: sx - fx * z, y: sy - fy * z };
    if (pf > 0) { const e = still ? 1 : smooth(0, 0.34, pf), z1 = narrow ? 1.3 : 1.42, zz = Math.exp(mix(Math.log(c.z), Math.log(z1), e)), at = anchor(), yx = mix(c.x + you.x * c.z, at[0], e), yy = mix(c.y + you.y * c.z, at[1], e); c = { z: zz, x: yx - you.x * zz, y: yy - you.y * zz }; }
    return c;
  }
  const place3 = () => { const a = anchor(); return narrow ? [a[0], mix(a[1], (70 + finTop) / 2, open)] : [mix(a[0], W * 0.71, open), a[1]]; };
  const anchor = () => narrow ? [W * 0.5, H * 0.33] : [W * 0.68, H * 0.46];

  /* ================= the last stage ================= */
  /* 1 to 100 times faster, 100 times again, then no time left. The clock is 90 days divided by the speed */
  const rate = p => Math.pow(10, 2 * smooth(0.05, 0.22, p) + 2 * smooth(0.30, 0.43, p) + 3.4 * smooth(0.47, 0.58, p));
  function clock(p) { const sec = 7776000 / rate(p), t = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`; return sec >= 172800 ? t(Math.round(sec / 86400), 'day') : sec >= 7200 ? t(Math.floor(sec / 3600), 'hour') : sec >= 120 ? t(Math.round(sec / 60), 'minute') : sec >= 4 ? t(Math.round(sec), 'second') : 'Now'; }
  /* every shock at once, only while the last stage is on screen */
  let surge = null;
  function setSurge(on) { if (on === !!surge) return; if (on) { surge = { act: st.act, pins: st.pins }; st.act = Object.fromEntries(G.SHOCKS.map(s => [s.id, 1])); st.pins = {}; } else { st.act = surge.act; st.pins = surge.pins; surge = null; } changed(null, false, on && !still); }
  let fall = 0, open = 0, SX = 0, SY = 0; const hole = [0, 0];
  /* everything falls into one point, the nearest first */
  const FN = 512, FC = new Float32Array(FN + 1), FS = new Float32Array(FN + 1), FK = new Float32Array(FN + 1); let fIn = 1, fAt = -1;
  function falling() { fIn = FN / (W * 0.95); if (fAt === fall) return; fAt = fall; for (let i = 0; i <= FN; i++) { const q = clamp(fall * 1.9 - 0.9 * i / FN, 0, 1), e = q * q * (3 - 2 * q), k = Math.pow(1 - e, 1.7), g = 3.6 * e * e; FC[i] = Math.cos(g) * k; FS[i] = Math.sin(g) * k; FK[i] = k; } }
  function sink(px, py) { if (fall <= 0) { hole[0] = px; hole[1] = py; return 1; } const dx = px - SX, dy = py - SY; let i = Math.sqrt(dx * dx + dy * dy) * fIn | 0; if (i > FN) i = FN; const c = FC[i], s = FS[i]; hole[0] = SX + dx * c - dy * s; hole[1] = SY + dx * s + dy * c; return FK[i]; }

  /* the new place: every point of the globe becomes a ring, every ring is linked through every other. The grains are strung on them */
  const NR = 400, RC = new Float32Array(NR), RS = new Float32Array(NR), RP = new Float32Array(NR), rv0 = [0, 0], rv1 = [0, 0]; for (let i = 0; i < NR; i++) { const a = Math.acos(1 - 2 * (i + 0.5) / NR) / 2; RC[i] = Math.cos(a); RS[i] = Math.sin(a); RP[i] = i * 2.39996323; }
  const s3s = Uint8Array.from(s1, v => (v * 7919) % 1 < 0.3 ? 1 : 0);   // three in ten are drawn as lights, the rest as dust
  const BC = new Float32Array(N), BS = new Float32Array(N), PV = new Float32Array(N), HC = new Float32Array(NR), HS = new Float32Array(NR);
  let onRing = null, V3 = [1, 0, 0, 0, 1, 0, 0, 0, 1], turn4 = 0.6; const CAM = 5.4, TOPR = 9, ARM = new Float32Array(NR * 7), RD = new Float32Array(NR * 10), far = new Float32Array(NR);
  function strung() { const ord = Array.from({ length: N }, (_, i) => i).sort((a, b) => pct[a] - pct[b]); onRing = new Uint16Array(N); const cnt = new Uint16Array(NR), per = N / NR; ord.forEach((g, i) => { const r = Math.min(NR - 1, Math.floor(i / per)), u = (cnt[r]++) / per * 6.2831853; onRing[g] = r; BC[g] = Math.cos(u); BS[g] = Math.sin(u); PV[g] = pct[g] * 0.3; }); }
  function level3(dt, t) {
    if (!onRing || valDirty3) { strung(); valDirty3 = false; }
    turn4 += (still ? 0 : dt) * 0.115; for (let i = 0; i < 2; i++) rv0[i] += (rv1[i] - rv0[i]) * (still ? 1 : 1 - Math.exp(-dt * 2.4));
    const ay = 0.5 + rv0[0] * 0.55 + (still ? 0 : Math.sin(t * 0.11) * 0.25), ax = 0.95 + rv0[1] * 0.4, cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax); V3 = [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy];
    const at = place3(), S = (narrow ? Math.min(W * 0.19, Math.max(H * 0.072, (finTop - 70) * 0.27)) : Math.min(H * 0.225, W * 0.155)) * (still ? 1 : open), ox = at[0] - W / 2, oy = H / 2 - at[1], ca = Math.cos(turn4), sa = Math.sin(turn4), q = still || snap3 ? 1 : 1 - Math.exp(-dt * 14); snap3 = false;
    /* each ring is a circle: its middle and two arms, turned to the camera */
    let rn = 0; for (let r = 0, o = 0; r < NR; r++, o += 7) {
      const c = RC[r], s = RS[r], b = RP[r], mx = c * Math.cos(b) * sa, my = s * ca - c * Math.sin(b) * sa, R = Math.min(0.9999, Math.hypot(mx, my)), t0 = Math.atan2(my, mx), h = 1 - R * R;
      for (let e = 0; e < 2; e++) { const u = t0 + e * Math.PI / 2, k = e ? 1 / Math.sqrt(h) : 1 / h, x4 = (c * Math.cos(u + b) * ca - s * Math.sin(u) * sa) * k, y4 = c * Math.sin(u + b) * k, z4 = s * Math.cos(u) * k; for (let q = 0; q < 3; q++) ARM[o + e * 3 + q] = V3[q] * x4 + V3[q + 3] * y4 + V3[q + 6] * z4; } ARM[o + 6] = R; { const u = t * (0.012 + 0.018 * ((r * 0.618034) % 1)) * 6.2831853; HC[r] = Math.cos(u); HS[r] = Math.sin(u); } far[r] = smooth(TOPR, TOPR * 0.3, 1 / Math.sqrt(h));
      if (far[r] > 0.01 && !(narrow && r % 10 > 6)) { const p = rn++ * 10; RD[p] = ARM[o]; RD[p + 1] = ARM[o + 1]; RD[p + 2] = ARM[o + 2]; RD[p + 3] = R; RD[p + 4] = ARM[o + 3]; RD[p + 5] = ARM[o + 4]; RD[p + 6] = ARM[o + 5]; RD[p + 7] = far[r]; RD[p + 8] = (r + 0.5) / NR; RD[p + 9] = (r * 0.618034) % 1; }
    }
    sc.setRings(RD.subarray(0, rn * 10), rn);
    for (let i = 0, j = 0; i < N; i++, j += 3) {
      const r = onRing[i], o = r * 7, hc = HC[r], hs = HS[r], bc = BC[i], bs = BS[i], c = bc * hc - bs * hs + ARM[o + 6], s = bs * hc + bc * hs, Z3 = ARM[o + 2] * c + ARM[o + 5] * s, w = CAM - Z3, g = w > 0.3 ? CAM / w : 18, AX = (ARM[o] * c + ARM[o + 3] * s) * g, AY = (ARM[o + 1] * c + ARM[o + 4] * s) * g, X0 = ox + AX * S, Y0 = oy + AY * S;
      let vis = 0.1; if (w < 0.9) vis = 0; else if (s3s[i]) { vis = 0.1 + g * g; if (vis > 3.8) vis = 3.8; const m2 = AX * AX + AY * AY; if (m2 < 2.4) vis *= 0.42 + 0.24 * m2; } vis *= far[r] * open;
      X[j] += (X0 - X[j]) * q; X[j + 1] += (Y0 - X[j + 1]) * q; X[j + 2] = Z3 * 12; LU[i] += (vis - LU[i]) * q;
    }
    V.set(PV); sc.setX(X); sc.setVal(V); sc.setLum(LU); snap = true; valDirty = lumDirty = true;
    return { x: ox, y: oy, s: S, cam: CAM, w: narrow ? 1.9 : 2.9, i: 1.05 * smooth(0.02, 0.4, open) };
  }
  /* one light at a time says where your money ends in it */
  let snap3 = true, valDirty3 = true, one = -1, oneT = 0; const ptr = { x: -1, y: -1, t: 0 };
  function pickOne(on, dt) {
    if (!on) { if (one >= 0) { one = -1; oneEl.classList.remove('on'); } return; } oneT -= dt; const sx = i => X[i * 3] + W / 2, sy = i => H / 2 - X[i * 3 + 1];
    if (ptr.t > 0) { ptr.t = 0; let b = -1, bd = narrow ? 60 : 46; for (let i = 0; i < N; i++) { if (LU[i] < 0.5) continue; const d = Math.hypot(sx(i) - ptr.x, sy(i) - ptr.y) - LU[i] * 3; if (d < bd) { bd = d; b = i; } } if (b >= 0) setOne(b, 4.5); }
    const out = i => sx(i) < W * (narrow ? 0.06 : 0.5) || sx(i) > W * 0.95 || sy(i) < 96 || sy(i) > (narrow ? finTop - 42 : H * 0.74) || LU[i] < 0.6;
    if (one < 0 || oneT <= 0 || out(one)) for (let k = 0; k < 60; k++) { const i = Math.random() * N | 0; if (!out(i) && LU[i] > 1 && LU[i] < 2.4) { setOne(i, 3.4); break; } }
    if (one >= 0) { const l = sx(one) > W - (narrow ? 150 : 210); if (l !== oneEl.classList.contains('l')) { oneEl.classList.toggle('l', l); oneW = 0; } if (l && !oneW) oneW = oneEl.offsetWidth; oneEl.style.transform = `translate3d(${(sx(one) - (l ? oneW : 0)).toFixed(1)}px,${sy(one).toFixed(1)}px,0)`; }
  }
  let oneW = 0; function setOne(i, t) { if (i !== one) { one = i; oneW = 0; oneB.textContent = G.about(st.amount * (1 + pct[i] / 100), st.cur); } oneT = t; oneEl.classList.add('on'); }

  let spun = 0, swapNow = 0, markNow = -1;
  function frame(now) {
    if (later.length) doLater();
    if (begun < 3 && ++begun === 3) topEl.style.background = '';
    if (sc && over > 0) { const m = scrollY > 2 && scrollY < over + vh ? Math.round(Math.min(scrollY, over)) : -1; if (m !== hero.mk) { hero.mk = m; hero.style.maskImage = hero.style.webkitMaskImage = m < 0 ? '' : `linear-gradient(transparent ${m + 58}px,#000 ${m + 84}px)`; } } else if (hero.mk > -1) { hero.mk = -1; hero.style.maskImage = hero.style.webkitMaskImage = ''; }
    /* slow frames can be the device holding every page to 30 a second to save power. Rest for 8 frames and time them: if the pace does not pick up, drawing less sharply would gain nothing */
    if (frame.rest) { const g = (now - last) / 1000; last = now; if (frame.rest < 7) frame.cap = Math.min(frame.cap || 1, Math.max(0.001, g)); if (!--frame.rest) frame.bad = frame.cap > 0.026 ? 0 : 50; raf = requestAnimationFrame(frame); return; }
    raf = 0; const dt = Math.min(0.1, (now - last) / 1000 || 0.016), t = still ? 40 : now / 1000; if (!still && last && dt > Math.max(0.026, frame.cap * 1.3)) { if (++frame.bad > 50 && slow < 3) { if (frame.cap) { slow++; frame.bad = -60; measure(); } else frame.rest = 8; } } else if (frame.bad > 0) frame.bad -= 0.5; last = now;
    const sy = scrollY; sNow = still ? sy : Math.abs(sy - sNow) > vh * 5 ? sy : sNow + (sy - sNow) * (1 - Math.exp(-dt * (narrow ? 13 : 7.5))); const s = sNow;
    const pr = id => { const o = secs[id]; return (s - o.y) / Math.max(1, o.h - vh); }, seg = (a, b) => clamp((s - a) / (b - a), 0, 1), step = v => still ? (v < 0.5 ? 0 : 1) : v, a0 = over, pm = pr('many'), pp = pr('map'), pf = pr('now');

    /* ---- the world runs ---- */
    if (!still && plan) {
      if (!st.paused && !document.hidden && pf <= 0) { if (holdT > 0) holdT -= dt; else if (!$('#amt').matches(':focus')) { feedT += dt; if (feedT > (fi < 0 ? 2.4 : 7.5)) feedNext(); } }
      noise.forEach((v, k) => { const j = JIT[G.READS[k].id]; noise[k] = v + (-v * 0.5 * dt) + (Math.random() - 0.5) * j * Math.sqrt(dt) * 2.2; }); G.step(x, st.act, st.pins, null, dt); for (let k = 0; k < K; k++) xs[k] = typeof st.pins[G.READS[k].id] === 'number' ? x[k] : x[k] + noise[k];
      if (++frame.n % 4 === 0) paintLive(); if (s < secs.top.h) sparks(t);
    }
    if (flood[2] < floodMax && flood[2] < 9e4) { const u = clamp((now - floodT) / 1500, 0, 1), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; flood[2] = floodMax * e; if (u >= 1) { old = page; flood = [0, 0, 1e5]; } }
    waves.forEach((w, i) => { if (w[4]) { const q = (now - waveT[i]) / 1000; w[3] = q * 1.05; w[4] = 0.13 * Math.max(0, 1 - q / 3.1); } });
    if (!sc) { if (!still) kick(); return; }

    caps.forEach(c => { const p = c.s === 'many' ? pm : c.s === 'map' ? pp : pf, o = still ? (p >= c.a && p < c.b ? 1 : 0) : smooth(c.a, c.a + 0.022, p) * (1 - smooth(c.b - 0.022, c.b, p)), pinned = c.s === 'now' || c.el.id === 'dock' || c.el.id === 'h5'; setO(c, o, still || pinned ? 0 : ((c.a + c.b) / 2 - p) * (c.s === 'many' ? 120 : 200)); });
    const hf = 1 - smooth(a0 + 6, a0 + vh * 0.2, sy); hero.style.setProperty('--hf', hf.toFixed(3));
    $('#st1').style.setProperty('--sh', smooth(0, 0.06, pm) * (1 - smooth(0.95, 1, pm))); $('#st2').style.setProperty('--sh', smooth(-0.05, 0.04, pp) * (1 - smooth(0.70, 0.78, pp))); $('#st3').style.setProperty('--sh', smooth(0, 0.06, pf).toFixed(3)); $('#st3').style.setProperty('--fo', smooth(0.82, 0.9, pf).toFixed(3)); if (still) setSurge(pf > 0.27); else if (pf > 0.31) setSurge(true); else if (pf < 0.29) setSurge(false);

    /* ---- out from one world to 25,000, once ---- */
    const z = step(seg(a0, secs.many.y + 0.45 * (secs.many.h - vh))), m = step(seg(secs.map.y - vh * 0.52, secs.map.y + 0.075 * (secs.map.h - vh))); fall = still ? (pf > 0.5 ? 1 : 0) : clamp((pf - 0.46) / 0.15, 0, 1); open = still ? fall : smooth(0.60, 0.86, pf); const deep = fall >= 1, fast = still ? 0 : 0.45 * smooth(0.05, 0.22, pf) + 0.55 * smooth(0.30, 0.43, pf), off = Math.max(still ? (pm > 0.55 ? 1 : 0) : smooth(0.44, 0.5, pm), m > 0 ? 1 : 0);
    const sideX = narrow ? 0 : W * 0.17, midY = narrow ? H * 0.12 : 0, e = z * 0.55 + 0.45 * smooth(0, 1, z), d = Math.exp(mix(Math.log(3.2), Math.log(geo.far), e)), turnT = smooth(0.42, 0.98, z), ll = SC.latlon; focus = heroFocus;
    /* the globe turns to the place that the world is about */
    const evs = ev0(), place = evs.length ? G.shock(evs[0]) : null, wantLon = place ? place.lon + (still ? 0 : Math.sin(t / 3.6) * 7) : face.lon + (still ? 0 : 20), wantLat = place ? clamp(place.lat * 0.75, -10, 30) : 14, q0 = still ? 1 : 1 - Math.exp(-dt * (place ? 1.9 : 0.2)); face.lon = wrap(face.lon + wrap(wantLon - face.lon) * q0); face.lat += (wantLat - face.lat) * q0;
    let gLon = ll[heroFocus * 2 + 1]; gLon += wrap(face.lon - gLon) * turnT; const gLat = mix(ll[heroFocus * 2], face.lat, turnT);
    const c = smooth(0, 0.42, z), hy = narrow ? Math.min(H / 2 - (geo.hyP - Math.min(s, over)), midY) : H / 2 - geo.hyP, cx = mix(geo.hx, sideX, c), cy = mix(hy, midY, c);

    /* ---- the planet turns by itself, or towards what was hit ---- */
    if (m > 0) { const back = place ? 24 * smooth(0, 1, m) : 0; spun = pf > 0 ? spun + dt * 130 * fast : spun * Math.exp(-dt * 3); lon = wrap(face.lon - back + spun); lat = face.lat; }
    else if (!drag) {
      if (mode === 'idle') { if (!still) lon += 5 * dt; lat += (16 - lat) * Math.min(1, dt * 1.5); }
      else if (mode === 'aim') { const sway = still ? 0 : Math.sin((now - aimT) / 4200) * 9, q = still ? 1 : 1 - Math.exp(-dt * 3.2); lon += wrap(tLon + sway - lon) * q; lat += (tLat - lat) * q; }
      lon = wrap(lon);
    }
    Object.values(E).forEach(o => { const a = st.act[o.s.id] || 0; o.on += (a - o.on) * (still ? 1 : 1 - Math.exp(-dt * 2.2)); }); sc.sail(still ? 0.016 : dt * (1 + 5 * fast), Object.fromEntries(Object.keys(E).map(k => [k, E[k].on])));

    /* ---- the map ---- */
    const cam = camera(clamp(pp, 0, 1), pf, snap || still ? 1 : 1 - Math.exp(-dt * 3.4)), grow = still ? (pp < 0.2 ? 1 : pp < 0.36 ? 3 : pp < 0.54 ? 4 : 5) : [[0.02, 0.10, 0, 1.15], [0.20, 0.31, 0, 1.95], [0.37, 0.47, 0, 1], [0.54, 0.65, 0, 1.0]].reduce((a, g) => a + smooth(g[0], g[1], pp) * g[3], 0), mapOn = m > 0;
    const you = NB.you; SX = cam.x + you.x * cam.z - W / 2; SY = H / 2 - cam.y - you.y * cam.z; falling(); let ring = null; if (deep) ring = level3(dt, t); else { snap3 = true; if (mapOn) lay(cam, grow, dt, t, fast); }
    const sg = !F ? 0 : pm < 0.5 ? 0 : clamp(1 + Math.floor((pm - 0.5) / 0.075), 1, TOP + 1); stage(sg);
    if (off > 0 && !mapOn) { const q = still ? 1 : 1 - Math.exp(-dt * 4.5); let mv = 0; for (let i = 0; i < N; i++) { const w = mask[i] >= sg ? 1 : 0, g = w - LU[i]; if (g) { LU[i] = Math.abs(g) < 0.01 ? w : LU[i] + g * q; mv = 1; } } if (mv || lumDirty) { sc.setLum(LU); lumDirty = false; } }
    if (!mapOn) { snap = true; if (valDirty && pct) { V.set(pct); sc.setVal(V); valDirty = false; } }

    const ek = sink(cam.x - W / 2, H / 2 - cam.y), er = geo.map.re * cam.z * ek, earth = mapOn && !deep ? { x: hole[0], y: hole[1], R: Math.max(1, er), lon, lat, a: smooth(0.25, 0.95, m) * smooth(0, 0.06, ek), out: 1 } : null, rip = new Float32Array(12);
    if (mapOn && !deep && !still) ripT.forEach((r, i) => { const q = (now - r) / 1000; if (q < 4.2 && q > 0) { rip.set([earth.x, earth.y, er * 0.9 + q * geo.map.gap * cam.z * 1.15, 0.30 * Math.pow(1 - q / 4.2, 1.5) * (1 - fall) * m], i * 4); } });
    const at = place3(), gx = deep ? at[0] - W / 2 : SX, gy = deep ? H / 2 - at[1] : SY, fl = still ? 0 : fall * fall, unit = Math.min(W, H);
    view = { t, R: geo.R, d, cx, cy, gLon, gLat, focus, page, old, flood, lon, lat, m, grain: deep ? (narrow ? 0.8 : 1.05) : (narrow ? 1.25 : 1.75) * Math.pow(cam.z, 0.42), off, swirl: narrow ? 46 : 62, sea: smooth(0.25, 0.7, z), fade: mapOn ? [-1e5, -9e4] : geo.fade, waves, day: (now - changedT) / 1000 * 15 + (still ? 90 : 0), rip,
      earth, cam: mapOn && !deep ? { x: cam.x - W / 2, y: H / 2 - cam.y, z: cam.z, grow, a: 0.34 * smooth(0.4, 1, m) * (1 - smooth(0, 0.3, fall)), c: [0.42, 0.56, 0.62] } : null, beam: mapOn && !deep ? 0.95 * fast * smooth(0, 0.12, 1 - fall) : 0, ring,
      glow: mapOn && (fast > 0 || deep) ? [gx, gy, deep ? mix(16, unit * 0.085, open) : mix(12, 16, fl) + 5 * fast, deep ? mix(2.6, 0.5, Math.sqrt(open)) : 0.35 * fast + 2.25 * fl, deep ? mix(6, unit * 1.5, open * open) : mix(unit * 0.62, 6, Math.pow(fl, 0.6)), deep ? 0.9 * Math.pow(1 - open, 2.2) : 0.75 * smooth(0.12, 0.6, fall)] : null,
      balls: mapOn && !deep ? nodes.map(n => [n.gx, n.gy, n.r * Math.pow(cam.z, 0.6) * n.show * Math.max(n.t === 'you' ? 1 - smooth(0.8, 1, fall) : 0, n.gk), n.col, n.show]) : null };
    LK = sc.draw(view); if (mapOn) LK = { x: earth ? earth.x : gx, y: earth ? earth.y : gy, R: er, q: 1, disc: 0, cam: LK.cam, F: LK.F };

    /* ---- header, words over the picture ---- */
    const dark = (px, py) => mapOn || LK.R < 11 || Math.hypot(px - W / 2 - LK.x, H / 2 - py - LK.y) > LK.disc;
    root.classList.toggle('spl', dark(geo.bx, 34)); root.classList.toggle('spr', dark(geo.tx, 34));
    if (pf > 0) { const c = still ? (pf < 0.27 ? clock(0.26) : pf < 0.5 ? clock(0.45) : 'Now') : clock(pf); if (leftEl.textContent !== c) leftEl.textContent = c; const k = pf < 0.062 ? 0 : pf < 0.35 ? 1 : pf < 0.485 ? 2 : 3; if (k !== swapNow) { swapNow = k; swapEl.forEach((e, i) => e.classList.toggle('on', i === k)); } }
    pickOne(deep && open > 0.9 && pf > 0.88, dt);
    /* the three marks: how far through the page you are */
    const top2 = secs.map.y - vh * 0.52, top3 = secs.now.y, done = [clamp(s / top2, 0, 1), seg(top2, top3), clamp(pf / 0.9, 0, 1)], cur = done[2] > 0 ? 2 : done[1] > 0 ? 1 : 0; marks.forEach((a, i) => { const v = done[i].toFixed(3); if (a.v !== v) { a.v = v; a.forEach(e => e && e.style.setProperty('--p', v)); } }); if (cur !== markNow) { markNow = cur; marks.forEach((a, i) => i === cur ? a[0].setAttribute('aria-current', 'step') : a[0].removeAttribute('aria-current')); }
    labels(mapOn ? 0 : (1 - smooth(0.04, 0.24, LK.q)) * hf); names(mapOn && !deep ? smooth(0.7, 1, m) * (1 - smooth(0, 0.12, fall)) : 0, cam, grow, pf, pp);
    if (pm > 0.12 && pm < 0.46) { const n = num(inView(LK.cam, LK.F)); if (cntEl.textContent !== n) cntEl.textContent = n; }
    if (!still && !document.hidden) kick();
  }
  frame.bad = 0; frame.cap = 0; frame.rest = 0; frame.n = 0; const cntEl = $('#cnt'); function kick() { if (!raf) raf = requestAnimationFrame(frame); }

  /* ---- place every node and every grain ---- */
  const SLATE = [0.24, 0.33, 0.37], c01 = c => [c[0] / 255, c[1] / 255, c[2] / 255], P0 = new Float32Array(24);
  let laneTurn = 0; const ZR = Float32Array.from(s1, v => (v * 997 % 1 - 0.5) * 34);
  function lay(cam, grow, dt, t, fast) {
    const q = still || snap ? 1 : 1 - Math.exp(-dt * 5), w = G.weights(st.units), nH = held().length;
    nodes.forEach(n => {
      n.sx = cam.x + n.x * cam.z; n.sy = cam.y + n.y * cam.z; n.gk = sink(n.sx - W / 2, H / 2 - n.sy); n.gx = hole[0]; n.gy = hole[1]; let v = 0, r = 4, on = true;
      if (n.t === 's') { const a = E[n.id].on; v = (sig[n.id] || 0) * a / Math.max(0.01, st.act[n.id] || 1); r = 5 + 8 * a; on = a > 0.05; if (on) v = Math.min(v * 1.3, -2.5); }
      else if (n.t === 'r') { const k = G.IX[n.id], a = Math.abs(x[k]) / G.READS[k].big; G.HOLDINGS.forEach(h => { if (w[h.id] && h.s[n.id]) v += w[h.id] * h.s[n.id][0] * x[k]; }); v *= 1.9; r = 4.5 + 10 * Math.sqrt(Math.min(1.4, a)); on = a > 0.09; if (on && v > -1.6 && v < 1) v = -1.6; }
      else if (n.t === 'h') { v = G.impact(n.id, x); on = !!st.units[n.id]; r = on ? 5 + 13 * Math.sqrt(Math.min(1, Math.abs(v) / 45)) : 3.4; }
      else { v = live; r = narrow ? 15 : 22; }
      if (narrow) r *= 0.72; const col = on ? c01(n.t === 'you' ? page : G.heat(v)) : SLATE; n.v = v; n.on = on; n.r += (r - n.r) * q; for (let i = 0; i < 3; i++) n.col[i] += (col[i] - n.col[i]) * q; n.show = smooth(n.ring - 0.45, n.ring - 0.02, grow);
    });
    const amp0 = narrow ? 4.6 : 8.4; Object.keys(Object.assign({}, flux, fluxT)).forEach(k => { flux[k] = (flux[k] || 0) + ((fluxT[k] || 0) - (flux[k] || 0)) * q; if (flux[k] < 0.001 && !fluxT[k]) delete flux[k]; });
    const place = k => { const p = SC.turn(SC.spin(lon, lat), E[k].v), g = 3.2 / (3.2 - p[2]), f = p[2] > 0.05 ? 1 : 1 / Math.max(0.3, Math.hypot(p[0], p[1]) * g); return { x: p[0] * g * f * geo.map.re, y: -p[1] * g * f * geo.map.re, ring: 0 }; }, pl = {};
    const turnOf = snap || still ? -1 : (laneTurn ^= 1);
    lanes.forEach((l, li) => {
      if (turnOf >= 0 && (li & 1) !== turnOf && l.done) return; l.done = 1;
      const pts = l.k.map(k => k.startsWith('place:') ? (pl[k] || (pl[k] = place(k.slice(6)))) : NB[k]), n = pts.length - 1, o = li * SN; let sm = 0, cur = -1, b = null, a = null, z = null, A = 0;
      for (let i = 0; i < SN; i++) {
        const u = i / (SN - 1) * n, j = Math.min(n - 1, Math.floor(u)), f = u - j; if (j !== cur) { cur = j; a = pts[j]; z = pts[j + 1]; b = bez(a, z, a.ring === z.ring); A = l.on ? 1.6 + amp0 * Math.sqrt(flux[l.k[j] + '>' + l.k[j + 1]] || 0) : 1.4; }
        const g = 1 - f, c0 = g * g * g, c1 = 3 * g * g * f, c2 = 3 * g * f * f, c3 = f * f * f, px = c0 * b[0] + c1 * b[2] + c2 * b[4] + c3 * b[6], py = c0 * b[1] + c1 * b[3] + c2 * b[5] + c3 * b[7]; PX[o + i] = px; PY[o + i] = py;
        const tx = g * g * (b[2] - b[0]) + 2 * g * f * (b[4] - b[2]) + f * f * (b[6] - b[4]), ty = g * g * (b[3] - b[1]) + 2 * g * f * (b[5] - b[3]) + f * f * (b[7] - b[5]), h = Math.sqrt(tx * tx + ty * ty) || 1; QX[o + i] = -ty / h; QY[o + i] = tx / h; QA[o + i] = A * (0.42 + 0.58 * Math.sin(Math.PI * f));
        if (mix(a.ring, z.ring, f) <= grow + 0.02) sm = i / (SN - 1);
      }
      smax[li] = Math.max(0.012, sm); pv[li] = l.v; pk[li] = l.on; ps[li] = (l.on ? 0.17 : 0.06) / Math.max(1, n / 4);
    });
    const zc = cam.z, za = Math.pow(cam.z, 0.8), ox = cam.x - W / 2, oy = H / 2 - cam.y, es = still || snap ? 1 : 1 - Math.exp(-dt * 9), ev = still || snap ? 1 : 1 - Math.exp(-dt * 6), D = still ? 0 : dt * (1 + 2.6 * fast), dim = 1 - 0.45 * fast, fell = fall > 0;
    if (fast > 0.01) beams(cam, zc, za, ox, oy);
    for (let i = 0, j = 0; i < N; i++, j += 3) {
      const p = of[i], on = pk[p]; let u = ph[i] + D * ps[p] * (0.75 + 0.5 * s2[i]), hop = false; if (u >= 1) { u -= 1; hop = true; } ph[i] = u;
      const s = u * smax[p] * (SN - 1), k = Math.min(SN - 2, s | 0), f = s - k, o = p * SN + k, am = (QA[o] + (QA[o + 1] - QA[o]) * f) * s3[i], x0 = (PX[o] + (PX[o + 1] - PX[o]) * f) * zc + QX[o] * am * za, y0 = (PY[o] + (PY[o + 1] - PY[o]) * f) * zc + QY[o] * am * za, ee = hop ? 1 : es; let X0 = ox + x0, Y0 = oy - y0, kk = 1; if (fell) { const dx = X0 - SX, dy = Y0 - SY; let z = Math.sqrt(dx * dx + dy * dy) * fIn | 0; if (z > FN) z = FN; const fc = FC[z], fs = FS[z]; kk = FK[z]; X0 = SX + dx * fc - dy * fs; Y0 = SY + dx * fs + dy * fc; }
      X[j] += (X0 - X[j]) * ee; X[j + 1] += (Y0 - X[j + 1]) * ee; X[j + 2] = ZR[i];
      const g = s / (SN - 1), v0 = on ? (pv[p] < 0 ? pv[p] * (0.35 + 0.65 * g) : -1.2 + (pv[p] + 1.2) * g) : 0, eg = (u < 0.5 ? u : 1 - u) * 16, l0 = (on ? dim : 0.22) * (eg < 1 ? eg : 1) * (0.3 + 0.7 * kk); V[i] += (v0 - V[i]) * ev; LU[i] = hop ? 0 : LU[i] + (l0 - LU[i]) * ev;
    }
    sc.setX(X); sc.setVal(V); sc.setLum(LU); snap = false; valDirty = true; lumDirty = true;
  }

  /* at full speed the grains blur into beams: two edges of light along every chain that carries money */
  const BM = new Float32Array(MAXP * (SN * 2 + 2) * 7);
  function beams(cam, zc, za, ox, oy) {
    let o = 0, n = 0; const now = performance.now() * 0.0011;
    for (let li = 0; li < lanes.length; li++) {
      const l = lanes[li]; if (!l.on) continue; const b = li * SN, m = Math.min(SN - 1, Math.floor(smax[li] * (SN - 1))) & ~1; if (m < 4) continue; const col = l.v < 0 ? 0.06 + 0.42 * (1 - Math.min(1, -l.v / 20)) : 0.86;
      for (let i = 0; i <= m; i += 2) {
        const k = b + i, kk = sink(ox + PX[k] * zc, oy - PY[k] * zc), hx = hole[0], hy = hole[1], w = (3 + QA[k] * 1.25 * za) * (0.2 + 0.8 * kk), f = (i / (SN - 1) * 2.2 - now - li * 0.37) % 1 + 1, f2 = f * f, a = Math.min(1, i / 5, (m - i) / 3) * (0.22 + 0.95 * f2 * f2 * f2), nx = QX[k] * w, ny = -QY[k] * w;
        for (let v = i === 0 ? -1 : 0, e = i === m ? 3 : 2; v < e; v++) { const sd = v < 1 ? -1 : 1, z = v < 0 || v > 1 ? 0 : 1; BM[o] = hx; BM[o + 1] = hy; BM[o + 2] = nx * sd * z; BM[o + 3] = ny * sd * z; BM[o + 4] = sd; BM[o + 5] = col; BM[o + 6] = a * z; o += 7; n++; }
      }
    }
    sc.setBeams(BM.subarray(0, o), n);
  }

  /* ---- names on the map. On a phone only the ones that matter now ---- */
  let warming = 0;
  function names(o, cam, grow, pf, pp) {
    if (warming > 0) { if (--warming) return; names.on = true; }
    const act = o > 0.5 && pp > 0.76 && pf < 0.03; nodesEl.classList.toggle('live', act); if (o <= 0.01) { if (names.on !== false) { names.on = false; nodes.forEach(n => { n.el.style.visibility = 'hidden'; }); } return; } names.on = true;
    const mn = plan.main, path = mn ? chain(mn) : ['s:hormuz', 'r:oil', 'h:airline', 'you'], taken = [], few = narrow || pf > 0.02, rank = n => (path.includes(n.key) ? 1e3 : 0) + (n.t === 'you' ? 2e3 : 0) + (n.on ? 100 : 0) + Math.abs(n.v), lab = o;
    const words0 = caps.find(c => c.o > 0.25 && c.el.classList.contains('step')) || (pf > 0.02 ? caps.find(c => c.s === 'now' && c.o > 0.25) : pp > 0.74 ? caps.find(c => c.el.id === 'h5') : null); if (words0) { const e = words0.el; if (!words0.bx || (frame.n & 15) === 0) { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(), t = $('#st2').getBoundingClientRect(); words0.bx = [b.left - 10, b.top - t.top - 8, b.right + 14, b.bottom - t.top + 8]; } taken.push(words0.bx); }
    const alone = pf > 0.3; if (alone && !names.alone) nodes.forEach(n => { n.el.style.visibility = 'hidden'; }); names.alone = alone;
    const list = alone ? [NB.you] : nodes.slice().sort((a, b) => rank(b) - rank(a));
    list.forEach(n => {
      const v = n.t === 'h' ? (n.on ? G.pct(n.v, Math.abs(n.v) >= 10 ? 0 : 1) : '') : n.t === 'r' ? G.show(n.id, xs[G.IX[n.id]]) : n.t === 'you' ? val.textContent : '';
      if (n.txt !== v) { if (!n.txt || n.txt.length !== v.length) n.w = 0; n.txt = v; n.b.textContent = v; n.b.style.display = v ? '' : 'none'; } if (n.off !== !n.on) { n.off = !n.on; n.el.classList.toggle('off', n.off); }
    });
    list.forEach(n => {
      if (!n.w) { n.w = n.el.offsetWidth || 90; n.h = n.el.offsetHeight || 34; }
      const r = n.r * Math.pow(cam.z, 0.6), you = n.key === 'you', side = you && !narrow, px = side ? n.sx + r + 1 : clamp(n.sx - n.w / 2, 4, W - n.w - 4), up = !narrow && n.y < 0; let py = side ? n.sy - n.h / 2 : up ? n.sy - r - n.h + 4 : n.sy + r - (narrow ? 1 : 4), bx;
      let show = n.show > 0.5 && lab > 0 && n.sx > -30 && n.sx < W + 30 && n.sy > (up ? 104 : 72) && n.sy < H - 10 && (pf > 0.3 ? you : true) && (!few || path.includes(n.key) || (pf <= 0.02 && n.on && (n.t !== 'h' || Math.abs(n.v) > 4)));
      const box = y => [px + 5, y + 5, px + n.w - 5, y + n.h - 5], clash = b => taken.some(k => b[0] < k[2] && b[2] > k[0] && b[1] < k[3] && b[3] > k[1]); bx = box(py);
      if (show && clash(bx)) { const alt = up ? n.sy + r - 4 : n.sy - r - n.h + 4; if (!narrow && !side && !clash(box(alt))) { py = alt; bx = box(py); } else if (!you) show = false; } if (show) taken.push(bx);
      n.el.style.visibility = show ? 'visible' : 'hidden'; if (show) { n.el.style.opacity = (lab * smooth(0.5, 1, n.show)).toFixed(2); n.el.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0)`; n.el.style.setProperty('--bx', (side ? -r : n.sx - px) + 'px'); n.el.style.setProperty('--by', side ? '50%' : n.sy - py + 'px'); }
    });
  }

  function put(o, px, py, on) { o.el.classList.toggle('on', on); if (on) o.el.style.transform = `translate3d(${(W / 2 + px).toFixed(1)}px,${(H / 2 - py).toFixed(1)}px,0)`; }
  function labels(o) {
    const evs = ev0(); if (o <= 0.01 || !evs.length) { if (labels.on !== false) { labels.on = false; Object.values(L).concat(Object.values(E)).forEach(l => l.el.classList.remove('on')); } return; }
    labels.on = true; labs.style.setProperty('--lo', o.toFixed(3));
    const minX = narrow ? -W / 2 + 6 : geo.fade[0] - W / 2 + 14, maxX = narrow ? W / 2 - 6 : geo.hx + globeEl.clientWidth / 2 + 12, taken = [];
    G.SHOCKS.forEach(s => { const e = E[s.id], p = proj(e.v), on = evs.includes(s.id) && p.z > 0.3 && p.x > minX && p.x < maxX - 8; if (on && !e.w) e.w = e.el.offsetWidth || 120; const flip = on && p.x + e.w - 10 > maxX; e.el.classList.toggle('flip', flip); put(e, flip ? p.x - e.w + 10 : p.x - 10, p.y + 11, on); if (on) taken.push(flip ? [p.x - e.w, -p.y - 14, p.x + 14, -p.y + 14] : [p.x - 14, -p.y - 14, p.x + e.w - 6, -p.y + 14]); });
    const own = held().map(h => ({ h, x: G.impact(h.id, x) })).sort((a, b) => (b.h.id === lead) - (a.h.id === lead) || Math.abs(b.x) - Math.abs(a.x)), seen = new Set();
    own.forEach(q => {
      const l = L[q.h.id], p = proj(l.v), slack = q.h.id === lead ? 120 : 0; let on = p.z > (slack ? 0.15 : 0.3) && p.x > minX - 10 - slack && p.x < maxX + 24 + slack && Math.abs(q.x) >= 1.5;
      if (on) {
        l.b.textContent = G.pct(q.x, Math.abs(q.x) >= 10 ? 0 : 1); l.b.className = cls(q.x); if (!l.w) l.w = l.el.offsetWidth || 120;
        const px = clamp(p.x + 8, minX, maxX - l.w), y0 = -p.y - 34, clash = b => taken.some(k => b[0] < k[2] && b[2] > k[0] && b[1] < k[3] && b[3] > k[1]); let y = y0, bx = [px, y, px + l.w, y + 27];
        while (slack && clash(bx) && y > y0 - 48) { y -= 6; bx = [px, y, px + l.w, y + 27]; }
        if (clash(bx)) on = false; else { taken.push(bx); put(l, px, -y, true); seen.add(q.h.id); }
      }
    });
    Object.keys(L).forEach(id => { if (!seen.has(id)) L[id].el.classList.remove('on'); });
  }

  globeEl.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, lon, lat }; mode = 'hand'; holdT = Math.max(holdT, 8); globeEl.setPointerCapture(e.pointerId); });
  globeEl.addEventListener('pointermove', e => { if (!drag) return; const k = 57.29578 / geo.R; lon = drag.lon - (e.clientX - drag.x) * k; if (e.pointerType === 'mouse') lat = clamp(drag.lat + (e.clientY - drag.y) * k, -50, 60); if (still) kick(); });
  ['pointerup', 'pointercancel'].forEach(n => globeEl.addEventListener(n, () => { drag = null; }));

  /* the last place answers the pointer */
  addEventListener('pointermove', e => { rv1[0] = e.clientX / innerWidth * 2 - 1; rv1[1] = e.clientY / innerHeight * 2 - 1; ptr.x = e.clientX; ptr.y = e.clientY; if (e.pointerType === 'mouse' && !(e.target.closest && e.target.closest('.fin .in, footer, .top'))) ptr.t = 1; if (still) kick(); }, { passive: true });
  finEl.addEventListener('pointerdown', e => { if (e.target.closest('.in, footer')) return; ptr.x = e.clientX; ptr.y = e.clientY; ptr.t = 1; kick(); });
  const goTo = i => { const at = (id, f) => secs[id].y + f * (secs[id].h - vh); scrollTo(0, i === 0 ? 0 : i === 1 ? at('map', 0.12) : at('now', 0.02)); kick(); };
  $$('.three a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); goTo(+a.dataset.go); })); $('#again').addEventListener('click', e => { e.preventDefault(); goTo(0); });

  /* ================= start ================= */
  /* draw every kind of picture once before anyone scrolls, so the graphics card has nothing left to prepare */
  const topEl = $('.top'); let begun = 0;
  function warm() {
    if (!sc) return; V.set(pct); LU.fill(1); sc.setVal(V); sc.setLum(LU); sc.sail(0.016, {}); lay({ z: 1, x: geo.map.ex, y: geo.map.ey }, 5, 0.016, 0, 1); const r3 = level3(0.016, 0); const b = { t: 0, R: geo.R, d: 3.2, cx: 0, cy: 0, gLon: 79, gLat: 20, focus: heroFocus, page, old, flood: [0, 0, 1e5], lon, lat, m: 0, grain: 2, off: 0, swirl: 0, sea: 1, fade: [-1e5, -9e4], waves, day: 90, rip: new Float32Array(12) };
    [{}, { d: 5 }, { d: 14 }, { d: 60 }, { d: 260 }, { d: geo.far }, { d: geo.far, off: 1 }, { d: geo.far, m: 0.5, off: 1, earth: { x: 0, y: 0, R: 200, lon, lat, a: 0.6, out: 1 } }, { d: geo.far, m: 1, off: 1, earth: { x: 0, y: 0, R: 150, lon, lat, a: 1, out: 1 }, beam: 1, glow: [0, 0, 20, 1, 200, 1], ring: Object.assign(r3, { s: 100, i: 1 }), cam: { x: 0, y: 0, z: 1, grow: 5, a: 0.3, c: [0.4, 0.5, 0.6] }, balls: nodes.map(n => [n.sx, n.sy, 6, SLATE, 1]) }].forEach(o => sc.draw(Object.assign({}, b, o))); sc.gl.finish(); snap = true;
    { const was = [page.slice(), old.slice(), flood.slice(), floodMax, floodT, changedT]; setSurge(true); setSurge(false); [page, old, flood, floodMax, floodT, changedT] = was; } for (let i = 0; i < 3; i++) { fall = 0.5; falling(); lay({ z: 1, x: geo.map.ex, y: geo.map.ey }, 5, 0.016, 0, 1); level3(0.016, 0); } fall = 0; snap3 = true;
    /* the same for the names on the map: painted once, too faint to see */
    warming = 4; nodes.forEach((n, i) => { n.b.textContent = '0123456789.%$₹+−'.slice(i % 8, i % 8 + 6); n.txt = null; n.off = i % 2 === 0; n.el.classList.toggle('off', n.off); n.el.style.cssText = `visibility:visible;opacity:.011;transform:translate3d(${20 + (i % 5) * 60}px,${90 + (i / 5 | 0) * 50}px,0)`; });
    /* and for every caption further down: one copy at a time in the first second, then gone */
    const todo = $$('.cap, .head, .dock, #fin .in'), box = document.createElement('div'); box.className = 'warm'; box.setAttribute('aria-hidden', 'true'); box.inert = true; document.body.append(box);
    const next = () => { const el = todo.shift(); if (!el) { box.remove(); return; } const c = el.cloneNode(true); c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(e => e.removeAttribute('id')); c.style.cssText = 'position:static;opacity:1;visibility:visible;transform:none'; box.replaceChildren(c); let n = 0; const hold = () => { ++n < 3 ? requestAnimationFrame(hold) : next(); }; requestAnimationFrame(hold); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(next); else next();
  }
  function start(d) {
    if (d && typeof d === 'object') { if (d.units && Object.values(d.units).some(Boolean)) G.HOLDINGS.forEach(h => { st.units[h.id] = d.units[h.id] ? 1 : 0; }); if (d.amount > 0) st.amount = d.amount; if (START[d.cur] && d.cur !== st.cur) { const keep = st.amount; setVersion(d.cur); if (d.amount > 0) st.amount = keep; } if (d.act) G.SHOCKS.forEach(s => { if (d.act[s.id] > 0) st.act[s.id] = Math.min(1, d.act[s.id]); }); if (d.pins) G.READS.forEach(r => { if (typeof d.pins[r.id] === 'number') st.pins[r.id] = clamp(d.pins[r.id], r.min, r.max); }); if (typeof d.paused === 'boolean') st.paused = d.paused || still; st.touched = !!d.touched; if (F) pct = G.runFutures(F, st.units); }
    dress(); paintFeed(); plan = G.story(st.units, st.act, st.pins); measure(); sNow = scrollY; changed(null); if (sc) topEl.style.background = `rgb(${page.map(Math.round)})`; warm(); valDirty = true; lumDirty = true; if (Object.keys(st.act).length) holdT = 22;
    let ro = 0; const again = e => { if (e && e.type === 'resize' && matchMedia('(pointer: coarse)').matches && cv.clientWidth === W && cv.clientHeight === H) return;   /* only the phone's address bar moved */
      clearTimeout(ro); ro = setTimeout(() => { measure(); kick(); }, 90); };
    addEventListener('resize', again); if ('ResizeObserver' in window) { const o = new ResizeObserver(again); o.observe($('#main')); o.observe($('#st2')); }
    document.addEventListener('visibilitychange', () => { last = 0; kick(); }); addEventListener('scroll', kick, { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); kick(); });
    kick();
  }
  start({});
  window.__gc = { st, secs, info: () => ({ sNow, W, H, dpr, slow, m: view && view.m, d: view && view.d, q: LK && LK.q, fit, pct: plan.pct, live, fi, x: x.slice(), main: plan.main, fall, open, one, surge: !!surge, over, grains: lanes.length }), feedNext };
})();
