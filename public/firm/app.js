/* Graycommit v11: the page. It holds one question (an event and a year), a sample amount and a version (India or US).
   desk.js works the question, floor.js draws the floor, this file puts the words on the page. */
(function () {
  'use strict';
  var G = window.GX, D = window.DESK, F = window.FLOOR;
  if (!G || !D) return;
  var root = document.documentElement, still = root.classList.contains('still');
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); }, num = function (n) { return n.toLocaleString('en-US'); };
  var Y0 = G.Y0, Y1 = G.Y1, START = { INR: 1000000, USD: 100000 };
  /* the eight questions offered first: four that could happen today and four imagined for later, in one row */
  var CHIPS = ['hormuz', 'rates', 'taiwan', 'agents', 'robots', 'think', 'fusion', 'orbit'];
  var st = { id: 'hormuz', y: Y0, cur: 'INR', amount: START.INR }, units = G.units0(), slotOf = {}, W = null, wallMs = 0, floor = null, timers = [];
  D.held(units).forEach(function (h, i) { slotOf[h.id] = i; });

  var amt = $('#amt'), yr = $('#yr'), yv = $('#yv'), chips = $('#chips'), note = $('#note'), nlead = $('#nlead'), nbig = $('#nbig'), ntail = $('#ntail'), fstat = $('#fstat'), youamt = $('#youamt');
  var lines = {}; $$('#nlines li').forEach(function (li) { lines[li.getAttribute('data-d')] = li; });
  var wgrid = $('#wgrid'), plead = $('#plead'), pbig = $('#pbig'), cells = [];
  var REST = num(F ? F.N : 3000) + ' agents, 5 desks, 1 client';

  function has(id) { return typeof id === 'string' && G.EX[id] !== undefined; }
  function firstCur() { try { return /^Asia\/(Kolkata|Calcutta)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone) ? 'INR' : 'USD'; } catch (e) { return 'INR'; } }
  function cls(pct) { return Math.abs(pct) < 0.05 ? '' : pct < 0 ? ' loss' : ' gain'; }
  function slot(id) { return id && slotOf[id] !== undefined ? slotOf[id] : -1; }

  /* ---------- the wall: all 384 answers, timed ---------- */
  function think() { var t = performance.now(); W = D.wall(units); wallMs = performance.now() - t; }
  function shade(v) {
    if (Math.abs(v) < 0.05) return '#151B18';
    var a = (0.16 + 0.84 * Math.min(1, Math.sqrt(Math.abs(v) / W.max))).toFixed(3);
    return v < 0 ? 'rgba(255,87,87,' + a + ')' : 'rgba(43,227,139,' + a + ')';
  }
  function buildWall() {
    var h = '<div class="wr wax" aria-hidden="true"><span class="wl"></span><div class="ws">', ticks = [0, 8, 13, 18, 23];
    ticks.forEach(function (k) { h += '<span style="grid-column:' + (k + 1) + '">' + (Y0 + k) + '</span>'; });
    h += '</div></div>';
    [['now', 'Could happen today'], ['next', 'Imagined for later']].forEach(function (g) {
      h += '<p class="nk wg">' + g[1] + '</p>';
      W.rows.forEach(function (r, i) {
        if (r.kind !== g[0]) return;
        h += '<div class="wr"><span class="wl">' + G.event(r.id).col + '</span><div class="ws">';
        r.pct.forEach(function (v, k) { h += '<i class="wc" data-r="' + i + '" data-k="' + k + '" style="background:' + shade(v) + '"></i>'; });
        h += '</div></div>';
      });
    });
    wgrid.innerHTML = h; cells = $$('#wgrid .wc');
  }
  function wallWords() {
    $('#ms').textContent = wallMs < 1 ? 'under 1' : String(Math.round(wallMs));
    $('#wkey').textContent = 'Red takes from your sample. Green adds to it. Brighter colour means more: the brightest red here is ' + G.pct(W.lo) + ' and the brightest green is ' + G.pct(W.hi) + '.';
    var x = D.extremes(W), fill = function (ol, list, c) {
      ol.innerHTML = list.map(function (o) { var e = G.event(o.id); return '<li><button type="button" data-id="' + o.id + '" data-y="' + o.y + '"><span>' + D.cap(e.then) + ', ' + o.y + '</span><b class="' + c + '">' + (o.pct < 0 ? 'down ' : 'up ') + G.about(Math.abs(st.amount * o.pct / 100), st.cur) + '</b></button></li>'; }).join('');
    };
    fill($('#hurt'), x.hurt, 'loss'); fill($('#help'), x.help, 'gain');
  }
  function markCell() { var r = G.EX[st.id], k = st.y - Y0; cells.forEach(function (c) { c.classList.toggle('on', +c.getAttribute('data-r') === r && +c.getAttribute('data-k') === k); }); }

  /* ---------- the words ---------- */
  function buildChips() { chips.innerHTML = CHIPS.map(function (id) { return '<button class="sb" type="button" data-id="' + id + '" aria-pressed="false">' + G.event(id).col + '</button>'; }).join(''); }
  function setLine(k, text, hit) { var li = lines[k]; li.classList.remove('wait'); li.lastElementChild.textContent = text; if (hit) { li.classList.remove('hit'); void li.offsetWidth; li.classList.add('hit'); } }
  function head(n) { nlead.textContent = n.lead; nbig.textContent = n.big; nbig.className = 'nbig' + cls(n.pct); ntail.textContent = n.tail; note.removeAttribute('aria-busy'); }
  function state(n) {
    $$('#chips .sb').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-id') === st.id ? 'true' : 'false'); });
    yr.value = st.y; yv.textContent = st.y; yr.setAttribute('aria-valuetext', String(st.y));
    markCell(); plead.textContent = n.lead; pbig.textContent = n.big; pbig.className = 'pbig' + cls(n.pct);
    youamt.textContent = G.money(st.amount, st.cur);
  }
  /* work the question. show: let the floor take it round every desk; otherwise answer at once.
     keep: the answer is already on the page, so leave it there and only light each line as its desk reports */
  function work(show, keep) {
    var n = D.note(units, st.id, st.y, st.amount, st.cur, W), e = G.event(st.id);
    timers.forEach(clearTimeout); timers = []; state(n);
    if (!show || still || !floor) {
      head(n); ['world', 'holdings', 'futures', 'red'].forEach(function (k) { setLine(k, n[k], false); });
      if (floor) { floor.tint(slot(n.lo), slot(n.hi)); floor.flash(); }
      fstat.textContent = REST; return;
    }
    var t0 = performance.now(), at = function (ms, f) { timers.push(setTimeout(f, ms)); };
    if (keep) { head(n); ['world', 'holdings', 'futures', 'red'].forEach(function (k) { setLine(k, n[k], false); }); }
    else {
      note.setAttribute('aria-busy', 'true'); nlead.textContent = n.lead; nbig.textContent = 'your floor is on it'; nbig.className = 'nbig wait'; ntail.textContent = REST;
      Object.keys(lines).forEach(function (k) { lines[k].classList.remove('hit'); lines[k].classList.add('wait'); lines[k].lastElementChild.textContent = 'Working…'; });
    }
    fstat.textContent = 'Working on: ' + D.cap(e.then) + ', ' + st.y;
    floor.play();
    at(F.T.world, function () { setLine('world', n.world, true); });
    at(F.T.holdings, function () { setLine('holdings', n.holdings, true); floor.tint(slot(n.lo), slot(n.hi)); });
    at(F.T.futures, function () { setLine('futures', n.futures, true); });
    at(F.T.red, function () { setLine('red', n.red, true); });
    at(F.T.done, function () { head(n); fstat.textContent = 'Note delivered in ' + ((performance.now() - t0) / 1000).toFixed(1) + ' seconds'; });
  }
  function pick(id, y, show) { if (!has(id)) return; st.id = id; st.y = clamp(Math.round(y) || Y0, Y0, Y1); work(show); }

  /* ---------- you ---------- */
  function readAmt() { var n = parseInt(amt.value.replace(/[^\d]/g, ''), 10); return n >= 1000 ? Math.min(n, 999999999999) : 0; }
  function dress() {
    var us = st.cur === 'USD'; root.classList.toggle('us', us); root.lang = us ? 'en-US' : 'en-IN';
    $$('.seg button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === st.cur ? 'true' : 'false'); });
    amt.value = G.money(st.amount, st.cur); amt.removeAttribute('aria-invalid');
  }
  function setCur(cur) {
    if (!START[cur] || cur === st.cur) return;
    if (st.amount === START[st.cur]) st.amount = START[cur];
    st.cur = cur; G.region(cur === 'USD'); think(); buildChips(); buildWall(); dress(); wallWords(); work(false);
  }

  function start(d) {
    if (start.done) return; start.done = true;
    var cur = firstCur();
    if (d && typeof d === 'object') { if (START[d.cur]) cur = d.cur; if (has(d.id)) st.id = d.id; if (d.y) st.y = clamp(Math.round(d.y) || Y0, Y0, Y1); }
    if (cur !== st.cur) { st.cur = cur; st.amount = START[cur]; G.region(cur === 'USD'); }
    if (d && d.amount >= 1000) st.amount = Math.min(Math.round(d.amount), 999999999999);
    think(); buildChips(); buildWall(); dress(); wallWords();
    $$('.dl').forEach(function (el) { var k = el.getAttribute('data-desk'); (F ? F.DESKS : []).forEach(function (o) { if (o.id === k) el.lastElementChild.textContent = num(o.n) + ' agents'; }); });
    try { floor = F ? F.init($('#floor'), $('#fc'), { still: still, slots: D.held(units).length }) : null; } catch (e) { floor = null; }
    work(false);
    /* the first question goes round the floor by itself once the lights have found their desks; the answer is already on the page */
    if (floor && !still && !(d && d.seen)) timers.push(setTimeout(function () { work(true, true); }, 1900));

    chips.addEventListener('click', function (ev) { var b = ev.target.closest('.sb'); if (b) pick(b.getAttribute('data-id'), D.due(b.getAttribute('data-id')), true); });
    yr.addEventListener('input', function () { pick(st.id, +yr.value, false); });
    amt.addEventListener('input', function () { var n = readAmt(); if (n) { amt.removeAttribute('aria-invalid'); st.amount = n; wallWords(); work(false); } else amt.setAttribute('aria-invalid', 'true'); });
    amt.addEventListener('blur', dress);
    amt.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') amt.blur(); });
    $$('.seg button').forEach(function (b) { b.addEventListener('click', function () { setCur(b.getAttribute('data-v')); }); });

    var cellAt = function (ev) { var c = ev.target.closest ? ev.target.closest('.wc') : null; if (c) pick(W.rows[+c.getAttribute('data-r')].id, Y0 + +c.getAttribute('data-k'), false); };
    wgrid.addEventListener('click', cellAt);
    wgrid.addEventListener('pointermove', function (ev) { if (ev.pointerType === 'mouse' && ev.buttons === 1) cellAt(ev); });
    wgrid.addEventListener('keydown', function (ev) {
      var r = G.EX[st.id], k = st.y - Y0, n = W.rows.length;
      if (ev.key === 'ArrowLeft') k--; else if (ev.key === 'ArrowRight') k++; else if (ev.key === 'ArrowUp') r--; else if (ev.key === 'ArrowDown') r++;
      else if (ev.key === 'Enter') { ev.preventDefault(); send(); return; } else return;
      ev.preventDefault(); pick(W.rows[clamp(r, 0, n - 1)].id, Y0 + clamp(k, 0, Y1 - Y0), false);
    });
    var lists = function (ev) { var b = ev.target.closest('button[data-id]'); if (b) pick(b.getAttribute('data-id'), +b.getAttribute('data-y'), false); };
    $('#hurt').addEventListener('click', lists); $('#help').addEventListener('click', lists);
    function send(ev) { if (ev) ev.preventDefault(); $('#top').scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }); timers.forEach(clearTimeout); timers = [setTimeout(function () { work(true); }, still ? 0 : 650)]; }
    $('#send').addEventListener('click', send);
    $('#again').addEventListener('click', function (ev) { ev.preventDefault(); $('#top').scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }); });
  }

  var hot = window.claude && window.claude.hot;
  try { if (hot && hot.snapshot) hot.snapshot(function () { return { id: st.id, y: st.y, cur: st.cur, amount: st.amount, seen: true }; }); } catch (e) {}
  if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
  window.__gc = { st: st, work: work, pick: pick, setCur: setCur, wall: function () { return W; } };
})();
