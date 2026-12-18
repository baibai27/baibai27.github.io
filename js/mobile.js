/* ==========================================================================
   Phone ("pocket") edition: lock screen, home screen with widgets, and
   full-screen app sheets that stack like a navigation controller.
   ========================================================================== */

import { site, projects, experience, education } from './content.js';
import { APPS, appIds } from './apps.js';
import { appIcon, logo, statusIcons, avatar } from './icons.js';
import { esc, $, $$, el, sleep, reducedMotion, session, store, fmtShortTime, fmtBigTime, fmtLongDate, everyClockTick, openExternal } from './util.js';

const DOCK = ['terminal', 'projects', 'about', 'mail'];
const GRID = ['experience', 'skills', 'browser', 'github', 'sysinfo', 'linkedin', 'resume'].filter((id) => appIds.includes(id));
const LABELS = { sysinfo: site.osName, about: 'About', browser: 'Browser' };

const ease = 'cubic-bezier(.2,.8,.2,1)';
const anim = (node, frames, ms) =>
  reducedMotion() ? { finished: Promise.resolve() } : node.animate(frames, { duration: ms, easing: ease, fill: 'both' });

/* ------------------------------------------------------------------ */
/* Sheet stack                                                         */
/* ------------------------------------------------------------------ */

class Sheets {
  constructor(phone, layer) {
    this.phone = phone;
    this.layer = layer;
    this.stack = [];
    this.origin = null;
  }

  get top() { return this.stack[this.stack.length - 1] || null; }

  open(id, opts = {}, originEl = null) {
    const app = APPS[id];
    if (!app) return null;
    if ('href' in app) { openExternal(app.href); return null; }

    const at = this.stack.findIndex((s) => s.id === id);
    if (at >= 0) {
      while (this.stack.length - 1 > at) this.pop(true);
      this.stack[at].inst.navigate?.(opts);
      return this.stack[at];
    }
    return this.push(id, app, opts, originEl);
  }

  push(id, app, opts, originEl) {
    const prev = this.top;
    const back = prev ? (LABELS[prev.id] || prev.app.title) : 'Home';
    const sheet = el(`
      <section class="sheet app-${id}" role="dialog" aria-label="${esc(app.title)}">
        <header class="sheet-nav">
          <button type="button" class="sheet-back"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${esc(back)}</span></button>
          <h1 class="sheet-title">${esc(app.title)}</h1>
          <span class="sheet-end"></span>
        </header>
        <div class="sheet-body"></div>
        <button type="button" class="sheet-home" aria-label="Go to home screen"><i></i></button>
      </section>`);
    const rec = { id, app, el: sheet, inst: {} };
    rec.ctx = {
      mode: 'mobile',
      apps: appIds,
      open: (a, o) => this.open(a, o),
      close: () => (this.top === rec ? this.pop() : null),
      isActive: () => this.top === rec,
      setTitle: (t) => { $('.sheet-title', sheet).textContent = t; },
    };
    $('.sheet-back', sheet).addEventListener('click', () => this.pop());
    $('.sheet-home', sheet).addEventListener('click', () => this.home());
    this.swipeHome($('.sheet-home', sheet));

    this.layer.appendChild(sheet);
    this.stack.push(rec);
    rec.inst = app.mount($('.sheet-body', sheet), rec.ctx, opts) || {};
    this.phone.classList.add('has-sheet');

    if (!prev) {
      // zoom out of the tapped icon, like a phone app launch
      const o = this.originPoint(originEl);
      this.origin = o;
      sheet.style.transformOrigin = `${o.x}px ${o.y}px`;
      anim(sheet, [{ transform: 'scale(.12)', opacity: 0, borderRadius: '40px' }, { transform: 'none', opacity: 1, borderRadius: '0px' }], 380);
    } else {
      anim(sheet, [{ transform: 'translateX(100%)' }, { transform: 'none' }], 340);
      anim(prev.el, [{ transform: 'none', filter: 'brightness(1)' }, { transform: 'translateX(-28%)', filter: 'brightness(.7)' }], 340);
    }
    return rec;
  }

  originPoint(node) {
    const p = this.phone.getBoundingClientRect();
    if (!node) return { x: p.width / 2, y: p.height / 2 };
    const r = node.getBoundingClientRect();
    return { x: r.left - p.left + r.width / 2, y: r.top - p.top + r.height / 2 };
  }

  pop(instant = false) {
    const rec = this.stack.pop();
    if (!rec) return;
    rec.inst.destroy?.();
    const prev = this.top;
    if (instant) { rec.el.remove(); if (prev) prev.el.getAnimations().forEach((a) => a.cancel()); this.afterChange(); return; }
    if (prev) {
      anim(rec.el, [{ transform: 'none' }, { transform: 'translateX(100%)' }], 300).finished.then(() => rec.el.remove());
      anim(prev.el, [{ transform: 'translateX(-28%)', filter: 'brightness(.7)' }, { transform: 'none', filter: 'brightness(1)' }], 300)
        .finished.then(() => prev.el.getAnimations().forEach((a) => a.cancel()));
    } else {
      anim(rec.el, [{ transform: 'none', opacity: 1 }, { transform: 'scale(.12)', opacity: 0, borderRadius: '40px' }], 320).finished.then(() => rec.el.remove());
    }
    this.afterChange();
  }

  home() {
    while (this.stack.length > 1) this.pop(true);
    this.pop();
  }

  afterChange() {
    this.phone.classList.toggle('has-sheet', this.stack.length > 0);
    if (document.activeElement && this.phone.contains(document.activeElement) && !this.stack.length) document.activeElement.blur();
  }

  swipeHome(handle) {
    let sy = null;
    handle.addEventListener('pointerdown', (e) => { sy = e.clientY; handle.setPointerCapture(e.pointerId); });
    handle.addEventListener('pointerup', (e) => { if (sy != null && sy - e.clientY > 30) this.home(); sy = null; });
  }
}

/* ------------------------------------------------------------------ */
/* Boot + lock                                                         */
/* ------------------------------------------------------------------ */

async function bootScreen(phone) {
  const boot = el(`<div class="m-boot" aria-hidden="true"><div class="m-boot-logo">${logo()}</div><div class="m-boot-bar"><i></i></div></div>`);
  phone.appendChild(boot);
  await sleep(1100);
  boot.classList.add('out');
  await sleep(350);
  boot.remove();
}

function lockScreen(phone) {
  return new Promise((resolve) => {
    const lock = el(`
      <div class="m-lock" role="button" tabindex="0" aria-label="Unlock">
        <div class="m-lock-date"></div>
        <div class="m-lock-time"></div>
        <div class="m-note">
          <span class="m-note-ic m-avatar">${avatar(site.avatar)}</span>
          <span class="m-note-body">
            <span class="m-note-head"><b>${esc(site.osName)}</b><span>now</span></span>
            <span class="m-note-text">Hi, I'm ${esc(site.firstName)} 👋 Welcome to my portfolio. Tap to open.</span>
          </span>
        </div>
        <div class="m-lock-foot"><span>Swipe up or tap to open</span><i></i></div>
      </div>`);
    phone.appendChild(lock);
    const timer = everyClockTick(() => {
      $('.m-lock-date', lock).textContent = fmtLongDate();
      $('.m-lock-time', lock).textContent = fmtBigTime();
    });
    let done = false;
    const unlock = () => {
      if (done) return;
      done = true;
      clearInterval(timer);
      anim(lock, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-100%)', opacity: 0.6 }], 420).finished.then(() => { lock.remove(); resolve(); });
    };
    lock.addEventListener('click', unlock);
    lock.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') unlock(); });
    let sy = null;
    lock.addEventListener('pointerdown', (e) => { sy = e.clientY; });
    lock.addEventListener('pointermove', (e) => { if (sy != null && sy - e.clientY > 40) unlock(); });
  });
}

/* ------------------------------------------------------------------ */
/* Home screen                                                         */
/* ------------------------------------------------------------------ */

function homeHtml(framed) {
  const featured = projects.find((p) => p.live) || projects[0];
  const icon = (id) => `
    <button type="button" class="m-app" data-open="${id}">
      <span class="m-app-ic">${appIcon(APPS[id].icon)}</span>
      <span class="m-app-label">${esc(LABELS[id] || APPS[id].title)}</span>
    </button>`;
  const lead = GRID.slice(0, 4);
  const rest = GRID.slice(4);
  const now = [experience[0], education[0]].filter(Boolean);

  return `
    <div class="m-stage${framed ? ' framed' : ''}">
      <div class="phone" data-wall="${store.get('baios.wall', 'aurora')}">
        <div class="wall" aria-hidden="true"></div>
        <div class="m-status" aria-hidden="true"><b class="m-time"></b><span class="m-island"></span><span class="m-icons">${statusIcons}</span></div>

        <main class="m-home">
          <button type="button" class="m-widget m-term" data-open="terminal" aria-label="Open the terminal">
            <span class="m-term-win">
              <span class="m-term-avatar m-avatar" aria-hidden="true">${avatar(site.avatar)}</span>
              <span class="m-term-lights"><i></i><i></i><i></i></span>
              <span class="m-term-lines">
                <span><span class="p">${esc(site.user)}@${esc(site.host)} ~ %</span> <span class="m-typed"></span><span class="m-cur m-cur-1"></span></span>
                <span class="m-term-out">
                  <b>${esc(site.name)}</b>
                  <span>${esc(site.role)}</span>
                  <span class="dim">${esc(site.studyShort)}</span>
                  <span class="m-next"><span class="p">${esc(site.user)}@${esc(site.host)} ~ %</span> <span class="m-cur"></span></span>
                </span>
              </span>
            </span>
            <span class="m-widget-label">Terminal — tap to try it</span>
          </button>

          <div class="m-grid">
            <button type="button" class="m-widget m-feat" data-open="browser" data-project="${featured.slug}" aria-label="Featured project: ${esc(featured.name)}">
              <span class="m-feat-img"><img src="${featured.image}" alt="" /></span>
              <span class="m-feat-txt"><span class="m-feat-k">Featured</span><b>${esc(featured.name)}</b></span>
            </button>
            ${lead.map(icon).join('')}
            <button type="button" class="m-widget m-now" data-open="experience" aria-label="Latest experience">
              <span class="m-now-k">Latest</span>
              ${now.map((e) => `<span class="m-now-row"><b>${esc(e.orgShort)}</b><span>${esc(e.title)}</span></span>`).join('')}
              <span class="m-now-more">Experience →</span>
            </button>
            ${rest.map(icon).join('')}
          </div>
        </main>

        <nav class="m-dock" aria-label="Dock">${DOCK.map((id) => `
          <button type="button" class="m-app" data-open="${id}" aria-label="${esc(APPS[id].title)}">
            <span class="m-app-ic">${appIcon(APPS[id].icon)}</span>
          </button>`).join('')}
        </nav>

        <div class="m-sheets"></div>
      </div>
      ${framed ? '<p class="m-stage-note">Phone edition · <a href="?view=desktop">back to desktop</a></p>' : ''}
    </div>`;
}

async function typeWidget(phone) {
  const typed = $('.m-typed', phone);
  const out = $('.m-term-out', phone);
  if (!typed) return;
  const finish = () => { out.classList.add('show'); $('.m-cur-1', phone)?.remove(); };
  if (reducedMotion()) { typed.textContent = 'whoami'; finish(); return; }
  await sleep(500);
  for (const ch of 'whoami') { typed.textContent += ch; await sleep(110); }
  await sleep(250);
  finish();
}

export async function startMobile(root, { skipIntro = false, framed = false } = {}) {
  root.innerHTML = homeHtml(framed);
  const phone = $('.phone', root);
  const sheets = new Sheets(phone, $('.m-sheets', phone));
  document.documentElement.classList.add('is-mobile');

  everyClockTick(() => { $('.m-time', phone).textContent = fmtShortTime(); });

  // Keep the phone sized to the *visible* viewport so the on-screen keyboard never covers the terminal input.
  const vv = window.visualViewport;
  if (vv && !framed) {
    const fit = () => {
      phone.style.height = `${vv.height}px`;
      phone.style.transform = vv.offsetTop ? `translateY(${vv.offsetTop}px)` : '';
    };
    vv.addEventListener('resize', fit);
    vv.addEventListener('scroll', fit);
    fit();
  }

  phone.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-open]');
    if (!btn || btn.closest('.sheet')) return;
    const id = btn.dataset.open;
    const opts = {};
    if (btn.dataset.project) opts.project = btn.dataset.project;
    if (id === 'terminal') {
      opts.intro = !session.get('baios.introDone');
      session.set('baios.introDone', true);
    }
    sheets.open(id, opts, btn.querySelector('.m-app-ic') || btn);
  });

  if (!session.get('baios.unlocked') && !skipIntro) {
    if (!reducedMotion()) await bootScreen(phone);
    await lockScreen(phone);
  }
  session.set('baios.unlocked', true);
  typeWidget(phone);
}
