/* ==========================================================================
   App registry. Each app mounts into a container (a desktop window body or
   a phone screen) and gets a ctx: { mode, open(id, opts), close(),
   setTitle(text), isActive(), apps }.
   ========================================================================== */

import { site, projects, experience, education, skills, skill, certifications, coursework, hackathons, projectStatus, mailtoHref } from './content.js';
import { esc, $, $$ } from './util.js';
import { Terminal } from './terminal.js';
import { sendMail } from './mail.js';
import { appIcon, avatar } from './icons.js';

const ext = (href, label, cls = 'btn') =>
  `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener">${label}</a>`;
const shortUrl = (u) => u.replace(/^https?:\/\//, '').replace(/\/$/, '');
const arrow = '<span class="arr" aria-hidden="true">↗</span>';

/* ---------------- Projects (file browser) ---------------- */

const CATS = [
  { id: 'all', label: 'All projects', test: () => true },
  { id: 'ai', label: 'AI', test: (p) => p.cats.includes('AI') },
  { id: 'ml', label: 'Research & ML', test: (p) => p.cats.includes('ML') },
  { id: 'full', label: 'Full-stack', test: (p) => p.cats.includes('Full-stack') },
  { id: 'front', label: 'Front-end', test: (p) => p.cats.includes('Front-end') },
  { id: 'live', label: 'Live demos', test: (p) => !!p.live },
];

const catGlyph = {
  all: '<svg viewBox="0 0 16 16"><rect x="1.5" y="1.5" width="5.5" height="5.5" rx="1.4"/><rect x="9" y="1.5" width="5.5" height="5.5" rx="1.4"/><rect x="1.5" y="9" width="5.5" height="5.5" rx="1.4"/><rect x="9" y="9" width="5.5" height="5.5" rx="1.4"/></svg>',
  ai: '<svg viewBox="0 0 16 16"><path d="M8 1.5l1.6 4.2 4.4 1.6-4.4 1.6L8 13.1l-1.6-4.2L2 7.3l4.4-1.6z"/></svg>',
  ml: '<svg viewBox="0 0 16 16"><path d="M2 13.5h12" stroke="currentColor" stroke-width="1.5" fill="none"/><rect x="2.5" y="8" width="2.6" height="4.5" rx=".6"/><rect x="6.7" y="5" width="2.6" height="7.5" rx=".6"/><rect x="10.9" y="2.5" width="2.6" height="10" rx=".6"/></svg>',
  full: '<svg viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="3.4" rx="1"/><rect x="2" y="6.3" width="12" height="3.4" rx="1"/><rect x="2" y="10.6" width="12" height="3.4" rx="1"/></svg>',
  front: '<svg viewBox="0 0 16 16"><rect x="1.5" y="2.5" width="13" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M1.5 5.8h13" stroke="currentColor" stroke-width="1.5"/></svg>',
  live: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="3.4"/><circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" stroke-width="1.3" opacity=".5"/></svg>',
};

function projectCard(p) {
  return `
    <button type="button" class="pcard" data-slug="${p.slug}">
      <span class="pcard-img"><img src="${p.image}" alt="" loading="lazy" decoding="async" /></span>
      <span class="pcard-body">
        <span class="pcard-name">${esc(p.name)}</span>
        <span class="pcard-blurb">${esc(p.blurb)}</span>
        <span class="pcard-meta">
          <span class="pcard-status ${p.live ? 'is-live' : p.source ? '' : 'is-research'}">${esc(projectStatus(p))}</span>
          <span class="pcard-stack">${esc(p.stack.slice(0, 3).join(' · '))}</span>
        </span>
      </span>
    </button>`;
}

function mountProjects(body, ctx, opts = {}) {
  let cat = opts.filter || 'all';
  let q = '';
  body.innerHTML = `
    <div class="fx">
      <aside class="fx-side" aria-label="Filters">
        <p class="fx-side-h">Filters</p>
        ${CATS.map((c) => `<button type="button" class="fx-cat" data-cat="${c.id}"><span class="fx-glyph">${catGlyph[c.id]}</span><span>${c.label}</span><span class="fx-count">${projects.filter(c.test).length}</span></button>`).join('')}
        <p class="fx-side-h fx-side-links">Elsewhere</p>
        ${ext(site.links.github, `<span class="fx-glyph">${catGlyph.front}</span><span>GitHub</span>${arrow}`, 'fx-cat fx-ext')}
      </aside>
      <section class="fx-main">
        <div class="fx-toolbar">
          <span class="fx-path"><span class="t-dim">~/</span>projects</span>
          <span class="fx-sum"></span>
          <label class="fx-search"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10.5 10.5l3.5 3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg><input type="search" placeholder="Search projects" aria-label="Search projects" /></label>
        </div>
        <div class="fx-grid"></div>
      </section>
    </div>`;

  const grid = $('.fx-grid', body);
  const sum = $('.fx-sum', body);
  function render() {
    const test = CATS.find((c) => c.id === cat).test;
    const needle = q.trim().toLowerCase();
    const list = projects.filter(test).filter((p) => !needle ||
      [p.name, p.blurb, p.description, ...p.stack].join(' ').toLowerCase().includes(needle));
    grid.innerHTML = list.length ? list.map(projectCard).join('') : '<p class="fx-empty">No projects match that search.</p>';
    sum.textContent = `${list.length} item${list.length === 1 ? '' : 's'}`;
    $$('.fx-cat[data-cat]', body).forEach((b) => b.classList.toggle('on', b.dataset.cat === cat));
  }
  body.addEventListener('click', (e) => {
    const c = e.target.closest('.fx-cat[data-cat]');
    if (c) { cat = c.dataset.cat; render(); return; }
    const card = e.target.closest('.pcard');
    if (card) ctx.open('browser', { project: card.dataset.slug });
  });
  $('.fx-search input', body).addEventListener('input', (e) => { q = e.target.value; render(); });
  render();
  return { navigate(o) { if (o?.filter) { cat = o.filter; render(); } } };
}

/* ---------------- Browser (project pages) ---------------- */

function mountBrowser(body, ctx, opts = {}) {
  const hist = [];
  let idx = -1;
  body.innerHTML = `
    <div class="br">
      <div class="br-bar">
        <button type="button" class="br-btn" data-nav="back" aria-label="Back"><svg viewBox="0 0 16 16"><path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <button type="button" class="br-btn" data-nav="fwd" aria-label="Forward"><svg viewBox="0 0 16 16"><path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <div class="br-url"><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="7" width="9" height="7" rx="1.6"/><path d="M5.5 7V5.2a2.5 2.5 0 0 1 5 0V7" fill="none" stroke="currentColor" stroke-width="1.5"/></svg><span class="br-url-text"></span></div>
        <button type="button" class="br-btn" data-nav="home" aria-label="Start page"><svg viewBox="0 0 16 16"><path d="M2.5 7.5L8 3l5.5 4.5V13a1 1 0 0 1-1 1h-3v-3.5h-3V14h-3a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg></button>
      </div>
      <div class="br-view"></div>
    </div>`;
  const view = $('.br-view', body);
  const url = $('.br-url-text', body);
  const back = $('[data-nav="back"]', body);
  const fwd = $('[data-nav="fwd"]', body);

  function startPage() {
    url.textContent = `${site.host}://start`;
    ctx.setTitle('Start Page');
    view.innerHTML = `
      <div class="br-start">
        <h2>Favorites</h2>
        <div class="br-tiles">
          ${projects.map((p) => `
            <button type="button" class="br-tile" data-slug="${p.slug}">
              <span class="br-tile-img"><img src="${p.image}" alt="" loading="lazy" /></span>
              <span class="br-tile-name">${esc(p.name)}</span>
            </button>`).join('')}
        </div>
      </div>`;
  }

  function projectPage(p) {
    const i = projects.indexOf(p);
    const prev = projects[(i - 1 + projects.length) % projects.length];
    const next = projects[(i + 1) % projects.length];
    url.textContent = p.live || p.source ? shortUrl(p.live || p.source) : `${site.host}://projects/${p.slug}`;
    ctx.setTitle(p.name);
    view.innerHTML = `
      <article class="pp">
        <div class="pp-hero"><img src="${p.image}" alt="${p.live || p.source ? 'Screenshot' : 'Cover image'} of ${esc(p.name)}" /></div>
        <div class="pp-content">
          <p class="pp-kicker">${esc(p.cats.join(' · '))}</p>
          <h1 class="pp-title">${esc(p.name)}</h1>
          <p class="pp-blurb">${esc(p.blurb)}</p>
          <p class="pp-desc">${esc(p.description)}</p>
          <ul class="pp-stack">${p.stack.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
          <div class="pp-actions">
            ${p.live ? ext(p.live, `Visit live site ${arrow}`, 'btn btn-primary') : ''}
            ${p.source ? ext(p.source, `View source ${arrow}`, p.live ? 'btn' : 'btn btn-primary') : ''}
            ${p.live && ctx.mode === 'desktop' ? '<button type="button" class="btn btn-ghost" data-embed>Preview here</button>' : ''}
            ${!p.live && !p.source ? '<button type="button" class="btn btn-primary" data-ask>Ask me about it</button>' : ''}
          </div>
          ${p.live ? '' : `<p class="pp-note">${p.source ? 'The hosted demo is offline right now; the source code is on GitHub.' : esc(p.note || '')}</p>`}
          <nav class="pp-more">
            <button type="button" class="pp-nav" data-slug="${prev.slug}"><span>← Previous</span><b>${esc(prev.name)}</b></button>
            <button type="button" class="pp-nav pp-nav-next" data-slug="${next.slug}"><span>Next →</span><b>${esc(next.name)}</b></button>
          </nav>
        </div>
      </article>`;
    view.scrollTop = 0;
  }

  function show(slug) {
    const p = slug && projects.find((x) => x.slug === slug);
    if (p) projectPage(p); else startPage();
    back.disabled = idx <= 0;
    fwd.disabled = idx >= hist.length - 1;
  }

  function go(slug) {
    if (hist[idx] === (slug || null)) { show(slug); return; }
    hist.splice(idx + 1);
    hist.push(slug || null);
    idx = hist.length - 1;
    show(slug);
  }

  body.addEventListener('click', (e) => {
    const nav = e.target.closest('[data-nav]');
    if (nav) {
      if (nav.dataset.nav === 'back' && idx > 0) { idx--; show(hist[idx]); }
      if (nav.dataset.nav === 'fwd' && idx < hist.length - 1) { idx++; show(hist[idx]); }
      if (nav.dataset.nav === 'home') go(null);
      return;
    }
    const s = e.target.closest('[data-slug]');
    if (s) { go(s.dataset.slug); return; }
    if (e.target.closest('[data-ask]')) { ctx.open('mail'); return; }
    if (e.target.closest('[data-embed]')) {
      const p = projects.find((x) => x.slug === hist[idx]);
      if (!p) return;
      url.textContent = shortUrl(p.live);
      view.innerHTML = `<iframe class="br-frame" src="${esc(p.live)}" title="${esc(p.name)} live preview" loading="lazy" referrerpolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>`;
    }
  });

  go(opts.project);
  return { navigate(o) { go(o?.project); } };
}

/* ---------------- About ---------------- */

function mountAbout(body, ctx) {
  const actions = [
    { label: 'message', icon: 'mail', act: 'mail' },
    { label: 'terminal', icon: 'terminal', act: 'terminal' },
    { label: 'github', icon: 'github', href: site.links.github },
    site.links.linkedin && { label: 'linkedin', icon: 'linkedin', href: site.links.linkedin },
    site.links.resume && { label: 'résumé', icon: 'resume', href: site.links.resume },
  ].filter(Boolean);

  body.innerHTML = `
    <div class="ab">
      <header class="ab-head">
        <div class="ab-avatar" aria-hidden="true">${avatar(site.avatar)}</div>
        <h1 class="ab-name">${esc(site.name)}</h1>
        <p class="ab-role">${esc(site.role)}</p>
        <p class="ab-sub">${esc(site.studyShort)} · ${esc(site.location)}</p>
        <div class="ab-actions">
          ${actions.map((a) => a.href
            ? `<a class="ab-act" href="${esc(a.href)}" target="_blank" rel="noopener"><span class="ab-act-ic">${appIcon(a.icon)}</span>${a.label}</a>`
            : `<button type="button" class="ab-act" data-open="${a.act}"><span class="ab-act-ic">${appIcon(a.icon)}</span>${a.label}</button>`).join('')}
        </div>
      </header>
      <section class="ab-card">
        <h2>About</h2>
        ${site.bio.map((p) => `<p>${esc(p)}</p>`).join('')}
      </section>
      <section class="ab-card">
        <h2>What I do</h2>
        <ul class="ab-roles">${site.roles.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
      </section>
      <section class="ab-card ab-rows">
        <div><span>Currently</span><b>${esc(education[0].title)}</b><em>${esc(education[0].org)}</em></div>
        <div><span>Most recently</span><b>${esc(experience[0].title)}</b><em>${esc(experience[0].org)}</em></div>
        <div><span>Building with</span><b>${esc(skill('daily').slice(0, 5).join(', '))}</b></div>
        <div><span>Projects</span><button type="button" class="ab-link" data-open="projects">${projects.length} projects →</button></div>
      </section>
    </div>`;
  body.addEventListener('click', (e) => {
    const o = e.target.closest('[data-open]');
    if (o) ctx.open(o.dataset.open);
  });
}

/* ---------------- Experience ---------------- */

function timeline(list) {
  return `<ol class="tl">${list.map((e) => `
    <li class="tl-item">
      <span class="tl-dot" aria-hidden="true"></span>
      <div class="tl-date">${esc(e.date)}${e.location ? `<span class="tl-loc"> · ${esc(e.location)}</span>` : ''}</div>
      <h3 class="tl-title">${esc(e.title)}</h3>
      <div class="tl-org">${esc(e.org)}</div>
      <ul class="tl-points">${e.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
      ${e.stack ? `<ul class="tl-stack">${e.stack.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
    </li>`).join('')}</ol>`;
}

function mountExperience(body, ctx) {
  body.innerHTML = `
    <div class="xp">
      <div class="xp-tabs" role="tablist">
        <button type="button" role="tab" class="on" data-tab="work" aria-selected="true">Work</button>
        <button type="button" role="tab" data-tab="edu" aria-selected="false">Education</button>
      </div>
      <div class="xp-pane" data-pane="work">${timeline(experience)}</div>
      <div class="xp-pane" data-pane="edu" hidden>
        ${timeline(education)}
        <section class="xp-card">
          <h2>Hackathons</h2>
          <ul class="xp-chips">${hackathons.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>
        </section>
        <button type="button" class="ab-link xp-more" data-open="skills">Coursework &amp; certifications →</button>
      </div>
    </div>`;
  body.addEventListener('click', (e) => {
    const o = e.target.closest('[data-open]');
    if (o) { ctx.open(o.dataset.open); return; }
    const t = e.target.closest('[data-tab]');
    if (!t) return;
    $$('[data-tab]', body).forEach((b) => { const on = b === t; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    $$('[data-pane]', body).forEach((p) => { p.hidden = p.dataset.pane !== t.dataset.tab; });
  });
}

/* ---------------- Skills ---------------- */

function mountSkills(body) {
  const group = (title, items, note = '') => `
    <section class="sk-group">
      <h2>${esc(title)}${note ? ` <span class="sk-note">${esc(note)}</span>` : ''}</h2>
      <ul>${items.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
    </section>`;
  body.innerHTML = `
    <div class="sk">
      <div class="xp-tabs sk-tabs" role="tablist">
        <button type="button" role="tab" class="on" data-tab="skills" aria-selected="true">Skills</button>
        <button type="button" role="tab" data-tab="courses" aria-selected="false">Coursework</button>
        <button type="button" role="tab" data-tab="certs" aria-selected="false">Certifications</button>
      </div>
      <div class="sk-pane" data-pane="skills">${skills.map((g) => group(g.group, g.items, g.note)).join('')}</div>
      <div class="sk-pane" data-pane="courses" hidden>
        ${coursework.map((g) => group(g.group, g.items)).join('')}
        <p class="sk-fine">${esc(education[0].org)} · ${esc(education[0].title)}</p>
      </div>
      <div class="sk-pane" data-pane="certs" hidden>
        <ul class="sk-certs">${certifications.map((c) => `<li><span class="sk-cert-code">${esc(c.code)}</span><span>${esc(c.name)}</span></li>`).join('')}</ul>
      </div>
    </div>`;
  body.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab]');
    if (!t) return;
    $$('[data-tab]', body).forEach((b) => { const on = b === t; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    $$('[data-pane]', body).forEach((p) => { p.hidden = p.dataset.pane !== t.dataset.tab; });
  });
}

/* ---------------- Mail ---------------- */

function mountMail(body, ctx) {
  body.innerHTML = `
    <form class="ml" novalidate>
      <div class="ml-row"><span>To:</span><span class="ml-to">${esc(site.name)}</span></div>
      <label class="ml-row"><span>Name:</span><input name="name" autocomplete="name" required placeholder="Your name" /></label>
      <label class="ml-row"><span>Email:</span><input name="email" type="email" autocomplete="email" required placeholder="you@example.com" /></label>
      <textarea name="message" required placeholder="Hi Nicole, …" aria-label="Message"></textarea>
      <label class="ml-hp" aria-hidden="true">Leave this empty<input name="website" tabindex="-1" autocomplete="off" /></label>
      <div class="ml-foot">
        <p class="ml-status" role="status"></p>
        <button type="submit" class="btn btn-primary">Send <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8l11.5-5.5L9 14l-1.6-4.4z" fill="currentColor"/></svg></button>
      </div>
    </form>`;
  const form = $('form', body);
  const status = $('.ml-status', body);
  const btn = $('button[type=submit]', body);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const bad = !data.name.trim() ? 'Please add your name.'
      : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim()) ? 'Please add a valid email address.'
      : data.message.trim().length < 2 ? 'Please write a message.' : '';
    if (bad) { status.textContent = bad; status.className = 'ml-status is-err'; return; }
    const sentView = `<div class="ml-sent"><div class="ml-sent-ic">${appIcon('mail')}</div><h2>Message sent</h2><p>Thanks, ${esc(data.name.trim())} — I'll get back to you soon.</p></div>`;
    if (data.website) { form.innerHTML = sentView; return; } // hidden spam trap was filled in: a bot, so don't send
    btn.disabled = true;
    status.textContent = 'Sending…';
    status.className = 'ml-status';
    try {
      await sendMail({ name: data.name.trim(), email: data.email.trim(), message: data.message.trim() });
      form.innerHTML = sentView;
    } catch (err) {
      btn.disabled = false;
      const name = data.name.trim();
      const draft = mailtoHref(`Hello from ${name}`, `${data.message.trim()}\n\n— ${name} (${data.email.trim()})`);
      status.innerHTML = `Couldn't send: ${esc(err.message)}. <a href="${esc(draft)}">Open it in your email app</a>${site.links.linkedin
        ? ` or reach me on <a href="${esc(site.links.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>` : ''}.`;
      status.className = 'ml-status is-err';
    }
  });
  if (ctx.mode === 'desktop') setTimeout(() => $('input[name=name]', body)?.focus(), 250);
}

/* ---------------- About this OS ---------------- */

function mountSysinfo(body, ctx) {
  const other = ctx.mode === 'desktop' ? 'mobile' : 'desktop';
  body.innerHTML = `
    <div class="si">
      <div class="si-logo">${appIcon('sysinfo')}</div>
      <h1>${esc(site.osName)}</h1>
      <p class="si-ver">Version ${esc(site.version)}</p>
      <dl>
        <div><dt>Owner</dt><dd>${esc(site.name)}</dd></div>
        <div><dt>Built with</dt><dd>HTML, CSS &amp; vanilla JavaScript</dd></div>
        <div><dt>Frameworks</dt><dd>None — on purpose</dd></div>
        <div><dt>Editions</dt><dd>Desktop &amp; phone</dd></div>
      </dl>
      <a class="btn" href="?view=${other}">Try the ${other === 'mobile' ? 'phone' : 'desktop'} edition</a>
      <p class="si-fine">Designed and built by ${esc(site.name)}.</p>
    </div>`;
}

/* ---------------- registry ---------------- */

export const APPS = {
  terminal: {
    title: 'Terminal', icon: 'terminal', size: [760, 540], min: [380, 240], multi: true,
    winTitle: () => `${site.user} — -zsh — 80×24`,
    mount(body, ctx, opts) { const t = new Terminal(body, ctx, opts); return { focus: () => t.focus(), destroy: () => t.destroy(), run: (c) => t.runTyped(c) }; },
  },
  projects: { title: 'Projects', icon: 'projects', size: [900, 580], min: [420, 320], mount: mountProjects },
  browser: { title: 'Browser', icon: 'browser', size: [1000, 680], min: [420, 320], mount: mountBrowser },
  about: { title: 'About Me', icon: 'about', size: [480, 640], min: [340, 320], mount: mountAbout },
  experience: { title: 'Experience', icon: 'experience', size: [660, 660], min: [360, 320], mount: mountExperience },
  skills: { title: 'Skills', icon: 'skills', size: [600, 600], min: [340, 300], mount: mountSkills },
  mail: { title: 'Mail', icon: 'mail', size: [560, 500], min: [360, 340], mount: mountMail },
  sysinfo: { title: `About ${site.osName}`, icon: 'sysinfo', size: [360, 440], min: [320, 380], mount: mountSysinfo, fixed: true },
  github: { title: 'GitHub', icon: 'github', href: site.links.github },
  linkedin: { title: 'LinkedIn', icon: 'linkedin', href: site.links.linkedin },
  resume: { title: 'Résumé', icon: 'resume', href: site.links.resume },
};

/* Apps that are actually available (links with no URL are hidden). */
export const appIds = Object.keys(APPS).filter((k) => !('href' in APPS[k]) || APPS[k].href);
