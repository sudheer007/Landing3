/* Same job and same storage key as src/lib/utm.ts and carry-utm.tsx, for this page, which runs without React:
   keep the first tagged visit for 30 days and add its utm tags to links to the app when they are used. */
(() => {
  const KEY = 'gc.utm.v1', TTL = 30 * 24 * 60 * 60 * 1000, TAGS = ['utm_source', 'utm_medium', 'utm_campaign'], VALUE = /^[A-Za-z0-9._\- ]{1,64}$/;
  const read = search => { const q = new URLSearchParams(search), out = {}; TAGS.forEach(k => { const v = (q.get(k) || '').trim(); if (v && VALUE.test(v)) out[k] = v; }); return out.utm_source ? out : null; };
  const kept = () => { try { const s = JSON.parse(localStorage.getItem(KEY)), now = Date.now(), u = s && s.utm ? read(new URLSearchParams(s.utm).toString()) : null; return u && typeof s.at === 'number' && s.at <= now && now - s.at <= TTL ? u : null; } catch (e) { return null; } };
  let utm = kept();
  if (!utm) { utm = read(location.search); if (utm) try { localStorage.setItem(KEY, JSON.stringify({ utm, at: Date.now() })); } catch (e) { /* private mode: carry for this page only */ } }
  if (!utm) return;
  const dress = e => {
    const a = e.target instanceof Element && e.target.closest('a[href]'); if (!a) return;
    const u = new URL(a.href); if (u.host !== 'markets.graycommit.com' || u.searchParams.has('utm_source')) return;
    TAGS.forEach(k => { if (utm[k]) u.searchParams.set(k, utm[k]); }); a.href = u.href;
  };
  ['click', 'auxclick', 'contextmenu'].forEach(n => document.addEventListener(n, dress, true));
})();
