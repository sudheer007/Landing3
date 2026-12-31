/* Graycommit landing page: the world model behind the demo.
   One simulation from 2027 to 2050. Eight things that could happen today and eight that could come next run in the same world.
   An event moves readings, readings move each other, readings move kinds of business, businesses move your money.
   Two more things make it a world and not a list:
     SHIFTS   what happens now moves the date on which a future arrives (no chips, so robots come later);
     REWIRE   a future that has arrived changes how strong the older links are (after fusion, blocked oil hardly matters).
   Every strength and every date below is a sample assumption chosen for a demonstration. It uses kinds of holdings, never real companies.
   Five readings start from real closing values (see BASE_NOTE). Anything that happens to them on the page is part of the demo. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.GX = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); }, ease = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  var Y0 = 2027, Y1 = 2050, NEVER = 9999;

  /* ---------- readings, in the order in which they can affect each other ----------
     x is the change from today: per cent, except rates (points), fear (steps from 0 to 10) and the two scarce ones (how many of every 100 cannot get one).
     base: today's real value. ring: how many steps from the event it sits on the map. big: a change that counts as large. lag: seconds it takes on the page */
  var BASE_NOTE = 'Oil (Brent), US 10-year, rupee and VIX: closes of 24 December 2026. Shipping: Drewry World Container Index, 17 December 2026.';
  var READS = [
    { id: 'metals',  name: 'Rare metals',    ring: 2, big: 70, min: -95, max: 150, step: 5,    lag: 0.45 },
    { id: 'launch',  name: 'Launch costs',   ring: 2, big: 90, min: -99, max: 20,  step: 1,    lag: 0.45 },
    { id: 'care',    name: 'Heart costs',    ring: 2, big: 90, min: -95, max: 20,  step: 5,    lag: 0.45 },
    { id: 'chips',   name: 'Chip supply',    ring: 2, big: 45, min: 0,   max: 80,  step: 5,    lag: 0.45, flip: true },
    { id: 'ai',      name: 'AI costs',       ring: 2, big: 90, min: -99, max: 80,  step: 1,    lag: 0.45 },
    { id: 'robots',  name: 'Robot costs',    ring: 2, big: 90, min: -95, max: 60,  step: 5,    lag: 0.45 },
    { id: 'fly',     name: 'Flight costs',   ring: 2, big: 70, min: -80, max: 60,  step: 5,    lag: 0.45 },
    { id: 'oil',     name: 'Oil',            ring: 2, big: 60, min: -75, max: 120, step: 5,    lag: 0.35, base: 90.80 },
    { id: 'seats',   name: 'Office jobs',    ring: 2, big: 50, min: 0,   max: 90,  step: 5,    lag: 0.45, flip: true },
    { id: 'freight', name: 'Shipping',       ring: 3, big: 90, min: -70, max: 200, step: 10,   lag: 0.45, base: 4609 },
    { id: 'food',    name: 'Food costs',     ring: 3, big: 35, min: -75, max: 80,  step: 5,    lag: 0.5 },
    { id: 'power',   name: 'Electricity',    ring: 3, big: 40, min: -92, max: 80,  step: 5,    lag: 0.5 },
    { id: 'fear',    name: 'Market fear',    ring: 3, big: 5,  min: -1,  max: 10,  step: 0.5,  lag: 0.25, base: 14.82 },
    { id: 'rates',   name: 'US rates',       ring: 3, big: 2,  min: -4,  max: 4,   step: 0.25, lag: 0.45, base: 5.03 },
    { id: 'rupee',   name: 'Rupee',          ring: 3, big: 5,  min: -10, max: 15,  step: 0.5,  lag: 0.5,  base: 93.01 },
    { id: 'checks',  name: 'Safety checks',  ring: 3, big: 45, min: 0,   max: 80,  step: 5,    lag: 0.5,  scarce: true },
    { id: 'roofs',   name: 'Landing spots',  ring: 3, big: 45, min: 0,   max: 80,  step: 5,    lag: 0.5,  scarce: true }
  ];
  var K = READS.length, IX = {}; READS.forEach(function (r, i) { IX[r.id] = i; });

  /* one reading moving another: from, to, change in "to" for one unit of "from", days later, why. "from" always comes before "to" in READS */
  var LINKS = [
    ['metals', 'chips', 0.10, 10, 'Chips need rare metals.'], ['metals', 'robots', 0.12, 12, 'So do the motors in a robot.'], ['metals', 'power', 0.06, 20, 'New power lines need metal.'],
    ['chips', 'ai', 0.80, 6, 'AI runs on chips.'], ['chips', 'robots', 0.60, 9, 'A robot is full of chips.'],
    ['ai', 'seats', -0.38, 8, 'AI that costs nothing does more of the office work.'], ['ai', 'power', -0.14, 8, 'Free thinking still needs electricity.'], ['ai', 'checks', -0.40, 4, 'Someone has to check the answers.'],
    ['robots', 'freight', 0.22, 14, 'Robots make things close to home, so fewer boxes sail.'], ['robots', 'food', 0.16, 14, 'Robots do the farm work.'], ['robots', 'rates', 0.006, 30, 'Cheap work cools inflation.'], ['robots', 'checks', -0.42, 6, 'Every new skill needs a safety check.'],
    ['fly', 'freight', 0.30, 10, 'Light cargo moves into the air.'], ['fly', 'roofs', -0.85, 5, 'More flights than places to land.'], ['care', 'checks', -0.45, 7, 'Every heart needs a test.'],
    ['oil', 'freight', 0.20, 6, 'Ships burn oil.'], ['oil', 'food', 0.10, 14, 'Tractors, fertiliser and trucks all need oil.'], ['oil', 'power', 0.25, 12, 'Some power stations burn it.'], ['oil', 'rates', 0.005, 30, 'Dear oil feeds inflation.'], ['oil', 'rupee', 0.05, 5, 'India pays for its oil in dollars.'],
    ['seats', 'power', 0.20, 14, 'The AI that took over runs on electricity.'], ['freight', 'food', 0.05, 12, 'Food travels by sea.'], ['freight', 'rates', 0.002, 30, 'Dear shipping feeds inflation.'],
    ['food', 'rates', 0.006, 30, 'Dear food feeds inflation.'], ['power', 'rates', 0.005, 30, 'Cheap power cools inflation, dear power feeds it.'],
    ['fear', 'rupee', 0.40, 1, 'Frightened money goes home to the dollar.'], ['rates', 'rupee', 2.0, 3, 'Higher US rates pull money out of India.']
  ];

  /* ---------- events. f = {reading: [direct change, first day]}
     now: something that could happen today. It lasts "hold" years and then fades over about "fade" years.
     next: something that could come later. y is the made-up year in which it arrives if nothing moves it. Once here, it stays ---------- */
  var EVENTS = [
    { id: 'hormuz',   kind: 'now', hold: 0.9, fade: 0.5, then: 'Hormuz closes', name: 'Block oil at Hormuz', col: 'Oil blocked', calm: 'Oil still flows through Hormuz', place: 'Strait of Hormuz', lat: 26.6, lon: 56.3, f: { oil: [60, 0], fear: [4, 0], freight: [13, 4] } },
    { id: 'rates',    kind: 'now', hold: 2.2, fade: 1.2, then: 'the US cuts rates sharply', name: 'Cut US rates by 2 points', col: 'US rates cut', calm: 'US rates hold', place: 'New York', lat: 40.7, lon: -74, f: { rates: [-2, 0], fear: [-0.8, 1] } },
    { id: 'taiwan',   kind: 'now', hold: 1.4, fade: 0.8, then: 'Taiwan’s chip plants stop', name: 'Stop Taiwan’s chip plants', col: 'Chips stop', calm: 'Taiwan’s chip plants run', place: 'Taiwan', lat: 23.8, lon: 120.9, f: { chips: [45, 9], fear: [5, 0], freight: [5, 6] } },
    { id: 'suez',     kind: 'now', hold: 0.7, fade: 0.4, then: 'the Suez Canal is blocked', name: 'Block the Suez Canal', col: 'Suez blocked', calm: 'The Suez Canal is open', place: 'Suez Canal', lat: 30.4, lon: 32.4, f: { freight: [88, 2], oil: [8, 1], fear: [1.5, 0] } },
    { id: 'monsoon',  kind: 'now', hold: 0.9, fade: 0.5, then: 'India gets a great monsoon', name: 'Bring a great monsoon', col: 'Great monsoon', calm: 'India’s rain is normal', place: 'India', lat: 20.5, lon: 78.5, f: { food: [-15, 18], power: [-12, 8], fear: [-0.4, 5] } },
    { id: 'agents',   kind: 'now', same: 'seats', hold: 99,  fade: 1,   then: 'AI takes over half of office work', name: 'Let AI take half the office work', col: 'AI takes desks', calm: 'People still do the office work', place: 'San Francisco', lat: 37.8, lon: -122.4, f: { seats: [50, 6], fear: [2, 0] } },
    { id: 'metals',   kind: 'now', hold: 1.6, fade: 0.9, then: 'rare metal exports stop', name: 'Stop rare metal exports', col: 'Rare metals stop', calm: 'Rare metals still ship', place: 'Inner Mongolia', lat: 41.8, lon: 110, f: { metals: [90, 3], fear: [2.4, 0] } },
    { id: 'peace',    kind: 'now', hold: 4,   fade: 2.5, then: 'peace breaks out', name: 'Let peace break out', col: 'Peace holds', calm: 'No great peace yet', place: 'Geneva', lat: 46.2, lon: 6.1, f: { oil: [-18, 2], freight: [-20, 6], metals: [-12, 9], fear: [-1, 0] } },
    { id: 'robots',   kind: 'next', y: 2031, then: 'every robot learns at once', name: 'Teach every robot at once', col: 'Smart robots', place: 'Tokyo', lat: 35.7, lon: 139.7, f: { robots: [-92, 3] } },
    { id: 'think',    kind: 'next', same: 'ai', y: 2033, then: 'AI thinks for free', name: 'Let AI think for free', col: 'Free AI', place: 'Vancouver', lat: 49.3, lon: -123.1, f: { ai: [-99, 0] } },
    { id: 'flight',   kind: 'next', y: 2034, then: 'planes fly themselves', name: 'Let planes fly themselves', col: 'Pilotless flight', place: 'Dubai', lat: 25.2, lon: 55.3, f: { fly: [-70, 4] } },
    { id: 'fusion',   kind: 'next', y: 2036, then: 'fusion power switches on', name: 'Switch on fusion power', col: 'Fusion power', place: 'France', lat: 43.7, lon: 5.8, f: { power: [-80, 2], oil: [-58, 6], metals: [15, 10] } },
    { id: 'hearts',   kind: 'next', y: 2038, then: 'hearts are made overnight', name: 'Make a heart overnight', col: 'New hearts', place: 'Bengaluru', lat: 13, lon: 77.6, f: { care: [-90, 4] } },
    { id: 'farms',    kind: 'next', y: 2040, then: 'food grows without farms', name: 'Grow food without farms', col: 'Farm-free food', place: 'Nairobi', lat: -1.3, lon: 36.8, f: { food: [-55, 5] } },
    { id: 'orbit',    kind: 'next', same: 'launch', y: 2042, then: 'launches get 99% cheaper', name: 'Make orbit 99% cheaper', col: 'Cheap orbit', place: 'Cape Canaveral', lat: 28.5, lon: -80.6, f: { launch: [-99, 2] } },
    { id: 'asteroid', kind: 'next', y: 2047, then: 'an asteroid full of metal comes home', name: 'Bring an asteroid home', col: 'Asteroid metal', place: 'The Sahara', lat: 23, lon: 9, f: { metals: [-90, 3] } }
  ];
  var E = EVENTS.length, EX = {}; EVENTS.forEach(function (e, i) { EX[e.id] = i; });
  var NOW = EVENTS.filter(function (e) { return e.kind === 'now'; }), NEXT = EVENTS.filter(function (e) { return e.kind === 'next'; }), NN = NOW.length, NX = NEXT.length;

  /* ---------- the present moves the future: cause, what it moves, years (minus is sooner), why ---------- */
  var SHIFTS = [
    ['hormuz', 'fusion', -2, 'Dear oil sends money to fusion.'], ['rates', 'robots', -1, 'Cheap money builds it sooner.'], ['rates', 'orbit', -1.5, 'Cheap money builds it sooner.'],
    ['taiwan', 'robots', 2.5, 'Robots wait for chips.'], ['taiwan', 'think', 2, 'AI waits for chips.'], ['suez', 'flight', -1.5, 'Blocked ships push cargo into the air.'],
    ['monsoon', 'farms', 1, 'Full harvests take away the hurry.'], ['agents', 'think', -1.5, 'Every desk it takes pays for a better model.'],
    ['metals', 'fusion', 3, 'Its magnets need rare metals.'], ['metals', 'asteroid', -3, 'Dear metals make space mining worth it.'], ['peace', 'orbit', -2, 'Countries share the work.'], ['peace', 'fusion', -1, 'Countries share the work.'],
    ['robots', 'orbit', -1, 'Robots build day and night.'], ['think', 'hearts', -1.5, 'Free thinking solves the design.'], ['think', 'fusion', -1, 'Free thinking solves the design.'], ['fusion', 'farms', -1, 'Indoor farms run on cheap power.'], ['orbit', 'asteroid', -2, 'Cheap launches make the trip possible.']
  ];
  /* ---------- the future rewires the present: future, what it changes, what is left of it (1 is all of it), why
     e:event>reading   l:reading>reading   h:holding<reading ---------- */
  var REWIRE = [
    ['fusion', 'e:hormuz>oil', 0.08, 'Fusion power got there first, so hardly anyone needs that oil.'], ['fusion', 'e:hormuz>fear', 0.2], ['fusion', 'e:hormuz>freight', 0.2], ['fusion', 'e:suez>oil', 0.1], ['fusion', 'e:peace>oil', 0.15, 'Fusion power got there first, so oil has less to do with peace.'], ['fusion', 'e:monsoon>power', 0.1],
    ['fusion', 'l:oil>freight', 0.15], ['fusion', 'l:oil>food', 0.15], ['fusion', 'l:oil>power', 0], ['fusion', 'l:oil>rates', 0.15], ['fusion', 'l:oil>rupee', 0.15], ['fusion', 'l:seats>power', 0.1], ['fusion', 'l:ai>power', 0.1],
    ['robots', 'e:taiwan>chips', 0.14, 'Robots got there first. They can build a chip plant anywhere.'], ['robots', 'e:taiwan>fear', 0.25], ['robots', 'e:suez>freight', 0.55],
    ['robots', 'h:homes<rates', 1.7, 'Robots got there first. They can build anything, so cheap money builds more.'], ['robots', 'h:car<rates', 1.5], ['robots', 'h:dc<rates', 1.5], ['robots', 'h:chip<rates', 1.3],
    ['flight', 'e:suez>freight', 0.4, 'Planes without pilots got there first and carry the urgent cargo.'], ['flight', 'e:suez>fear', 0.4],
    ['farms', 'e:monsoon>food', 0.1, 'Food without farms got there first, so rain matters less.'], ['farms', 'l:oil>food', 0.3], ['farms', 'l:freight>food', 0.3],
    ['think', 'e:agents>seats', 0.2, 'Free AI got there first, so there are few desks left to take.'], ['think', 'e:agents>fear', 0.2],
    ['orbit', 'e:taiwan>chips', 0.55, 'Some chips are made in orbit now.'],
    ['asteroid', 'e:metals>metals', 0.04, 'An asteroid full of metal got there first.'], ['asteroid', 'e:metals>fear', 0.15],
    ['hearts', 'h:homes<rates', 1.3, 'People live longer, so home loans run longer.']
  ];
  /* the pair worth comparing: which future changes this event the most, and the other way round */
  var TWIN = { hormuz: 'fusion', rates: 'robots', taiwan: 'robots', suez: 'flight', monsoon: 'farms', agents: 'think', metals: 'asteroid', peace: 'fusion', fusion: 'hormuz', robots: 'taiwan', flight: 'suez', farms: 'monsoon', think: 'agents', asteroid: 'metals', hearts: 'rates', orbit: 'taiwan' };

  /* ---------- holdings: s = {reading: [% change per unit, extra days before it bites, why, side]}. side -1: only counts when the reading is below today, 1: only above ---------- */
  var HOLDINGS = [
    { id: 'airline', name: 'Airline', lat: 28.6, lon: 77.2, units: 1, s: {
      oil: [-0.30, 9, 'Fuel is one of its biggest bills. Hedges run out first, then every flight costs more.'], fly: [-0.34, 6, 'It no longer pays for pilots.'], roofs: [-0.16, 8, 'A plane without a pilot still needs somewhere to land.'],
      fear: [-1.2, 0, 'People postpone trips when markets fall.'], rates: [-2, 14, 'Aircraft are bought with debt.'], rupee: [-0.5, 6, 'It earns rupees and pays for fuel and aircraft in dollars.'] } },
    { id: 'oil', name: 'Oil producer', lat: 29.8, lon: -95.4, units: 1, s: {
      oil: [0.35, 1, 'It sells the thing that just became scarce.'], power: [0.22, 12, 'Cheap power takes away its customers.', -1], fear: [-0.8, 0, 'Everything sells off a little at first.'], rates: [-1, 10, 'New wells cost more to finance.'] } },
    { id: 'chip', name: 'Chip designer', lat: 37.5, lon: 127, units: 1, s: {
      chips: [-0.70, 5, 'It designs chips and buys them from someone else’s plant.'], ai: [-0.14, 5, 'Free thinking runs on its chips.', -1], robots: [-0.18, 8, 'Every robot needs its chips.', -1], fear: [-1.6, 0, 'Highly priced shares fall hardest in a scare.'], rates: [-5, 2, 'Most of its value is profit far in the future.'] } },
    { id: 'car', name: 'Carmaker', lat: 31.2, lon: 121.5, units: 0, s: {
      chips: [-0.45, 12, 'A car missing one chip cannot leave the factory.'], robots: [-0.30, 10, 'Robots build its cars for almost nothing.', -1], metals: [-0.10, 10, 'Electric motors need rare metals.'], fly: [0.16, 14, 'Some people fly over the traffic.', -1], rates: [-4, 14, 'Most cars are bought on credit.'],
      oil: [-0.10, 10, 'Costly fuel slows sales.'], freight: [-0.05, 10, 'Parts cross an ocean before they are bolted on.'], fear: [-1.3, 0, 'A car is the first big purchase people delay.'] } },
    { id: 'soft', name: 'Business software', lat: 47.6, lon: -122.3, units: 1, s: {
      seats: [-0.55, 10, 'It charges per person. Fewer people, fewer seats.'], ai: [0.25, 6, 'Nobody pays much for thinking that is free.', -1], rates: [-7, 2, 'Most of its value is profit far in the future.'], fear: [-1.2, 0, 'Software budgets are the first to be frozen.'] } },
    { id: 'itserv', name: 'IT services', lat: 12.97, lon: 77.6, units: 1, s: {
      seats: [-0.40, 20, 'It sells hours of work that software now does.'], checks: [0.26, 8, 'Someone has to check the machines, and it has the people.'], rates: [-3, 20, 'Clients cut projects when money costs more.'], fear: [-1.0, 0, 'Clients delay signing.'], rupee: [0.5, 10, 'It earns dollars and pays salaries in rupees.'] } },
    { id: 'bank', name: 'Bank', lat: 51.5, lon: -0.1, units: 1, s: {
      fear: [-2.0, 0, 'Loan losses are what people fear first.'], rates: [1.5, 10, 'It earns more on every loan it makes.'], food: [-0.08, 20, 'Squeezed households miss payments.'], ai: [0.10, 12, 'Free thinking compares every fee it charges.', -1], seats: [-0.10, 25, 'People who lose work miss payments.'] } },
    { id: 'dc', name: 'Data centres', lat: 1.5, lon: 103.7, units: 1, s: {
      rates: [-6, 5, 'They are built with borrowed money.'], chips: [-0.35, 16, 'Empty racks earn nothing.'], power: [-0.22, 8, 'Electricity is the main running cost.'], ai: [-0.12, 8, 'Free thinking has to run somewhere.', -1], launch: [0.34, 12, 'Rivals put their computers in orbit, where the sun never sets.', -1],
      seats: [0.12, 12, 'The AI that took over runs here.'], fear: [-1.0, 0, 'Projects pause.'] } },
    { id: 'ship', name: 'Container line', lat: 37.9, lon: 23.6, units: 0, s: {
      freight: [0.35, 2, 'Longer routes and fewer free ships mean higher prices for each box.'], oil: [-0.12, 6, 'Ships burn a lot of fuel.'], fear: [-1.0, 0, 'Less trade is expected.'] } },
    { id: 'food', name: 'Packaged food', lat: -23.5, lon: -46.6, units: 1, s: {
      food: [-0.26, 14, 'Its ingredients are the biggest bill, and shelf prices move slowly.'], robots: [-0.05, 12, 'Robots pack the boxes.', -1], freight: [-0.06, 10, 'Boxes and bottles are bulky to ship.'],
      oil: [-0.05, 14, 'Packaging and trucks both need oil.'], fear: [-0.3, 0, 'People still eat.'] } },
    { id: 'gold', name: 'Gold', lat: -26.2, lon: 28, units: 1, s: {
      fear: [1.8, 0, 'Money looks for somewhere to hide.'], metals: [0.62, 4, 'A mountain of gold arrives from space.', -1], rates: [-4, 3, 'Gold pays no interest, so high rates hurt it.'], rupee: [0.6, 0, 'Gold is priced in dollars, so a weak rupee lifts it.'] } },
    { id: 'bond', name: 'Government bonds', lat: 38.9, lon: -77, units: 0, s: {
      rates: [-6.5, 0, 'When new bonds pay more, old ones are worth less.'], fear: [0.8, 0, 'Money looks for somewhere to hide.'], food: [-0.05, 14, 'Food prices push inflation up.'], oil: [-0.03, 10, 'Oil prices push inflation up.'] } },
    { id: 'med', name: 'Medicine maker', lat: 55.7, lon: 12.6, units: 1, s: {
      care: [-0.36, 6, 'Everyone wants what it can now make.', -1], checks: [-0.20, 8, 'No hospital pays before the test.'], ai: [-0.14, 14, 'Free thinking finds new medicines.', -1], fear: [-0.3, 0, 'People still need medicine.'], rates: [-1.5, 12, 'New medicines take years to pay back.'] } },
    { id: 'homes', name: 'Homes and land', lat: 6.5, lon: 3.4, units: 1, s: {
      rates: [-4, 20, 'Cheaper home loans lift what people can pay.'], care: [-0.12, 20, 'People who live longer keep their homes longer.', -1], seats: [-0.18, 20, 'People who lose work stop buying homes.'], roofs: [0.22, 6, 'Rooftops became places to land.'], robots: [0.12, 20, 'Robots can build a house in a day.', -1], food: [0.10, 25, 'Farmland is not needed, so land gets cheaper.', -1], fear: [-0.8, 0, 'Buyers wait.'] } }
  ];
  var NH = HOLDINGS.length, HX = {}; HOLDINGS.forEach(function (h, i) { HX[h.id] = i; });

  /* the gate in each future. Something gets cheap, something else gets scarce, and whoever owns the scarce part gets paid.
     Of every 100 a customer pays: cost goes on making it, the fee goes to whoever owns the gate (high while it is scarce, low when there is room for all),
     op is what the gate costs to run, and the rest stays with the maker. own and mk: how each side does in the demo, gate shut and gate open */
  var GATES = {
    orbit:    { owner: 'Return flights',   maker: 'Orbital factory',  c0: 0.60, cost: 40, high: 50, low: 14, op: 10, own: [60, -30], mk: [-12, 66], ready: '1,000 ready.',           some: 'get home.',     all: 'Everyone gets home.',        part: 'the trip home',           wait: 'waiting in orbit',     done: 'home' },
    fusion:   { owner: 'Water company',    maker: 'Fresh water plant', c0: 0.50, cost: 50, high: 40, low: 16, op: 12, own: [65, -25], mk: [-10, 52], ready: '1,000 water plants ready.', some: 'get water.', all: 'Every plant gets water.',    part: 'the right to the water',  wait: 'waiting for a permit', done: 'running' },
    flight:   { owner: 'City rooftops',    maker: 'Airline',          c0: 0.40, cost: 40, high: 48, low: 16, op: 8,  own: [54, -18], mk: [-24, 40], ready: '1,000 in the air.',      some: 'can land.',     all: 'Everyone can land.',         part: 'the place to land',       wait: 'still circling',       done: 'landed' },
    robots:   { owner: 'Safety inspector', maker: 'Robot maker',      c0: 0.50, cost: 45, high: 44, low: 14, op: 7,  own: [55, -22], mk: [-26, 38], ready: '1,000 robots ready.',    some: 'pass a check.', all: 'Every robot gets checked.',  part: 'the safety check',        wait: 'waiting for a check',  done: 'at work' },
    hearts:   { owner: 'Test lab',         maker: 'Medicine maker',   c0: 0.50, cost: 52, high: 30, low: 12, op: 7,  own: [55, -22], mk: [-21, 34], ready: '1,000 hearts ready.',    some: 'get tested.',   all: 'Every heart gets tested.',   part: 'the test',                wait: 'waiting for a test',   done: 'with a patient' },
    think:    { owner: 'Answer checker',   maker: 'AI software',      c0: 0.45, cost: 5,  high: 70, low: 20, op: 12, own: [60, -22], mk: [-54, 20], ready: '1,000 answers ready.',   some: 'get checked.',  all: 'Every answer gets checked.', part: 'the check',               wait: 'not checked',          done: 'trusted' },
    farms:    { owner: 'Power grid',       maker: 'Food tower',       c0: 0.45, cost: 48, high: 38, low: 14, op: 9,  own: [50, -20], mk: [-16, 44], ready: '1,000 towers ready.',    some: 'get power.',    all: 'Every tower gets power.',    part: 'the power line',          wait: 'waiting for a line',   done: 'growing food' },
    asteroid: { owner: 'Metal refinery',   maker: 'Space miner',      c0: 0.40, cost: 42, high: 46, low: 16, op: 10, own: [58, -26], mk: [-18, 48], ready: '1,000 loads ready.',     some: 'get refined.',  all: 'Every load gets refined.',   part: 'the refinery',            wait: 'waiting to land',      done: 'turned into metal' }
  };

  /* ---------- lookups ---------- */
  function event(id) { return EVENTS[EX[id]]; }
  function holding(id) { return HOLDINGS[HX[id]]; }
  function read(id) { return READS[IX[id]]; }
  var LOW = -80, HIGH = 80;

  /* ---------- the lists as plain numbers, so that 25,000 worlds can run on a phone ---------- */
  var C = {};
  function compile() {
    var d = [], l = [], h = [], key = {};
    EVENTS.forEach(function (e, i) { for (var r in e.f) { key['e:' + e.id + '>' + r] = [0, d.length]; d.push([i, IX[r], e.f[r][0]]); } });
    LINKS.map(function (q, i) { return i; }).sort(function (a, b) { return IX[LINKS[a][1]] - IX[LINKS[b][1]]; }).forEach(function (i) { var q = LINKS[i]; key['l:' + q[0] + '>' + q[1]] = [1, l.length]; l.push([IX[q[0]], IX[q[1]], q[2]]); });
    HOLDINGS.forEach(function (o, i) { for (var r in o.s) { key['h:' + o.id + '<' + r] = [2, h.length]; h.push([i, IX[r], o.s[r][0], o.s[r][3] || 0]); } });
    var col = function (a, j, T) { return T.from(a.map(function (q) { return q[j]; })); }, I = Int16Array, F = Float64Array;
    C = { key: key, nd: d.length, dE: col(d, 0, I), dR: col(d, 1, I), dV: col(d, 2, F), nl: l.length, lA: col(l, 0, I), lB: col(l, 1, I), lV: col(l, 2, F), nh: h.length, hH: col(h, 0, I), hR: col(h, 1, I), hV: col(h, 2, F), hS: col(h, 3, I),
      m: [new F(d.length), new F(l.length), new F(h.length)], lev: new F(E), jolt: new F(E), x: new F(K), raw: new F(K), hx: new F(NH) };
    var m = REWIRE.map(function (q) { var t = key[q[1]]; return [EX[q[0]], t[0], t[1], q[2]]; });
    C.nm = m.length; C.mE = col(m, 0, I); C.mT = col(m, 1, I); C.mI = col(m, 2, I); C.mV = col(m, 3, F); C.lo = F.from(READS.map(function (r) { return r.min; })); C.hi = F.from(READS.map(function (r) { return r.max; })); C.fear = IX.fear;
    /* where each reading's links start and stop */
    C.l0 = new I(K + 1); for (var k = 0, i = 0; k < K; k++) { C.l0[k] = i; while (i < l.length && l[i][1] === k) i++; } C.l0[K] = l.length;
    C.sh = SHIFTS.map(function (q) { return [EX[q[0]], EX[q[1]], q[2]]; });
  }

  /* how much of an event is felt "age" years after it began */
  function pulse(e, age) { if (age <= 0) return 0; var up = age < 0.15 ? ease(age / 0.15) : 1; return age < e.hold ? up : up * Math.exp(-(age - e.hold) / e.fade); }
  var JOLT = { hold: 0.7, fade: 0.45 };                                             /* fear always fades quickly */
  function arrive(age) { return age <= 0 ? 0 : age >= 1.1 ? 1 : ease(age / 1.1); }

  /* from the levels in C.lev and C.jolt to readings (C.x) and holdings (C.hx). noise: ordinary ups and downs, off: where they start */
  function run(pins, noise, off) {
    var c = C, md = c.m[0], ml = c.m[1], mh = c.m[2], x = c.x, i, k;
    md.fill(1); ml.fill(1); mh.fill(1); x.fill(0); c.hx.fill(0);
    for (i = 0; i < c.nm; i++) { var lv = c.lev[c.mE[i]]; if (lv > 0) c.m[c.mT[i]][c.mI[i]] *= 1 + (c.mV[i] - 1) * lv; }
    for (i = 0; i < c.nd; i++) { var a = c.dR[i] === c.fear ? c.jolt[c.dE[i]] : c.lev[c.dE[i]]; if (a) x[c.dR[i]] += a * c.dV[i] * md[i]; }
    for (k = 0; k < K; k++) { for (i = c.l0[k]; i < c.l0[k + 1]; i++) x[k] += c.lV[i] * ml[i] * x[c.lA[i]]; if (noise) x[k] += noise[off + k]; c.raw[k] = x[k]; if (pins && typeof pins[k] === 'number') x[k] = pins[k]; else x[k] = x[k] < c.lo[k] ? c.lo[k] : x[k] > c.hi[k] ? c.hi[k] : x[k]; }
    for (i = 0; i < c.nh; i++) { var v = x[c.hR[i]], sd = c.hS[i]; if (sd && v * sd < 0) continue; c.hx[c.hH[i]] += v * c.hV[i] * mh[i]; }
    for (i = 0; i < NH; i++) c.hx[i] = clamp(c.hx[i], LOW, HIGH);
  }

  /* ---------- the calendar: when each future arrives, given everything that has happened so far ----------
     s.log: [{id, y}] what the visitor dropped in, and when. s.off: futures taken out of this world */
  function move(was, y, d) { return d < 0 ? Math.min(was, Math.max(y + 0.5, was + d)) : was + d; }
  function calendar(s) {
    var D = {}, done = {}, seen = {}, moved = [], log = s.log.slice().sort(function (a, b) { return a.y - b.y; }), i = 0;
    NEXT.forEach(function (e) { D[e.id] = s.off && s.off[e.id] ? NEVER : e.y; });
    for (var guard = 0; guard < 80; guard++) {
      var n = null; NEXT.forEach(function (e) { if (!done[e.id] && D[e.id] < NEVER && (!n || D[e.id] < D[n])) n = e.id; });
      var a = i < log.length ? log[i] : null, id, y; if (!n && !a) break;
      if (a && (!n || a.y <= D[n])) { i++; id = a.id; y = a.y; if (event(id).kind === 'next') { if (done[id]) continue; D[id] = y; done[id] = 1; } } else { id = n; y = D[n]; done[id] = 1; }
      SHIFTS.forEach(function (q) {
        if (q[0] !== id || done[q[1]] || D[q[1]] >= NEVER) return; var was = D[q[1]], to = move(was, y, q[2] * (seen[id] ? 0.5 : 1)); if (Math.abs(to - was) < 0.05) return; D[q[1]] = to; moved.push({ by: id, at: y, id: q[1], d: to - was, why: q[3] });
      });
      seen[id] = 1;
    }
    return { D: D, moved: moved };
  }
  /* the whole world in one year */
  function at(s, y, cal) {
    cal = cal || calendar(s); C.lev.fill(0); C.jolt.fill(0);
    NEXT.forEach(function (e) { C.lev[EX[e.id]] = arrive(y - cal.D[e.id]); });
    s.log.forEach(function (o) { var e = event(o.id), i = EX[o.id]; if (e.kind !== 'now') return; C.lev[i] = Math.max(C.lev[i], pulse(e, y - o.y)); C.jolt[i] = Math.max(C.jolt[i], pulse(JOLT, y - o.y)); });
    return snap(s);
  }
  function snap(s) {
    var pins = null; if (s.pins) for (var p in s.pins) if (typeof s.pins[p] === 'number') { pins = pins || {}; pins[IX[p]] = s.pins[p]; }
    run(pins); return { x: Array.from(C.x), h: Array.from(C.hx), lev: Array.from(C.lev), jolt: Array.from(C.jolt), m: [Array.from(C.m[0]), Array.from(C.m[1]), Array.from(C.m[2])], pins: pins, let: Array.from(C.x, function (v, k) { return (pins && typeof pins[k] === 'number') || Math.abs(C.raw[k]) < 1e-9 ? 1 : v / C.raw[k]; }) };
  }
  /* every event in full on the same morning */
  function all(s) { C.lev.fill(1); C.jolt.fill(1); return snap({ pins: s && s.pins }); }

  /* ---------- what you own: the money is split equally between the kinds you hold ---------- */
  function units0() { var u = {}; HOLDINGS.forEach(function (h) { u[h.id] = h.units; }); return u; }
  function weights(units) { var sum = 0, w = {}; HOLDINGS.forEach(function (h) { sum += units[h.id] || 0; }); HOLDINGS.forEach(function (h) { w[h.id] = sum ? (units[h.id] || 0) / sum : 0; }); return w; }
  function total(units, w) { var k = weights(units), t = 0; HOLDINGS.forEach(function (h, i) { t += k[h.id] * w.h[i]; }); return t; }
  /* the same readings while they are still on their way, for the picture */
  function impacts(x, w) { var out = new Array(NH).fill(0); for (var i = 0; i < C.nh; i++) { var v = x[C.hR[i]], sd = C.hS[i]; if (sd && v * sd < 0) continue; out[C.hH[i]] += v * C.hV[i] * w.m[2][i]; } return out.map(function (v) { return clamp(v, LOW, HIGH); }); }

  /* ---------- every chain from a cause to your money, strongest first ----------
     c: points of your money that travel down it. via: readings in order. day: the day each step begins */
  function paths(units, w) {
    var k = weights(units), out = [];
    function go(ev, via, days, amt) {
      var r = via[via.length - 1], day = days[days.length - 1]; amt *= w.let[IX[r]]; if (Math.abs(amt) < 1e-4) return;
      HOLDINGS.forEach(function (h) { var s = h.s[r]; if (!k[h.id] || !s || (s[3] && w.x[IX[r]] * s[3] < 0)) return; var c = amt * s[0] * w.m[2][C.key['h:' + h.id + '<' + r][1]] * k[h.id]; if (Math.abs(c) > 0.004) out.push({ ev: ev, via: via, h: h.id, c: c, days: days.concat(day + s[1]), why: s[2] }); });
      LINKS.forEach(function (l) { if (l[0] === r && !(w.pins && typeof w.pins[IX[l[1]]] === 'number')) { var a = amt * l[2] * w.m[1][C.key['l:' + l[0] + '>' + l[1]][1]]; if (Math.abs(a) > 1e-4) go(ev, via.concat(l[1]), days.concat(day + l[3]), a); } });
    }
    EVENTS.forEach(function (e, i) { for (var f in e.f) { if (w.pins && typeof w.pins[IX[f]] === 'number') continue; var a = (f === 'fear' ? w.jolt[i] : w.lev[i]) * e.f[f][0] * w.m[0][C.key['e:' + e.id + '>' + f][1]]; if (Math.abs(a) > 1e-3) go(e.id, [f], [e.f[f][1]], a); } });
    if (w.pins) for (var p in w.pins) if (w.pins[p]) go(null, [READS[p].id], [0], w.pins[p]);
    return out.sort(function (a, b) { return Math.abs(b.c) - Math.abs(a.c); });
  }

  /* ---------- the story: the world with everything the visitor added, minus the same world without it ---------- */
  function peak(id) { return event(id).kind === 'now' ? 0.5 : 1.15; }
  function bare(s) { var off = Object.assign({}, s.off); s.log.forEach(function (o) { if (event(o.id).kind === 'next') off[o.id] = true; }); return { log: [], off: off }; }
  /* lead: the event being told, one of s.log. x: readings in that world, dx and own: what the visitor's events changed, first: the future that got there first */
  function story(units, s, lead, y) {
    y = lead ? lead.y + peak(lead.id) : typeof y === 'number' ? y : Y0;
    var cal = calendar(s), A = at(s, y, cal), B = at(bare(s), y), all = total(units, A), pct = all - total(units, B), ps = paths(units, A), mine = {}, main = null, any = null, best = 0;
    s.log.forEach(function (o) { mine[o.id] = 1; }); var dx = A.x.map(function (v, k) { return v - B.x[k]; }), clear = function (r) { var k = IX[r]; return Math.abs(dx[k]) >= 0.5 * Math.abs(A.x[k]) && dx[k] * A.x[k] > 0; };
    /* plain market fear touches everything, so a chain about something real wins unless fear is far stronger */
    ps.forEach(function (p) { p.mine = p.ev === null || !!mine[p.ev]; if (!p.mine) return; any = any || p; var v = Math.abs(p.c) * (p.via[0] === 'fear' ? 0.45 : 1) * (lead && p.ev === lead.id ? 1.25 : 1) * (p.via.every(clear) ? 1 : 0.5); if ((p.c < 0) === (pct < 0) && v > best) { best = v; main = p; } });
    main = main || any; if (main) main.clear = main.via.every(clear);
    return { lead: lead || null, y: y, w: A, x: A.x, dx: dx, pct: pct, all: all, paths: ps, main: main, cal: cal, own: A.h.map(function (v, i) { return v - B.h[i]; }), first: lead ? rewired(lead.id, A) : null,
      moved: lead ? cal.moved.filter(function (m) { return m.by === lead.id && !mine[m.id] && Math.abs(m.d) >= 0.4; }) : [] };
  }
  /* the arrived future that changes this event the most, if one does */
  function rewired(id, w) { var best = null, b = 0.2; REWIRE.forEach(function (q) { if (!q[3]) return; var hit = q[1].indexOf('e:' + id + '>') === 0 || (q[1].charAt(0) === 'h' && event(id).f[q[1].split('<')[1]]); if (!hit) return; var v = Math.abs(q[2] - 1) * w.lev[EX[q[0]]]; if (v > b) { b = v; best = { id: q[0], k: q[2], why: q[3] }; } }); return best; }
  /* the same event in every year it could happen, with the rest of the visitor's history left where it is */
  function byYear(units, s, id) {
    var out = [], rest = s.log.filter(function (o) { return o.id !== id; });
    for (var y = Y0; y <= Y1; y++) { var t = { log: rest.concat({ id: id, y: y }), off: s.off, pins: s.pins }, v = y + peak(id), A = at(t, v); out.push({ y: y, pct: total(units, A) - total(units, at(bare(t), v)), first: rewired(id, A) }); }
    return out;
  }

  /* ---------- 25,000 worlds ----------
     Each one is a whole history: which of today's events happen in it, when and how hard, and when each future arrives. The present moves the future in every one of them.
     Its place on the globe decides which event shapes it most: worlds near Hormuz are about oil, worlds near Tokyo about robots.
     The mix is a sample for the demo. It says nothing about how likely any of it is. */
  var NOISE = { metals: 5, launch: 2, care: 2, chips: 0, ai: 3, robots: 3, fly: 3, oil: 9, seats: 0, freight: 7, food: 4, power: 5, fear: 0.8, rates: 0.3, rupee: 0.8, checks: 0, roofs: 0 };
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function dir(lat, lon) { var r = Math.PI / 180; return [Math.cos(lat * r) * Math.sin(lon * r), Math.sin(lat * r), Math.cos(lat * r) * Math.cos(lon * r)]; }
  /* dirs: x, y, z of every world on the globe. T: year of each event in each world, A: how hard it hits, Z: ordinary ups and downs. fill() can be called a slice at a time */
  function makeWorlds(dirs, seed) {
    var n = dirs.length / 3, F = { n: n, T: new Float32Array(n * E), A: new Float32Array(n * E), Z: new Float32Array(n * K), main: new Uint8Array(n), made: 0 }, R = rng(seed || 7), P = EVENTS.map(function (e) { return dir(e.lat, e.lon); }), nz = READS.map(function (r) { return NOISE[r.id]; });
    function gauss() { return Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(6.2831853 * R()); }
    var done = new Uint8Array(E), ord = [];
    F.fill = function (to) {
      to = Math.min(n, to);
      for (var i = F.made; i < to; i++) {
        var o = i * E, best = 0, bd = -2, e, j;
        for (e = 0; e < E; e++) { var d = dirs[i * 3] * P[e][0] + dirs[i * 3 + 1] * P[e][1] + dirs[i * 3 + 2] * P[e][2] + (R() - 0.5) * 0.05; if (d > bd) { bd = d; best = e; } }
        F.main[i] = best;
        for (e = 0; e < E; e++) {
          if (e < NN) { var on = e === best || R() < 0.26; F.T[o + e] = on ? Y0 + (e === best ? 5 * R() * R() : 0.4 + 21 * R()) : NEVER; F.A[o + e] = e === best ? 0.95 + 0.45 * R() : 0.4 + 0.75 * R(); }
          else { F.T[o + e] = e !== best && R() < 0.12 ? NEVER : Math.max(Y0 + 0.4, EVENTS[e].y + gauss() * 3.2 - (e === best ? 5.5 : 0)); F.A[o + e] = 0.8 + 0.2 * R(); }
        }
        /* the present moves the future, in the order in which things happen */
        done.fill(0); for (var g = 0; g < E; g++) {
          var q = -1, t = NEVER; for (e = 0; e < E; e++) if (!done[e] && F.T[o + e] < t) { t = F.T[o + e]; q = e; } if (q < 0) break; done[q] = 1;
          for (j = 0; j < C.sh.length; j++) { var s = C.sh[j], u = o + s[1]; if (s[0] === q && !done[s[1]] && F.T[u] < NEVER) F.T[u] = move(F.T[u], t, s[2] * Math.min(1, F.A[o + q])); }
        }
        for (var k = 0; k < K; k++) F.Z[i * K + k] = nz[k] ? gauss() * nz[k] : 0;
      }
      F.made = Math.max(F.made, to); return F.made >= n;
    };
    return F;
  }
  /* one world in one year, left in C.x and C.hx */
  function look(F, i, y) {
    var o = i * E; for (var e = 0; e < E; e++) { var age = y - F.T[o + e]; if (age <= 0) { C.lev[e] = C.jolt[e] = 0; continue; } var a = F.A[o + e]; if (e < NN) { C.lev[e] = a * pulse(EVENTS[e], age); C.jolt[e] = a * pulse(JOLT, age); } else { C.lev[e] = a * arrive(age); C.jolt[e] = 0; } }
    run(null, F.Z, i * K);
  }
  /* what every world does to this money by the year y. from, to: a slice of the worlds */
  function runWorlds(F, y, units, out, from, to) {
    var w = weights(units), ww = Float64Array.from(HOLDINGS.map(function (h) { return w[h.id]; })), n = to === undefined ? F.n : Math.min(F.n, to);
    for (var i = from || 0; i < n; i++) { look(F, i, y); var t = 0; for (var h = 0; h < NH; h++) t += ww[h] * C.hx[h]; out[i] = t; } return out;
  }
  /* which of them look like this one, one question at a time. out[i]: the question that ruled world i out (9 = still fits), pct[i]: what the same event does to this money there
     rows: did it happen, was the future that changes it already here, does the main reading look the same, does everything else */
  var TOL = { metals: 34, launch: 60, care: 60, chips: 16, ai: 48, robots: 46, fly: 44, oil: 24, seats: 24, freight: 34, food: 24, power: 34, fear: 2.4, rates: 0.9, rupee: 5, checks: 30, roofs: 34 };
  function alike(F, plan, units, out, pct) {
    var id = plan.lead ? plan.lead.id : null, e = id ? EX[id] : -1, tw = id ? EX[TWIN[id]] : -1, here = id ? plan.w.lev[tw] > 0.5 : false, mk = plan.main ? IX[plan.main.via[plan.main.via.length - 1]] : IX.oil, dt = id ? peak(id) : 0.5;
    var rows = [{ k: 'event', id: id, n: 0 }, { k: 'twin', id: id ? TWIN[id] : null, here: here, n: 0 }, { k: 'read', id: READS[mk].id, n: 0 }, { k: 'rest', n: 0 }], got = [], w = weights(units), ww = HOLDINGS.map(function (h) { return w[h.id]; }), tol = READS.map(function (r) { return TOL[r.id]; }), x = plan.x;
    function money() { var p = 0; for (var h = 0; h < NH; h++) p += ww[h] * C.hx[h]; return p; }
    var J = { rows: rows, n: 0, lo: 0, hi: 0, i: 0, done: false, run: function (to) {
      to = Math.min(F.n, to === undefined ? F.n : to);
      for (var i = J.i; i < to; i++) {
        var o = i * E, t = e < 0 ? Y0 + 0.5 : F.T[o + e], a = 9; if (t > Y1) { out[i] = 0; pct[i] = 0; continue; } rows[0].n++; look(F, i, t + dt); var p = money();
        if (tw >= 0 && (C.lev[tw] > 0.5) !== here) a = 1; else { rows[1].n++; if (Math.abs(C.x[mk] - x[mk]) > tol[mk] * 0.8) a = 2; else { rows[2].n++; var d = 0; for (var k = 0; k < K; k++) { var q = (C.x[k] - x[k]) / tol[k]; d += q * q; } if (d > 5.5) a = 3; else rows[3].n++; } }
        if (e >= 0) { C.lev[e] = C.jolt[e] = 0; run(null, F.Z, i * K); p -= money(); } pct[i] = p; out[i] = a; if (a === 9) got.push(p);
      }
      J.i = to; if (to < F.n) return false; got.sort(function (a, b) { return a - b; }); var n = got.length; J.n = n; J.lo = n ? got[Math.floor(n * 0.1)] : 0; J.hi = n ? got[Math.floor(n * 0.9)] : 0; return J.done = true;
    } }; return J;
  }

  /* ---------- the gate, seen from close by. c: how many can get through for every one that is ready. k: how much of the saving the contract hands to the customer ---------- */
  function gate(id, c, k) {
    var g = GATES[id], c0 = g.c0; if (typeof c !== 'number') c = c0; k = k || 0; var shut = clamp(Math.max(0, 1 - c) / (1 - c0), 0, 1), fee = g.low + (g.high - g.low) * shut, q = Math.min(1, c), mk = g.mk[0] + (g.mk[1] - g.mk[0]) * (1 - shut);
    return { c0: c0, c: c, q: q, fee: fee, save: g.high - fee, earn: q * (fee - g.op), earn0: c0 * (g.high - g.op), keep: 100 - g.cost - fee - k * (g.high - fee), back: k * (g.high - fee), owner: g.own[0] + (g.own[1] - g.own[0]) * (1 - shut), maker: g.mk[0] + (mk - g.mk[0]) * (1 - k) };
  }

  /* ---------- readings in words ---------- */
  var US = false;
  function level(id, x) { var b = read(id).base; return id === 'rates' ? Math.max(0.1, b + x) : id === 'fear' ? Math.max(9, b + 5.2 * x) : b * (1 + x / 100); }
  function through(x) { return group(Math.max(0, Math.round((100 - x) / 5) * 50), 'USD'); }
  function show(id, x) {
    if (id === 'oil') return '$' + level(id, x).toFixed(level(id, x) >= 100 ? 0 : 1);
    if (id === 'freight') return '$' + group(Math.round(level(id, x) / 10) * 10, 'USD');
    if (id === 'rates') return level(id, x).toFixed(2) + '%';
    if (id === 'rupee' && !US) return '₹' + level(id, x).toFixed(1);
    if (id === 'fear') return level(id, x).toFixed(1);
    if (read(id).scarce) return x < 3 ? 'enough' : through(x) + ' of 1,000';
    if (Math.abs(x) < 0.5) return 'as today';
    return pct(id === 'chips' || id === 'seats' ? -x : x, 0);
  }
  var THING = { metals: 'rare metals', launch: 'launches', care: 'a new heart', ai: 'AI', robots: 'robots', fly: 'flights', food: 'food', power: 'electricity' }, ONE = { care: 1, ai: 1, food: 1, power: 1 };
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
      case 'seats': return (n === 50 ? 'half' : n + '%') + ' of office work ' + (may ? 'could go' : 'goes') + ' to AI';
      case 'checks': return x < 3 ? 'there ' + (may ? 'could be ' : 'are ') + 'enough safety checks' : 'only ' + through(x) + ' of every 1,000 ' + (may ? 'could get' : 'get') + ' a safety check';
      case 'roofs': return x < 3 ? 'there ' + (may ? 'could be ' : 'is ') + 'room to land' : 'only ' + through(x) + ' of every 1,000 ' + (may ? 'could find' : 'find') + ' a place to land';
      default: return THING[id] + ' ' + (may ? 'could cost ' : ONE[id] ? 'costs ' : 'cost ') + n + '% ' + (up ? 'more' : 'less');
    }
  }
  /* "2 years sooner" */
  function span(d) { var a = Math.abs(d), n = Math.round(a * 2) / 2, t = n < 0.75 ? 'a few months' : n === 1 ? 'a year' : n % 1 ? (Math.floor(n) === 1 ? 'a year and a half' : Math.floor(n) + '½ years') : n + ' years'; return t + (d < 0 ? ' sooner' : ' later'); }

  /* ---------- words ---------- */
  function group(n, cur) {
    var s = String(Math.round(Math.abs(n)));
    if (cur !== 'INR' || s.length < 4) return s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + s.slice(-3);
  }
  function money(n, cur) { return (Math.round(n) < 0 ? '−' : '') + (cur === 'INR' ? '₹' : '$') + group(n, cur); }
  /* for sentences: three figures are enough */
  function about(n, cur) { var a = Math.abs(n), p = a < 1 ? 1 : Math.pow(10, Math.max(0, Math.floor(Math.log10(a)) - 2)); return money(Math.round(a / p) * p, cur); }
  function pct(x, d) { var v = Math.abs(x).toFixed(d === undefined ? 1 : d); return (parseFloat(v) === 0 ? '' : x < 0 ? '−' : '+') + v + '%'; }

  /* ---------- every link, open to the visitor: v() reads it in plain units, set() changes it, base is ours ---------- */
  var PER = { metals: [10, 'Rare metals rise 10%'], launch: [-10, 'Launches get 10% cheaper'], care: [-10, 'Hearts get 10% cheaper to make'], chips: [10, '10% of chips go missing'], ai: [-10, 'AI gets 10% cheaper'], robots: [-10, 'Robots get 10% cheaper'], fly: [-10, 'Flights get 10% cheaper'], oil: [10, 'Oil rises 10%'], seats: [10, '10% of office work goes to AI'],
    freight: [10, 'Shipping costs rise 10%'], food: [10, 'Food costs rise 10%'], power: [10, 'Electricity costs rise 10%'], fear: [1, 'Market fear rises one step'], rates: [1, 'US rates rise 1 point'], rupee: [1, 'A dollar costs 1% more'], checks: [10, '10 in 100 get no safety check'], roofs: [10, '10 in 100 cannot land'] };
  var TO = { chips: 'Chips missing', seats: 'Office work gone to AI', rupee: 'Dollar in rupees', checks: 'Get no safety check', roofs: 'Cannot land' }, UNIT = { rates: 'points', fear: 'steps', checks: 'in 100', roofs: 'in 100' }, KNOBS = [];
  var Cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  function knob(g, when, what, unit, a, i, k, lo, hi) { var o = { g: g, when: when, what: what, unit: unit, lo: lo === undefined ? -100 : lo, hi: hi === undefined ? 100 : hi, base: +(a[i] * k).toFixed(3), v: function () { return +(a[i] * k).toFixed(3); }, set: function (n) { a[i] = clamp(n, o.lo, o.hi) / k; compile(); } }; KNOBS.push(o); return o; }
  /* what a rewiring touches, in words */
  function wire(t) { var q = t.slice(2); if (t.charAt(0) === 'e') { q = q.split('>'); return event(q[0]).col + ', on ' + read(q[1]).name.toLowerCase(); } if (t.charAt(0) === 'l') { q = q.split('>'); return read(q[0]).name + ', on ' + read(q[1]).name.toLowerCase(); } q = q.split('<'); return holding(q[0]).name + ', from ' + read(q[1]).name.toLowerCase(); }
  var LISTS = [
    function (f) { EVENTS.forEach(function (e) { for (var r in e.f) f(0, Cap(e.then), TO[r] || read(r).name, UNIT[r] || '%', e.f[r], 0, 1); }); },
    function (f) { LINKS.forEach(function (l) { f(1, PER[l[0]][1], TO[l[1]] || read(l[1]).name, UNIT[l[1]] || '%', l, 2, PER[l[0]][0]); }); },
    function (f) { HOLDINGS.forEach(function (h) { for (var r in h.s) f(2, PER[r][1], h.name, '%', h.s[r], 0, PER[r][0]); }); },
    function (f) { NEXT.forEach(function (e) { f(3, Cap(e.then), 'Arrives in', 'year', e, 'y', 1, Y0, 2100); }); },
    function (f) { SHIFTS.forEach(function (q) { f(4, Cap(event(q[0]).then), event(q[1]).col, 'years', q, 2, 1, -20, 20); }); },
    function (f) { REWIRE.forEach(function (q) { f(5, 'After ' + event(q[0]).col.replace(/^[A-Z](?=[a-z])/, function (c) { return c.toLowerCase(); }), wire(q[1]), '% left', q, 2, 100, 0, 300); }); }
  ];
  compile(); LISTS.forEach(function (l) { l(knob); }); KNOBS.forEach(function (k) { if (k.what === 'Gold' && k.when === PER.rupee[1]) k.turn = true; });

  /* ---------- the India version and the US version: same sums, different examples, money and spelling ---------- */
  var RAIN = { IN: { then: 'India gets a great monsoon', name: 'Bring a great monsoon', col: 'Great monsoon', calm: 'India’s rain is normal', place: 'India', lat: 20.5, lon: 78.5 },
    US: { then: 'good rain reaches US farms and dams', name: 'Bring good rain to the US', col: 'Good US rain', calm: 'US rain is normal', place: 'US Midwest', lat: 41.9, lon: -93.6 } };
  var SPELL = [[/centre/g, 'center'], [/Carmaker/g, 'Automaker'], [/ertiliser/g, 'ertilizer'], [/programme/g, 'program'], [/favour/g, 'favor'], [/colour/g, 'color'], [/labour/g, 'labor']];
  function said(o, k) { var key = '_' + k; if (o[key] === undefined) o[key] = o[k]; o[k] = US ? SPELL.reduce(function (t, r) { return t.replace(r[0], r[1]); }, o[key]) : o[key]; }
  function region(us) {
    US = !!us; var r = event('monsoon'), v = US ? RAIN.US : RAIN.IN; for (var k in v) r[k] = v[k];
    read('rupee').name = US ? 'US dollar' : 'Rupee'; TO.rupee = US ? 'US dollar' : 'Dollar in rupees'; PER.rupee[1] = US ? 'The dollar gets 1% stronger' : 'A dollar costs 1% more';
    LINKS.forEach(function (l) { said(l, 4); }); HOLDINGS.forEach(function (h) { said(h, 'name'); for (var f in h.s) said(h.s[f], 2); });
    /* a stronger dollar means something else to someone who saves in dollars. Gold is priced in dollars, so there it turns round */
    var d = US ? { airline: 'Tickets sold abroad bring home fewer dollars.', itserv: 'It earns dollars and pays most staff in other currencies.', gold: 'Gold is priced in dollars, so a stronger dollar weighs on it.' } : null;
    if (d) { for (var q in d) holding(q).s.rupee[2] = d[q]; LINKS.forEach(function (l) { if (l[1] === 'rupee' && l[0] === 'oil') l[4] = 'Buyers need dollars to pay for oil.'; if (l[1] === 'rupee' && l[0] === 'rates') l[4] = 'Higher US rates pull money into the dollar.'; }); }
    KNOBS.forEach(function (o) { if (o.turn && (o.base > 0) === US) { var own = o.v() === o.base; o.base = -o.base; if (own) o.set(o.base); } });
    var i = 0; LISTS.forEach(function (l) { l(function (g, when, what) { KNOBS[i].when = when; KNOBS[i++].what = what; }); });
  }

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

  return { Y0: Y0, Y1: Y1, NEVER: NEVER, READS: READS, IX: IX, LINKS: LINKS, EVENTS: EVENTS, EX: EX, NOW: NOW, NEXT: NEXT, SHIFTS: SHIFTS, REWIRE: REWIRE, TWIN: TWIN, HOLDINGS: HOLDINGS, HX: HX, GATES: GATES, STOPS: STOPS, BASE_NOTE: BASE_NOTE, KNOBS: KNOBS, region: region, room: 1.2,
    event: event, holding: holding, read: read, calendar: calendar, at: at, all: all, units0: units0, weights: weights, total: total, impacts: impacts, paths: paths, story: story, peak: peak, byYear: byYear, gate: gate,
    dir: dir, makeWorlds: makeWorlds, runWorlds: runWorlds, alike: alike, level: level, show: show, phrase: phrase, span: span, money: money, about: about, group: group, pct: pct, heat: heat };
});
