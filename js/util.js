/* Small shared helpers. */

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function el(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function makeStore(area) {
  return {
    get(k, d = null) {
      try { const v = area.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; }
    },
    set(k, v) { try { area.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
    del(k) { try { area.removeItem(k); } catch { /* ignore */ } },
  };
}
export const store = makeStore(window.localStorage);
export const session = makeStore(window.sessionStorage);

/* Previous visit (for the terminal's "Last login" line), recorded once per page load. */
export const prevVisit = (() => {
  const p = store.get('baios.lastVisit', null);
  store.set('baios.lastVisit', Date.now());
  return p;
})();

const pad = (n) => String(n).padStart(2, '0');

export function fmtMenuClock(d = new Date()) {
  const day = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).replace(',', '');
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  return `${day} ${time}`;
}

export function fmtBigTime(d = new Date()) {
  const h = d.getHours() % 12 || 12;
  return `${h}:${pad(d.getMinutes())}`;
}

export function fmtShortTime(d = new Date()) {
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M$/i, '');
}

export function fmtLongDate(d = new Date()) {
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

export function fmtLastLogin(ts) {
  const d = new Date(ts);
  const wd = d.toLocaleDateString('en-US', { weekday: 'short' });
  const mo = d.toLocaleDateString('en-US', { month: 'short' });
  return `${wd} ${mo} ${String(d.getDate()).padStart(2, ' ')} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function fmtUptime(ms) {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const h = Math.floor(m / 60);
  if (h) return `${h} hour${h > 1 ? 's' : ''}, ${m % 60} min${m % 60 === 1 ? '' : 's'}`;
  if (m) return `${m} min${m > 1 ? 's' : ''}, ${s % 60} sec${s % 60 === 1 ? '' : 's'}`;
  return `${s} sec${s === 1 ? '' : 's'}`;
}

/* Run fn every minute boundary-ish (every 10s is cheap and keeps clocks right). */
export function everyClockTick(fn) {
  fn();
  return setInterval(fn, 10_000);
}

export function openExternal(href) {
  if (!href) return;
  window.open(href, '_blank', 'noopener');
}
