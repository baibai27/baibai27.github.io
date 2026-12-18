/* ==========================================================================
   Desktop edition: menu bar, desktop icons, windows and a dock.
   ========================================================================== */

import { site, projects, skill } from './content.js';
import { APPS, appIds } from './apps.js';
import { appIcon, fileIcon, folderIcon, markSmall, statusIcons, avatar } from './icons.js';
import { esc, $, $$, el, sleep, reducedMotion, session, store, fmtMenuClock, fmtBigTime, fmtLongDate, everyClockTick, openExternal } from './util.js';

const WALLPAPERS = { aurora: 'Aurora', dusk: 'Dusk', midnight: 'Midnight' };
const DOCK_APPS = ['terminal', 'projects', 'browser', 'about', 'experience', 'skills', 'mail'];
const DOCK_LINKS = ['github', 'linkedin', 'resume'].filter((id) => appIds.includes(id));
const DOCK_SPACE = 92; // keep windows clear of the dock when placing them

const anim = (node, frames, ms) =>
  reducedMotion() ? { finished: Promise.resolve() } : node.animate(frames, { duration: ms, easing: 'cubic-bezier(.2,.8,.2,1)' });

/* ------------------------------------------------------------------ */
/* Window manager                                                      */
/* ------------------------------------------------------------------ */

class WindowManager {
  constructor(layer, dock, onChange) {
    this.layer = layer;
    this.dock = dock;
    this.onChange = onChange;
    this.wins = [];
    this.z = 20;
    this.n = 0;
    this.active = null;
  }

  area() {
    return { w: this.layer.clientWidth, h: this.layer.clientHeight - DOCK_SPACE };
  }

  latest(id) {
    for (let i = this.wins.length - 1; i >= 0; i--) if (this.wins[i].id === id) return this.wins[i];
    return null;
  }

  open(id, opts = {}) {
    const app = APPS[id];
    if (!app) return null;
    if ('href' in app) { openExternal(app.href); return null; }
    const existing = this.latest(id);
    if (existing && !(opts.newWindow && app.multi)) {
      this.restore(existing);
      this.focus(existing);
      existing.inst.navigate?.(opts);
      return existing;
    }
    return this.create(id, app, opts);
  }

  create(id, app, opts) {
    const { w: AW, h: AH } = this.area();
    const w = Math.min(app.size[0], AW - 24);
    const h = Math.min(app.size[1], AH - 16);
    const k = this.n++ % 6;
    let x = opts.x ?? Math.round((AW - w) / 2 + (k - 2) * 28);
    let y = opts.y ?? Math.round((AH - h) / 2 + (k - 2) * 24);
    x = Math.max(8, Math.min(x, AW - w - 8));
    y = Math.max(8, Math.min(y, AH - h));

    const title = app.winTitle ? app.winTitle() : app.title;
    const win = el(`
      <section class="win app-${id}" role="dialog" aria-label="${esc(app.title)}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">
        <header class="win-bar">
          <div class="win-lights">
            <button type="button" class="wl wl-close" aria-label="Close"><svg viewBox="0 0 12 12"><path d="M3.5 3.5l5 5M8.5 3.5l-5 5"/></svg></button>
            <button type="button" class="wl wl-min" aria-label="Minimize"><svg viewBox="0 0 12 12"><path d="M3 6h6"/></svg></button>
            <button type="button" class="wl wl-max" aria-label="Zoom" ${app.fixed ? 'disabled' : ''}><svg viewBox="0 0 12 12"><path d="M3.6 7.6V3.6h4M8.4 4.4v4H4.4"/></svg></button>
          </div>
          <div class="win-title"><span class="win-title-text">${esc(title)}</span></div>
          <div class="win-bar-end"></div>
        </header>
        <div class="win-body"></div>
        ${app.fixed ? '' : '<div class="win-grip" aria-hidden="true"></div>'}
      </section>`);

    const rec = { id, app, el: win, minimized: false, maxed: false, inst: {} };
    rec.ctx = {
      mode: 'desktop',
      apps: appIds,
      open: (a, o) => this.open(a, o),
      close: () => this.close(rec),
      isActive: () => this.active === rec,
      setTitle: (t) => { if (!app.winTitle) $('.win-title-text', win).textContent = t; },
    };

    this.layer.appendChild(win);
    this.wins.push(rec);
    this.wire(rec);
    this.focus(rec);
    rec.inst = app.mount($('.win-body', win), rec.ctx, opts) || {};
    anim(win, [{ opacity: 0, transform: 'scale(.94) translateY(8px)' }, { opacity: 1, transform: 'none' }], 220);
    this.onChange();
    return rec;
  }

  wire(rec) {
    const { el: win, app } = rec;
    win.addEventListener('pointerdown', () => this.focus(rec), true);
    $('.wl-close', win).addEventListener('click', () => this.close(rec));
    $('.wl-min', win).addEventListener('click', () => this.minimize(rec));
    $('.wl-max', win).addEventListener('click', () => this.toggleMax(rec));

    const bar = $('.win-bar', win);
    bar.addEventListener('dblclick', (e) => { if (!e.target.closest('button') && !app.fixed) this.toggleMax(rec); });
    bar.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('button, input, a')) return;
      if (rec.maxed) return;
      e.preventDefault();
      const sx = e.clientX; const sy = e.clientY;
      const ox = win.offsetLeft; const oy = win.offsetTop;
      const W = this.layer.clientWidth; const H = this.layer.clientHeight;
      this.layer.classList.add('dragging');
      bar.setPointerCapture(e.pointerId);
      const move = (ev) => {
        const nx = Math.max(-win.offsetWidth + 90, Math.min(W - 90, ox + ev.clientX - sx));
        const ny = Math.max(0, Math.min(H - 40, oy + ev.clientY - sy));
        win.style.left = `${nx}px`;
        win.style.top = `${ny}px`;
      };
      const up = () => {
        this.layer.classList.remove('dragging');
        bar.removeEventListener('pointermove', move);
        bar.removeEventListener('pointerup', up);
        bar.removeEventListener('pointercancel', up);
      };
      bar.addEventListener('pointermove', move);
      bar.addEventListener('pointerup', up);
      bar.addEventListener('pointercancel', up);
    });

    const grip = $('.win-grip', win);
    if (grip) {
      grip.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        const sx = e.clientX; const sy = e.clientY;
        const ow = win.offsetWidth; const oh = win.offsetHeight;
        const [mw, mh] = app.min || [320, 220];
        this.layer.classList.add('dragging');
        grip.setPointerCapture(e.pointerId);
        const move = (ev) => {
          win.style.width = `${Math.max(mw, ow + ev.clientX - sx)}px`;
          win.style.height = `${Math.max(mh, oh + ev.clientY - sy)}px`;
        };
        const up = () => {
          this.layer.classList.remove('dragging');
          grip.removeEventListener('pointermove', move);
          grip.removeEventListener('pointerup', up);
        };
        grip.addEventListener('pointermove', move);
        grip.addEventListener('pointerup', up);
      });
    }
  }

  focus(rec) {
    if (!rec || this.active === rec) return;
    rec.el.style.zIndex = ++this.z;
    this.wins.forEach((w) => w.el.classList.toggle('active', w === rec));
    this.active = rec;
    rec.inst.focus?.();
    this.onChange();
  }

  topVisible(except) {
    return this.wins.filter((w) => w !== except && !w.minimized)
      .sort((a, b) => Number(b.el.style.zIndex) - Number(a.el.style.zIndex))[0] || null;
  }

  close(rec) {
    const i = this.wins.indexOf(rec);
    if (i < 0) return;
    this.wins.splice(i, 1);
    rec.inst.destroy?.();
    rec.el.style.pointerEvents = 'none';
    anim(rec.el, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.96)' }], 140).finished.then(() => rec.el.remove());
    if (this.active === rec) { this.active = null; this.focus(this.topVisible(rec)); }
    this.onChange();
  }

  dockTarget(rec) {
    return $(`.dock-item[data-app="${rec.id}"]`, this.dock) || this.dock;
  }

  minimize(rec) {
    if (rec.minimized) return;
    const r = rec.el.getBoundingClientRect();
    const t = this.dockTarget(rec).getBoundingClientRect();
    const dx = t.left + t.width / 2 - (r.left + r.width / 2);
    const dy = t.top + t.height / 2 - (r.top + r.height / 2);
    rec.minimized = true;
    rec.el.classList.add('is-minimizing');
    anim(rec.el, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translate(${dx}px, ${dy}px) scale(.08)` }], 320).finished.then(() => {
      rec.el.hidden = true;
      rec.el.classList.remove('is-minimizing');
    });
    if (this.active === rec) { this.active = null; rec.el.classList.remove('active'); this.focus(this.topVisible(rec)); }
    this.onChange();
  }

  restore(rec) {
    if (!rec.minimized) return;
    rec.minimized = false;
    rec.el.hidden = false;
    const r = rec.el.getBoundingClientRect();
    const t = this.dockTarget(rec).getBoundingClientRect();
    const dx = t.left + t.width / 2 - (r.left + r.width / 2);
    const dy = t.top + t.height / 2 - (r.top + r.height / 2);
    anim(rec.el, [{ opacity: 0, transform: `translate(${dx}px, ${dy}px) scale(.08)` }, { opacity: 1, transform: 'none' }], 300);
    this.onChange();
  }

  toggleMax(rec) {
    const s = rec.el.style;
    rec.el.classList.add('is-zooming');
    setTimeout(() => rec.el.classList.remove('is-zooming'), 280);
    if (!rec.maxed) {
      rec.prev = { left: s.left, top: s.top, width: s.width, height: s.height };
      const { w, h } = this.area();
      Object.assign(s, { left: '6px', top: '6px', width: `${w - 12}px`, height: `${h - 2}px` });
      rec.maxed = true;
    } else {
      Object.assign(s, rec.prev);
      rec.maxed = false;
    }
  }

  /* Keep windows reachable when the browser window shrinks. */
  clampAll() {
    const W = this.layer.clientWidth; const H = this.layer.clientHeight;
    this.wins.forEach((rec) => {
      const s = rec.el.style;
      if (rec.el.offsetWidth > W - 16) s.width = `${W - 16}px`;
      if (rec.el.offsetHeight > H - DOCK_SPACE) s.height = `${Math.max(200, H - DOCK_SPACE)}px`;
      s.left = `${Math.max(-rec.el.offsetWidth + 90, Math.min(rec.el.offsetLeft, W - 90))}px`;
      s.top = `${Math.max(0, Math.min(rec.el.offsetTop, H - 40))}px`;
    });
  }
}

/* ------------------------------------------------------------------ */
/* Boot + lock screens                                                 */
/* ------------------------------------------------------------------ */

async function bootScreen(os) {
  const langs = skill('daily').slice(0, 5).join(', ');
  const fw = ['React', 'Node.js', ...skill('web').slice(0, 2)].join(', ');
  const rows = [
    ['Checking memory', `${projects.length} projects`],
    ['Detecting languages', langs],
    ['Loading frameworks', fw],
    ['Mounting', `/home/${site.user}`],
    ['Starting window server', ''],
    ['Starting terminal', 'zsh-ish 1.0'],
  ];
  const boot = el(`
    <div class="boot" aria-hidden="true">
      <div class="boot-inner">
        <div class="boot-head"><b>${esc(site.osName)} ${esc(site.version)}</b> — Basic Input/Output of ${esc(site.name)}<br><span class="boot-dim">Copyright (C) ${new Date().getFullYear()} ${esc(site.name)}. All rights reserved.</span></div>
        <div class="boot-log"></div>
        <div class="boot-skip">Press any key to skip</div>
      </div>
    </div>`);
  os.appendChild(boot);
  const log = $('.boot-log', boot);
  let skip = false;
  const onSkip = () => { skip = true; };
  window.addEventListener('keydown', onSkip);
  boot.addEventListener('pointerdown', onSkip);

  await sleep(300);
  for (const [label, detail] of rows) {
    const line = el(`<div class="boot-line"><span class="boot-label">${esc(label)}${detail ? `: <span class="boot-dim">${esc(detail)}</span>` : ''}</span><span class="boot-dots"></span><span class="boot-ok">[ OK ]</span></div>`);
    log.appendChild(line);
    if (!skip) await sleep(170 + Math.random() * 160);
  }
  log.appendChild(el('<div class="boot-line boot-welcome">Welcome.</div>'));
  if (!skip) await sleep(450);
  window.removeEventListener('keydown', onSkip);
  boot.classList.add('out');
  await sleep(380);
  boot.remove();
}

function lockScreen(os) {
  return new Promise((resolve) => {
    const lock = el(`
      <div class="lock" role="dialog" aria-label="Log in">
        <div class="lock-clock"><div class="lock-date"></div><div class="lock-time"></div></div>
        <div class="lock-user">
          <div class="lock-avatar" aria-hidden="true">${avatar(site.avatar)}</div>
          <div class="lock-name">${esc(site.name)}</div>
          <button type="button" class="lock-btn">Log in as guest <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8.5 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
          <div class="lock-hint">or press Enter</div>
        </div>
      </div>`);
    os.appendChild(lock);
    const timer = everyClockTick(() => {
      const d = new Date();
      $('.lock-date', lock).textContent = fmtLongDate(d);
      $('.lock-time', lock).textContent = fmtBigTime(d);
    });
    const btn = $('.lock-btn', lock);
    setTimeout(() => btn.focus({ preventScroll: true }), 50);
    let done = false;
    const unlock = () => {
      if (done) return;
      done = true;
      clearInterval(timer);
      window.removeEventListener('keydown', onKey);
      lock.classList.add('out');
      setTimeout(() => { lock.remove(); resolve(); }, reducedMotion() ? 0 : 520);
    };
    const onKey = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); unlock(); } };
    btn.addEventListener('click', unlock);
    window.addEventListener('keydown', onKey);
  });
}

/* ------------------------------------------------------------------ */
/* Desktop shell                                                       */
/* ------------------------------------------------------------------ */

function shellHtml() {
  const deskItems = [
    { label: 'Projects', icon: folderIcon(), open: 'projects' },
    { label: 'about.md', icon: fileIcon('md', '#9a5cff'), open: 'about' },
    { label: 'experience.log', icon: fileIcon('log', '#ef8f12'), open: 'experience' },
    { label: 'skills.txt', icon: fileIcon('txt', '#0f9c88'), open: 'skills' },
    site.links.resume && { label: 'Resume.pdf', icon: fileIcon('pdf', '#e5484d'), open: 'resume' },
  ].filter(Boolean);

  const dockItem = (id) => {
    const a = APPS[id];
    return `<button type="button" class="dock-item" data-app="${id}" aria-label="${esc(a.title)}">
      <span class="dock-tip">${esc(a.title)}</span><span class="dock-ic">${appIcon(a.icon)}</span><span class="dock-dot"></span></button>`;
  };

  return `
    <div class="os desk-mode" data-wall="${store.get('baios.wall', 'aurora')}">
      <div class="wall" aria-hidden="true"></div>
      <header class="menubar">
        <nav class="mb-left" aria-label="Menu bar">
          <button type="button" class="mb-item mb-logo" data-menu="logo" aria-label="${esc(site.osName)} menu">${markSmall()}</button>
          <span class="mb-app"></span>
          <button type="button" class="mb-item" data-menu="file">File</button>
          <button type="button" class="mb-item" data-menu="view">View</button>
          <button type="button" class="mb-item" data-menu="go">Go</button>
          <button type="button" class="mb-item" data-menu="help">Help</button>
        </nav>
        <div class="mb-right">
          <span class="mb-status">${statusIcons}</span>
          <span class="mb-clock"></span>
        </div>
      </header>
      <div class="menu-pop" role="menu" hidden></div>

      <main class="desk">
        <div class="desk-icons" role="list">
          ${deskItems.map((d) => `
            <button type="button" class="desk-icon" role="listitem" data-open="${d.open}">
              <span class="desk-icon-ic">${d.icon}</span><span class="desk-icon-label">${esc(d.label)}</span>
            </button>`).join('')}
        </div>
        <aside class="sticky" aria-label="Note">
          <p class="sticky-h">hi, I'm ${esc(site.firstName)}!</p>
          <p>Double-click the icons, or type <button type="button" class="sticky-cmd" data-run="help">help</button> in the Terminal.</p>
          <p>Hiring? <button type="button" class="sticky-cmd" data-run="sudo hire ${esc(site.user)}">sudo hire ${esc(site.user)}</button></p>
        </aside>
      </main>

      <nav class="dock" aria-label="Dock">
        <div class="dock-inner">
          ${DOCK_APPS.map(dockItem).join('')}
          ${DOCK_LINKS.length ? '<span class="dock-sep" aria-hidden="true"></span>' : ''}
          ${DOCK_LINKS.map(dockItem).join('')}
        </div>
      </nav>
    </div>`;
}

export async function startDesktop(root, { skipIntro = false } = {}) {
  root.innerHTML = shellHtml();
  const os = $('.os', root);
  const desk = $('.desk', os);
  const dock = $('.dock', os);
  const pop = $('.menu-pop', os);
  const appLabel = $('.mb-app', os);

  const wm = new WindowManager(desk, dock, () => {
    appLabel.textContent = wm.active ? wm.active.app.title : site.osName;
    $$('.dock-item[data-app]', dock).forEach((d) => d.classList.toggle('running', !!wm.latest(d.dataset.app)));
  });
  appLabel.textContent = site.osName;

  everyClockTick(() => { $('.mb-clock', os).textContent = fmtMenuClock(); });
  window.addEventListener('resize', () => wm.clampAll());

  /* --- run a command in the (front-most) terminal --- */
  const runInTerminal = (command) => {
    const existing = wm.latest('terminal');
    const rec = wm.open('terminal', existing ? {} : { intro: false });
    if (rec) setTimeout(() => rec.inst.run?.(command), existing ? 60 : 380);
  };

  /* --- dock --- */
  dock.addEventListener('click', (e) => {
    const item = e.target.closest('.dock-item');
    if (!item) return;
    const id = item.dataset.app;
    if (!wm.latest(id) && !('href' in APPS[id])) {
      item.classList.remove('bounce');
      void item.offsetWidth;
      item.classList.add('bounce');
    }
    wm.open(id);
  });

  /* --- desktop icons: select on click, open on double-click (single tap on touch) --- */
  desk.addEventListener('click', (e) => {
    const icon = e.target.closest('.desk-icon');
    $$('.desk-icon', desk).forEach((i) => i.classList.toggle('selected', i === icon));
    if (icon && e.pointerType === 'touch') wm.open(icon.dataset.open);
    const run = e.target.closest('[data-run]');
    if (run) runInTerminal(run.dataset.run);
  });
  desk.addEventListener('dblclick', (e) => {
    const icon = e.target.closest('.desk-icon');
    if (icon) wm.open(icon.dataset.open);
  });
  desk.addEventListener('keydown', (e) => {
    const icon = e.target.closest('.desk-icon');
    if (icon && e.key === 'Enter') { e.preventDefault(); wm.open(icon.dataset.open); }
  });

  /* --- menus --- */
  const goItems = ['terminal', 'projects', 'browser', 'about', 'experience', 'skills', 'mail']
    .map((id) => ({ label: APPS[id].title, act: () => wm.open(id) }));
  const MENUS = {
    logo: () => [
      { label: `About ${site.osName}`, act: () => wm.open('sysinfo') },
      '-',
      { label: 'Switch to Phone Edition', act: () => { location.search = '?view=mobile'; } },
      '-',
      { label: 'Lock Screen', act: () => lockScreen(os) },
      { label: 'Restart…', act: () => { session.del('baios.unlocked'); session.del('baios.introDone'); location.reload(); } },
    ],
    file: () => [
      { label: 'New Terminal Window', act: () => wm.open('terminal', { newWindow: true }) },
      { label: 'New Message', act: () => wm.open('mail') },
      '-',
      { label: 'Minimize Window', act: () => wm.active && wm.minimize(wm.active), disabled: !wm.active },
      { label: 'Close Window', act: () => wm.active && wm.close(wm.active), disabled: !wm.active },
    ],
    view: () => [
      ...Object.entries(WALLPAPERS).map(([k, v]) => ({
        label: `Wallpaper: ${v}`, checked: os.dataset.wall === k,
        act: () => { os.dataset.wall = k; store.set('baios.wall', k); },
      })),
      '-',
      { label: 'Phone Edition', act: () => { location.search = '?view=mobile'; } },
    ],
    go: () => [
      ...goItems,
      '-',
      ...DOCK_LINKS.map((id) => ({ label: `${APPS[id].title} ↗`, act: () => openExternal(APPS[id].href) })),
    ],
    help: () => [
      { label: 'Terminal Commands', act: () => runInTerminal('help') },
      { label: `Contact ${site.firstName}`, act: () => wm.open('mail') },
      '-',
      { label: `About ${site.osName}`, act: () => wm.open('sysinfo') },
    ],
  };

  let openMenu = null;
  let menuItems = [];
  const closeMenu = () => {
    pop.hidden = true;
    openMenu = null;
    $$('.mb-item', os).forEach((m) => m.classList.remove('open'));
  };
  const showMenu = (btn) => {
    const id = btn.dataset.menu;
    menuItems = MENUS[id]();
    pop.innerHTML = menuItems.map((it, i) => (it === '-'
      ? '<div class="menu-sep" role="separator"></div>'
      : `<button type="button" role="menuitem" class="menu-row${it.checked ? ' checked' : ''}" data-i="${i}" ${it.disabled ? 'disabled' : ''}>${esc(it.label)}</button>`)).join('');
    const r = btn.getBoundingClientRect();
    pop.style.left = `${Math.min(r.left, window.innerWidth - 240)}px`;
    pop.hidden = false;
    $$('.mb-item', os).forEach((m) => m.classList.toggle('open', m === btn));
    openMenu = id;
  };
  $('.mb-left', os).addEventListener('click', (e) => {
    const btn = e.target.closest('[data-menu]');
    if (!btn) return;
    if (openMenu === btn.dataset.menu) closeMenu(); else showMenu(btn);
  });
  $('.mb-left', os).addEventListener('pointerover', (e) => {
    const btn = e.target.closest('[data-menu]');
    if (btn && openMenu && openMenu !== btn.dataset.menu) showMenu(btn);
  });
  pop.addEventListener('click', (e) => {
    const row = e.target.closest('.menu-row');
    if (!row) return;
    const it = menuItems[Number(row.dataset.i)];
    closeMenu();
    it?.act();
  });
  document.addEventListener('pointerdown', (e) => {
    if (openMenu && !e.target.closest('.menu-pop, .mb-left')) closeMenu();
  });
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && openMenu) closeMenu(); });

  /* --- boot, lock, first windows --- */
  const firstVisit = !session.get('baios.unlocked');
  if (firstVisit && !skipIntro) {
    if (!reducedMotion()) await bootScreen(os);
    await lockScreen(os);
  }
  session.set('baios.unlocked', true);

  const W = desk.clientWidth;
  const H = desk.clientHeight;
  const showIntro = !session.get('baios.introDone');
  session.set('baios.introDone', true);
  if (W >= 1180) {
    wm.open('about', { x: W - APPS.about.size[0] - 132, y: 28 });
    await sleep(reducedMotion() ? 0 : 160);
  }
  const tw = Math.min(APPS.terminal.size[0], W - 48);
  wm.open('terminal', {
    intro: showIntro,
    x: W >= 1180 ? Math.max(24, Math.round(W * 0.06)) : Math.round((W - tw) / 2),
    y: Math.max(16, Math.min(40, Math.round((H - DOCK_SPACE - APPS.terminal.size[1]) / 2))),
  });
}
