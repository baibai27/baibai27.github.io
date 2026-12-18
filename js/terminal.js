/* ==========================================================================
   Terminal — the heart of BaiOS.
   A small zsh-flavoured shell over a virtual file system built from
   content.js. Mounted inside a desktop window or a phone screen.
   ========================================================================== */

import { site, projects, experience, education, skills, skill, certifications, coursework, hackathons, projectStatus, mailtoHref } from './content.js';
import { esc, store, session, sleep, reducedMotion, prevVisit, fmtLastLogin, fmtUptime, openExternal } from './util.js';
import { sendMail } from './mail.js';

const THEMES = {
  lavender: 'default — soft violet on midnight',
  matrix: 'green phosphor',
  amber: 'vintage amber CRT',
  paper: 'light mode',
};

const HOME = ['home', site.user];
const CANCEL = Symbol('cancel');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HISTORY = store.get('baios.history', []);

/* ---------- formatting helpers (return HTML strings) ---------- */

const cmd = (c, label = c) => `<button type="button" class="t-cmd" data-cmd="${esc(c)}">${esc(label)}</button>`;
const link = (href, label = href) => `<a class="t-link" href="${esc(href)}"${href.startsWith('mailto:') ? '' : ' target="_blank" rel="noopener"'}>${esc(label)}</a>`;
const dim = (s) => `<span class="t-dim">${s}</span>`;
const acc = (s) => `<span class="t-acc">${s}</span>`;
const ok = (s) => `<span class="t-ok">${s}</span>`;
const err = (s) => `<span class="t-err">${s}</span>`;
const b = (s) => `<span class="t-b">${s}</span>`;
const heading = (s) => `<div class="t-h">${esc(s)}</div>`;
const shortUrl = (u) => u.replace(/^https?:\/\//, '').replace(/\/$/, '');

function aboutBlock() {
  return [
    `<div class="t-title">${b(esc(site.name))} ${dim('—')} ${acc(esc(site.role))}</div>`,
    `<div class="t-dim">${esc(site.studyShort)} · ${esc(site.location)}</div>`,
    '<div class="t-gap"></div>',
    ...site.bio.map((p) => `<p class="t-p">${esc(p)}</p>`),
    `<div class="t-next">${dim('next:')} ${cmd('projects')} ${cmd('experience')} ${cmd('skills')} ${cmd('contact')}</div>`,
  ].join('');
}

const tags = (list) => `<div class="t-tags">${list.map((s) => `<span class="t-tag">${esc(s)}</span>`).join('')}</div>`;

function skillsBlock() {
  return skills.map((g) => `
    <div class="t-skill">
      <div class="t-skill-h">${acc(esc(g.group))}${g.note ? ` ${dim(`(${esc(g.note)})`)}` : ''}</div>
      ${tags(g.items)}
    </div>`).join('') +
    `<div class="t-next">${dim('see also:')} ${cmd('courses')} ${cmd('certs')}</div>`;
}

function coursesBlock() {
  return coursework.map((g) => `
    <div class="t-skill">
      <div class="t-skill-h">${acc(esc(g.group))}</div>
      ${tags(g.items)}
    </div>`).join('') + `<div class="t-dim">${esc(education[0].org)} · ${esc(education[0].title)}</div>`;
}

function certsBlock() {
  return heading('Certifications') +
    certifications.map((c) => `<div class="t-kv t-kv-wide"><span class="t-acc">${esc(c.code)}</span><span>${esc(c.name)}</span></div>`).join('');
}

function entryBlock(e) {
  return `
    <div class="t-entry">
      <div class="t-entry-h">${b(acc(esc(e.title)))} ${dim('@')} ${esc(e.org)}</div>
      <div class="t-dim">${esc(e.date)}${e.location ? ` · ${esc(e.location)}` : ''}</div>
      <ul class="t-ul">${e.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
      ${e.stack ? tags(e.stack) : ''}
    </div>`;
}

function experienceBlock() {
  return heading('Work') + experience.map(entryBlock).join('') +
    `<div class="t-next">${dim('see also:')} ${cmd('education')} ${cmd('open experience', 'open timeline window')}</div>`;
}

function educationBlock() {
  return heading('Education') + education.map(entryBlock).join('') +
    heading('Hackathons') + `<ul class="t-ul">${hackathons.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>` +
    `<div class="t-next">${dim('see also:')} ${cmd('courses')} ${cmd('certs')}</div>`;
}

function projectList() {
  const rows = projects.map((p) => `
    <div class="t-proj">
      ${cmd(`projects ${p.slug}`, p.slug)}
      <span class="t-proj-blurb">${esc(p.blurb)}</span>
      <span class="t-proj-status ${p.live ? 'is-live' : ''}">${p.live ? '● live' : p.source ? '○ source' : `◆ ${esc(projectStatus(p).toLowerCase())}`}</span>
    </div>`).join('');
  return `<div class="t-dim">${projects.length} projects · click a name, or run ${cmd('projects 3d-model', 'projects <name>')}</div>
    <div class="t-projs">${rows}</div>
    <div class="t-next">${dim('prefer a GUI?')} ${cmd('open projects')}</div>`;
}

function projectDetail(p) {
  return `
    <div class="t-entry">
      <div class="t-entry-h">${b(acc(esc(p.name)))} ${dim('—')} ${esc(p.blurb)}</div>
      <p class="t-p">${esc(p.description)}</p>
      <div class="t-tags">${p.stack.map((s) => `<span class="t-tag">${esc(s)}</span>`).join('')}</div>
      ${p.live || p.source ? `
      <div class="t-kv"><span class="t-dim">demo</span>${p.live ? link(p.live, shortUrl(p.live)) : dim('offline — source code available')}</div>
      <div class="t-kv"><span class="t-dim">code</span>${p.source ? link(p.source, shortUrl(p.source)) : dim('private repository')}</div>` : `
      <div class="t-kv"><span class="t-dim">status</span>${esc(projectStatus(p))} ${dim(`— ${esc(p.note || '')}`)}</div>
      <div class="t-kv"><span class="t-dim">ask</span>${cmd('mail', 'mail')} ${dim('me about it')}</div>`}
      <div class="t-next">${cmd(`open ${p.slug}`, 'open in Browser')} ${cmd('projects', 'all projects')}</div>
    </div>`;
}

function contactBlock() {
  const rows = [
    `<div class="t-kv"><span class="t-dim">message</span>${cmd('mail', 'mail')} ${dim('— write to me right here in the terminal')}</div>`,
    `<div class="t-kv"><span class="t-dim">github</span>${link(site.links.github, shortUrl(site.links.github))}</div>`,
  ];
  if (site.links.linkedin) rows.push(`<div class="t-kv"><span class="t-dim">linkedin</span>${link(site.links.linkedin, shortUrl(site.links.linkedin))}</div>`);
  if (site.links.resume) rows.push(`<div class="t-kv"><span class="t-dim">résumé</span>${link(site.links.resume, 'download')}</div>`);
  return rows.join('') + `<div class="t-next">${dim('or open the')} ${cmd('open mail', 'Mail app')}</div>`;
}

/* "NB" as pixel art — drawn as SVG so it looks the same in every font, and follows the theme colours. */
const NB_BITMAP = [
  '#.....#..#####.',
  '##....#..#....#',
  '#.#...#..#....#',
  '#..#..#..#####.',
  '#...#.#..#....#',
  '#....##..#....#',
  '#.....#..#####.',
];
let logoId = 0;
function logoSvg() {
  const id = `nfg${++logoId}`;
  const cell = 10; const px = 8.6; const off = 3;
  let back = ''; let front = '';
  NB_BITMAP.forEach((row, y) => [...row].forEach((c, x) => {
    if (c !== '#') return;
    back += `<rect x="${x * cell + off}" y="${y * cell + off}" width="${px}" height="${px}" rx="1.6"/>`;
    front += `<rect x="${x * cell}" y="${y * cell}" width="${px}" height="${px}" rx="1.6"/>`;
  }));
  const w = NB_BITMAP[0].length * cell + off; const h = NB_BITMAP.length * cell + off;
  return `<svg class="nf-logo" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">
    <defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${w}" y2="${h}"><stop offset="0" style="stop-color:var(--t-acc)"/><stop offset="1" style="stop-color:var(--t-user)"/></linearGradient></defs>
    <g style="fill:var(--t-dim);opacity:.45">${back}</g><g fill="url(#${id})">${front}</g></svg>`;
}

function neofetchBlock(mode) {
  const kv = (k, v) => `<div><span class="t-acc t-b">${k}</span>${dim(':')} ${v}</div>`;
  const allSkills = skills.flatMap((g) => g.items);
  const info = [
    `<div>${ok(b(esc(site.user)))}@${ok(b(esc(site.host)))}</div>`,
    `<div class="t-dim">${'-'.repeat(site.user.length + site.host.length + 1)}</div>`,
    kv('OS', `${esc(site.osName)} ${esc(site.version)} (${mode === 'mobile' ? 'phone' : 'desktop'} edition)`),
    kv('Owner', esc(site.name)),
    kv('Role', esc(site.role)),
    kv('Study', esc(site.studyShort)),
    kv('Shell', 'zsh-ish 1.0'),
    kv('Uptime', fmtUptime(performance.now())),
    kv('Languages', esc(skill('daily').slice(0, 5).join(', '))),
    kv('Frameworks', esc(['React', 'Node.js', ...skill('web').slice(0, 2)].join(', '))),
    kv('Data/ML', esc(skill('data').slice(0, 5).join(', '))),
    kv('Packages', `${allSkills.length} skills, ${projects.length} projects`),
    `<div class="nf-colors">${['#ff7a90', '#ffd479', '#8ef0c6', '#7cc4ff', '#e4a5ff', '#c4bdd8'].map((c) => `<i style="background:${c}"></i>`).join('')}</div>`,
  ].join('');
  return `<div class="nf">${logoSvg()}<div class="nf-info">${info}</div></div>`;
}

/* ---------- virtual file system ---------- */

const dir = (children) => ({ type: 'dir', children });
const file = (render, open) => ({ type: 'file', render, open });

function buildFS() {
  const proj = {};
  projects.forEach((p) => { proj[`${p.slug}.md`] = file(() => projectDetail(p), ['browser', { project: p.slug }]); });
  const exp = {};
  experience.forEach((e) => { exp[`${e.slug}.md`] = file(() => entryBlock(e), ['experience']); });
  const edu = {};
  education.forEach((e) => { edu[`${e.slug}.md`] = file(() => entryBlock(e), ['experience']); });
  edu['hackathons.md'] = file(() => heading('Hackathons') + `<ul class="t-ul">${hackathons.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>`, ['experience']);

  const home = dir({
    'about.md': file(aboutBlock, ['about']),
    'skills.txt': file(skillsBlock, ['skills']),
    'courses.txt': file(coursesBlock, ['skills']),
    'certifications.txt': file(certsBlock, ['skills']),
    'contact.txt': file(contactBlock, ['mail']),
    experience: dir(exp),
    education: dir(edu),
    projects: dir(proj),
    '.plan': file(() => `<p class="t-p">${dim('# .plan')}<br>Keep shipping. Learn something new every week. Build things people actually use.</p>`),
  });
  return dir({
    home: dir({ [site.user]: home }),
    etc: dir({ motd: file(() => `Welcome to ${esc(site.osName)}. Be curious, be kind.`) }),
  });
}

/* ---------- commands ---------- */

const ALIASES = {
  exp: 'experience', work: 'experience', edu: 'education', stack: 'skills', portfolio: 'projects',
  coursework: 'courses', classes: 'courses', certifications: 'certs', research: 'projects',
  ll: 'ls', dir: 'ls', cls: 'clear', man: 'help', '?': 'help', email: 'mail', message: 'mail',
  quit: 'exit', logout: 'exit', fastfetch: 'neofetch', hi: 'hello', hey: 'hello', cv: 'resume',
  vi: 'vim', nano: 'vim', emacs: 'vim', hire: 'hire',
};

const COMMANDS = {
  help: {
    group: 'Portfolio', desc: 'show this list',
    run(t) {
      const groups = {};
      Object.entries(COMMANDS).forEach(([name, c]) => {
        if (!c.group || (c.when && !c.when())) return;
        (groups[c.group] ||= []).push([name, c]);
      });
      const out = Object.entries(groups).map(([g, list]) => heading(g) +
        `<div class="t-help">${list.map(([n, c]) => `${cmd(c.usage ? `${n}` : n, c.usage || n)}<span>${esc(c.desc)}</span>`).join('')}</div>`).join('');
      t.print(out + `<div class="t-next">${dim(t.ctx.mode === 'mobile'
        ? 'Tip: tap any highlighted word to run it.'
        : 'Tip: Tab completes, ↑ ↓ browse history, Ctrl+L clears. Click any highlighted word to run it.')}</div>`);
    },
  },
  about: { group: 'Portfolio', desc: 'who I am, in a few lines', run: (t) => t.print(aboutBlock()) },
  projects: {
    group: 'Portfolio', usage: 'projects [name]', desc: "things I've built",
    run(t, args) {
      if (!args[0]) return t.print(projectList());
      const p = findProject(args[0]);
      if (!p) return t.print(`${err('projects:')} no project named "${esc(args[0])}". Try ${cmd('projects')}.`);
      t.print(projectDetail(p));
    },
  },
  experience: { group: 'Portfolio', desc: 'where I\'ve worked', run: (t) => t.print(experienceBlock()) },
  education: { group: 'Portfolio', desc: 'degrees & programs', run: (t) => t.print(educationBlock()) },
  skills: { group: 'Portfolio', desc: 'languages, frameworks & tools', run: (t) => t.print(skillsBlock()) },
  courses: { group: 'Portfolio', desc: 'relevant coursework', run: (t) => t.print(coursesBlock()) },
  certs: { group: 'Portfolio', desc: 'certifications', run: (t) => t.print(certsBlock()) },
  contact: { group: 'Portfolio', desc: 'ways to reach me', run: (t) => t.print(contactBlock()) },
  mail: { group: 'Portfolio', desc: 'send me a message from right here', run: (t) => mailFlow(t) },
  resume: {
    group: 'Portfolio', desc: 'download my résumé', when: () => !!site.links.resume,
    run(t) { openExternal(site.links.resume); t.print(ok('Opening résumé…')); },
  },
  github: {
    group: 'Portfolio', desc: 'my GitHub profile',
    run(t) { openExternal(site.links.github); t.print(`Opening ${link(site.links.github, shortUrl(site.links.github))}…`); },
  },
  linkedin: {
    group: 'Portfolio', desc: 'my LinkedIn profile', when: () => !!site.links.linkedin,
    run(t) { openExternal(site.links.linkedin); t.print(`Opening ${link(site.links.linkedin, shortUrl(site.links.linkedin))}…`); },
  },

  ls: {
    group: 'System', usage: 'ls [dir]', desc: 'list files',
    run(t, args) {
      const all = args.some((a) => /^-\w*a/.test(a)) || t.lastAlias === 'll';
      const target = args.find((a) => !a.startsWith('-')) || '.';
      const node = t.nodeAt(t.resolve(target));
      if (!node) return t.print(`ls: ${esc(target)}: No such file or directory`);
      if (node.type === 'file') return t.print(esc(target));
      const base = target === '.' ? '' : `${target.replace(/\/$/, '')}/`;
      const names = Object.keys(node.children).filter((n) => all || !n.startsWith('.')).sort();
      const items = names.map((n) => {
        const child = node.children[n];
        return child.type === 'dir'
          ? `<button type="button" class="t-cmd t-dir" data-cmd="cd ${esc(base + n)} && ls">${esc(n)}/</button>`
          : `<button type="button" class="t-cmd t-file" data-cmd="cat ${esc(base + n)}">${esc(n)}</button>`;
      });
      t.print(`<div class="t-ls">${all ? `<span class="t-dir">./</span><span class="t-dir">../</span>` : ''}${items.join('')}</div>`);
    },
  },
  cd: {
    group: 'System', usage: 'cd [dir]', desc: 'change directory',
    run(t, args) {
      const target = args[0] || '~';
      const parts = t.resolve(target);
      const node = t.nodeAt(parts);
      if (!node) return t.print(`cd: no such file or directory: ${esc(target)}`);
      if (node.type !== 'dir') return t.print(`cd: not a directory: ${esc(target)}`);
      t.cwd = parts;
      t.renderPrompt();
    },
  },
  cat: {
    group: 'System', usage: 'cat <file>', desc: 'print a file (try cat about.md)',
    run(t, args) {
      if (!args[0]) return t.print(`usage: cat &lt;file&gt; — try ${cmd('cat about.md')}`);
      for (const a of args) {
        const node = t.nodeAt(t.resolve(a));
        if (!node) t.print(`cat: ${esc(a)}: No such file or directory`);
        else if (node.type === 'dir') t.print(`cat: ${esc(a)}: Is a directory`);
        else t.print(node.render());
      }
    },
  },
  tree: {
    group: 'System', desc: 'show the whole home folder',
    run(t) {
      const lines = [acc('~')];
      const walk = (node, prefix, base) => {
        const names = Object.keys(node.children).filter((n) => !n.startsWith('.')).sort();
        names.forEach((n, i) => {
          const last = i === names.length - 1;
          const child = node.children[n];
          const label = child.type === 'dir'
            ? `<span class="t-dir">${esc(n)}/</span>`
            : `<button type="button" class="t-cmd t-file" data-cmd="cat ${esc(base + n)}">${esc(n)}</button>`;
          lines.push(`${dim(prefix + (last ? '└── ' : '├── '))}${label}`);
          if (child.type === 'dir') walk(child, prefix + (last ? '    ' : '│   '), `${base + n}/`);
        });
      };
      walk(t.nodeAt(HOME), '', '~/');
      t.print(`<pre class="t-pre">${lines.join('\n')}</pre>`);
    },
  },
  pwd: { group: 'System', desc: 'print working directory', run: (t) => t.print(esc(`/${t.cwd.join('/')}`)) },
  open: {
    group: 'System', usage: 'open <thing>', desc: 'open an app, project, file or URL',
    run(t, args) {
      const target = args[0];
      if (!target) return t.print(`usage: open &lt;app|project|file|url&gt;<br>${dim('apps:')} ${t.ctx.apps.map((a) => cmd(`open ${a}`, a)).join(' ')}`);
      if (/^https?:\/\//i.test(target)) { openExternal(target); return t.print(`Opening ${link(target, shortUrl(target))}…`); }
      const lower = target.toLowerCase().replace(/\.app$/, '');
      if (t.ctx.apps.includes(lower)) { t.ctx.open(lower); return t.print(dim(`Opening ${esc(lower)}…`)); }
      const p = findProject(lower);
      if (p) { t.ctx.open('browser', { project: p.slug }); return t.print(dim(`Opening ${esc(p.name)} in Browser…`)); }
      const node = t.nodeAt(t.resolve(target));
      if (node && node.type === 'file' && node.open) { t.ctx.open(...node.open); return t.print(dim(`Opening ${esc(target)}…`)); }
      if (node && node.type === 'dir') {
        const last = t.resolve(target).at(-1);
        if (last === 'projects') { t.ctx.open('projects'); return t.print(dim('Opening Projects…')); }
        if (last === 'experience' || last === 'education') { t.ctx.open('experience'); return t.print(dim('Opening Experience…')); }
      }
      t.print(`open: can't open "${esc(target)}". Try ${cmd('open')} to see what's available.`);
    },
  },
  neofetch: { group: 'System', desc: 'system info, the classic way', run: (t) => t.print(neofetchBlock(t.ctx.mode)) },
  theme: {
    group: 'System', usage: 'theme [name]', desc: 'change terminal colors',
    run(t, args) {
      const name = (args[0] || '').toLowerCase();
      if (!name) {
        return t.print(Object.entries(THEMES).map(([n, d]) =>
          `<div class="t-kv">${cmd(`theme ${n}`, n)}${dim(d)}${n === t.theme ? ` ${ok('✓ current')}` : ''}</div>`).join(''));
      }
      if (!THEMES[name]) return t.print(`theme: unknown theme "${esc(name)}". Options: ${Object.keys(THEMES).map((n) => cmd(`theme ${n}`, n)).join(' ')}`);
      t.setTheme(name);
      t.print(ok(`✓ Theme set to ${esc(name)}.`));
    },
  },
  history: {
    group: 'System', desc: 'commands you\'ve run',
    run(t) {
      if (!HISTORY.length) return t.print(dim('No history yet.'));
      t.print(`<pre class="t-pre">${HISTORY.map((h, i) => `${dim(String(i + 1).padStart(4, ' '))}  ${cmd(h)}`).join('\n')}</pre>`);
    },
  },
  date: { group: 'System', desc: 'current date & time', run: (t) => t.print(esc(new Date().toString())) },
  echo: { group: 'System', usage: 'echo <text>', desc: 'print text', run: (t, args) => t.print(esc(args.join(' '))) },
  whoami: { group: 'System', desc: 'who am I?', run: (t) => t.print(`${esc(site.user)} ${dim('—')} ${esc(site.name)}, ${esc(site.role.toLowerCase())}. ${dim('More:')} ${cmd('about')}`) },
  clear: { group: 'System', desc: 'clear the screen', run: (t) => t.clear() },
  exit: { group: 'System', desc: 'close the terminal', run: (t) => { t.print(dim('[Process completed]')); setTimeout(() => t.ctx.close(), 250); } },

  /* hidden fun */
  hello: { run: (t) => t.print(`Hi there! I'm ${esc(site.firstName)}. Thanks for stopping by — try ${cmd('about')} or ${cmd('projects')}.`) },
  banner: { run: (t) => t.welcome() },
  hire: { run: (t) => COMMANDS.sudo.run(t, ['hire', site.user]) },
  sudo: {
    async run(t, args) {
      const rest = args.join(' ').toLowerCase();
      if (/^hire\b/.test(rest)) {
        t.print(`${dim(`[sudo] password for guest:`)} ********`);
        await sleep(450);
        t.print(`${ok('✓ Access granted.')} Great choice. Let's talk!`);
        await sleep(300);
        return mailFlow(t);
      }
      if (!rest) return t.print('usage: sudo &lt;command&gt;');
      t.print(`guest is not in the sudoers file. This incident will be reported. ${dim(`(hint: ${cmd('sudo hire nicole')})`)}`);
    },
  },
  rm: { run: (t) => t.print(`rm: permission denied. ${dim('Nice try — this portfolio is read-only.')}`) },
  vim: { run: (t) => t.print(`Editing is disabled on ${esc(site.osName)}. ${dim("(Also, you'd never get out.)")}`) },
  ping: { run: (t, args) => t.print(`PONG from ${esc(args[0] || site.host)} — ${ok('0% packet loss')}, 100% curiosity.`) },
  coffee: { run: (t) => t.print(`<pre class="t-pre">${dim('   ( (\n    ) )\n  ........\n  |      |]\n  \\      /\n   `----\'')}</pre>Brewing… ${ok('done')}. Fuel for the next project.`) },
};

function findProject(q) {
  const s = q.toLowerCase().replace(/\.md$/, '').replace(/^.*\//, '');
  return projects.find((p) => p.slug === s) ||
    projects.find((p) => p.name.toLowerCase() === s) ||
    projects.find((p) => p.slug.startsWith(s));
}

function levenshtein(a, b2) {
  const m = a.length; const n = b2.length;
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b2[j - 1] ? 0 : 1));
    }
  }
  return d[m][n];
}

function tokenize(line) {
  const out = [];
  const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let m;
  while ((m = re.exec(line))) out.push(m[1] ?? m[2] ?? m[3]);
  return out;
}

async function askUntil(t, label, check) {
  for (;;) {
    const v = await t.ask(label);
    const res = check(v);
    if (res === true) return v.trim();
    t.print(err(esc(res)));
  }
}

async function mailFlow(t) {
  t.print(`${acc(b(`New message to ${esc(site.name)}`))} ${dim('— press Ctrl+C (or type :q) to cancel')}`);
  try {
    const name = await askUntil(t, 'name', (v) => v.trim().length > 0 || 'Please enter your name.');
    const email = await askUntil(t, 'email', (v) => EMAIL_RE.test(v.trim()) || "That doesn't look like an email address.");
    const message = await askUntil(t, 'message', (v) => v.trim().length > 1 || 'The message is empty.');
    const confirm = await t.ask('send? [Y/n]');
    if (/^n/i.test(confirm.trim())) { t.print(dim('Message discarded.')); return; }
    const spin = t.spinner('Sending');
    try {
      await sendMail({ name, email, message });
      spin.done(ok('✓ Sent!') + ` Thanks, ${esc(name)} — I'll get back to you soon.`);
    } catch (e) {
      const draft = mailtoHref(`Hello from ${name}`, `${message}\n\n— ${name} (${email})`);
      spin.done(`${err('✗ Could not send')} ${dim(`(${esc(e.message || 'network error')})`)}<br>` +
        `Your message is ready in ${link(draft, 'your email app')}${site.links.linkedin ? `, or reach me on ${link(site.links.linkedin, 'LinkedIn')}` : ''}.`);
    }
  } catch (e) {
    if (e === CANCEL) t.print(dim('Message cancelled.'));
    else throw e;
  }
}

/* ---------- the Terminal class ---------- */

export class Terminal {
  constructor(root, ctx, opts = {}) {
    this.ctx = ctx;
    this.fs = buildFS();
    this.cwd = HOME.slice();
    this.hIdx = HISTORY.length;
    this.draft = '';
    this.busy = false;
    this.pending = null;
    this.theme = store.get('baios.theme', 'lavender');

    const mobile = ctx.mode === 'mobile';
    root.innerHTML = `
      <div class="term" data-theme="${this.theme}">
        <div class="t-scroll">
          <div class="t-out" role="log" aria-live="polite"></div>
          <div class="t-line">
            <span class="t-prompt"></span><span class="t-mirror"></span>
            <input class="t-input" type="text" aria-label="Terminal input" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" />
          </div>
        </div>
        ${mobile ? `<div class="t-chips">${['help', 'about', 'projects', 'experience', 'skills', 'contact', 'mail', 'theme', 'clear']
          .map((c) => `<button type="button" class="t-chip" data-cmd="${c}">${c}</button>`).join('')}</div>` : ''}
      </div>`;

    this.root = root.querySelector('.term');
    this.scrollEl = root.querySelector('.t-scroll');
    this.out = root.querySelector('.t-out');
    this.lineEl = root.querySelector('.t-line');
    this.promptEl = root.querySelector('.t-prompt');
    this.mirror = root.querySelector('.t-mirror');
    this.input = root.querySelector('.t-input');

    this.renderPrompt();
    this.renderLine();
    this.bind();

    if (opts.intro) this.intro();
    else this.shortIntro();
  }

  /* ----- wiring ----- */
  bind() {
    const { input } = this;
    input.addEventListener('keydown', (e) => this.onKey(e));
    input.addEventListener('input', () => this.renderLine());
    input.addEventListener('focus', () => { this.root.classList.add('focused'); this.renderLine(); });
    input.addEventListener('blur', () => this.root.classList.remove('focused'));
    this.onSel = () => { if (document.activeElement === input) this.renderLine(); };
    document.addEventListener('selectionchange', this.onSel);

    this.root.addEventListener('click', (e) => {
      const c = e.target.closest('[data-cmd]');
      if (c) {
        e.preventDefault();
        if (this.typing) { this.skipTyping = true; return; }
        if (this.pending) { this.cancelPending(); setTimeout(() => this.runTyped(c.dataset.cmd), 40); return; }
        if (this.busy) return;
        this.runTyped(c.dataset.cmd);
        return;
      }
      if (e.target.closest('a, button')) return;
      if (window.getSelection().toString()) return;
      if (this.ctx.mode === 'mobile' && !e.target.closest('.t-line')) return; // don't pop the keyboard on every tap
      this.focus(true);
    });
  }

  destroy() {
    document.removeEventListener('selectionchange', this.onSel);
    if (this.pending) this.pending.reject(CANCEL);
  }

  /* On phones we only focus when the visitor asked to type, so the keyboard doesn't pop up uninvited. */
  focus(force = false) {
    if (this.ctx.mode === 'mobile' && !force) return;
    this.input.focus({ preventScroll: true });
  }

  onKey(e) {
    if (this.typing) { e.preventDefault(); this.skipTyping = true; return; }
    const { input } = this;
    if (e.key === 'Enter') { e.preventDefault(); this.submit(); return; }
    if (e.ctrlKey && (e.key === 'c' || e.key === 'C') && !window.getSelection().toString()) {
      e.preventDefault();
      this.echo(input.value + '^C', this.pending ? `<span class="p-ask">${esc(this.pending.label)}</span><span class="p-sym">:</span>` : undefined);
      input.value = '';
      this.renderLine();
      if (this.pending) this.cancelPending();
      return;
    }
    if (e.ctrlKey && (e.key === 'l' || e.key === 'L')) { e.preventDefault(); this.clear(); return; }
    if (this.pending) return; // no history / completion while answering a question
    if (e.key === 'ArrowUp') { e.preventDefault(); this.histNav(-1); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); this.histNav(1); return; }
    if (e.key === 'Tab') { e.preventDefault(); this.complete(); }
  }

  /* ----- rendering ----- */
  promptHtml() {
    const path = this.displayPath();
    return `<span class="p-user">${esc(site.user)}@${esc(site.host)}</span> <span class="p-path">${esc(path)}</span> <span class="p-sym">%</span>`;
  }

  renderPrompt() {
    this.lineEl.classList.toggle('is-asking', !!this.pending);
    this.promptEl.innerHTML = this.pending
      ? `<span class="p-ask">${esc(this.pending.label)}</span><span class="p-sym">:</span>`
      : this.promptHtml();
  }

  renderLine() {
    const v = this.input.value;
    const pos = this.input.selectionStart ?? v.length;
    const at = v.slice(pos, pos + 1);
    this.mirror.innerHTML = `${esc(v.slice(0, pos))}<span class="t-cursor">${at ? esc(at) : '&nbsp;'}</span>${esc(v.slice(pos + 1))}`;
  }

  print(html) {
    const div = document.createElement('div');
    div.className = 't-block';
    div.innerHTML = html;
    this.out.appendChild(div);
    this.scroll();
    return div;
  }

  echo(text, promptHtml) {
    this.print(`<div class="t-echo">${promptHtml ?? this.promptHtml()} <span class="t-typed">${esc(text)}</span></div>`);
  }

  spinner(label) {
    const frames = '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏';
    let i = 0;
    const node = this.print(`${dim(`<span class="t-spin">${frames[0]}</span> ${esc(label)}…`)}`);
    const s = node.querySelector('.t-spin');
    const timer = setInterval(() => { s.textContent = frames[++i % frames.length]; }, 80);
    return { done: (html) => { clearInterval(timer); node.innerHTML = html; this.scroll(); } };
  }

  scroll() {
    requestAnimationFrame(() => { this.scrollEl.scrollTop = this.scrollEl.scrollHeight; });
  }

  clear() { this.out.innerHTML = ''; }

  setTheme(name) {
    this.theme = name;
    this.root.dataset.theme = name;
    store.set('baios.theme', name);
  }

  /* ----- file system ----- */
  displayPath() {
    const c = this.cwd;
    if (c.length >= HOME.length && HOME.every((p, i) => c[i] === p)) {
      const rest = c.slice(HOME.length);
      return rest.length ? `~/${rest.join('/')}` : '~';
    }
    return `/${c.join('/')}`;
  }

  resolve(p) {
    let parts;
    let rest = p;
    if (p === '~' || p.startsWith('~/')) { parts = HOME.slice(); rest = p.slice(1); }
    else if (p.startsWith('/')) parts = [];
    else parts = this.cwd.slice();
    for (const seg of rest.split('/')) {
      if (!seg || seg === '.') continue;
      if (seg === '..') parts.pop();
      else parts.push(seg);
    }
    return parts;
  }

  nodeAt(parts) {
    let node = this.fs;
    for (const seg of parts) {
      if (node.type !== 'dir' || !node.children[seg]) return null;
      node = node.children[seg];
    }
    return node;
  }

  /* ----- input flow ----- */
  async submit() {
    const value = this.input.value;
    this.input.value = '';
    this.renderLine();

    if (this.pending) {
      const { resolve, label } = this.pending;
      this.pending = null;
      this.print(`<div class="t-echo"><span class="p-ask">${esc(label)}</span><span class="p-sym">:</span> <span class="t-typed">${esc(value)}</span></div>`);
      this.renderPrompt();
      if (value.trim() === ':q') { resolve(CANCEL_VALUE); return; }
      resolve(value);
      return;
    }
    if (this.busy) return;

    this.echo(value);
    if (value.trim()) {
      if (HISTORY.at(-1) !== value.trim()) HISTORY.push(value.trim());
      if (HISTORY.length > 60) HISTORY.splice(0, HISTORY.length - 60);
      store.set('baios.history', HISTORY);
    }
    this.hIdx = HISTORY.length;
    this.draft = '';
    await this.exec(value);
  }

  async exec(raw) {
    const line = raw.trim();
    if (!line) return;
    const hadFocus = document.activeElement === this.input;
    this.busy = true;
    this.lineEl.classList.add('is-busy');
    try {
      for (const part of line.split(/\s*(?:&&|;)\s*/)) {
        if (part) await this.execOne(part);
      }
    } catch (e) {
      if (e !== CANCEL) this.print(err(esc(e?.message || String(e))));
    } finally {
      this.busy = false;
      this.lineEl.classList.remove('is-busy');
      this.renderPrompt();
      this.scroll();
      if (hadFocus || (this.ctx.mode !== 'mobile' && this.ctx.isActive?.())) this.focus(true);
    }
  }

  async execOne(part) {
    const argv = tokenize(part);
    if (!argv.length) return;
    let name = argv[0].toLowerCase().replace(/^\.\//, '');
    this.lastAlias = name;
    name = ALIASES[name] || name;
    const c = COMMANDS[name];
    if (c && (!c.when || c.when())) { await c.run(this, argv.slice(1)); return; }

    // shortcuts: typing a folder name cds into it, typing a file name prints it
    const node = this.nodeAt(this.resolve(argv[0]));
    if (node && node.type === 'dir') { await COMMANDS.cd.run(this, [argv[0]]); return; }
    if (node && node.type === 'file') { this.print(node.render()); return; }

    const names = Object.keys(COMMANDS).concat(Object.keys(ALIASES));
    const prefixHit = name.length >= 3 && names.find((n) => n.startsWith(name.slice(0, 4)));
    const best = names.map((n) => [n, levenshtein(name, n)]).sort((a, b2) => a[1] - b2[1])[0];
    const guess = best && best[1] <= 2 ? best[0] : prefixHit;
    const hint = guess ? ` Did you mean ${cmd(ALIASES[guess] || guess)}?` : ` Type ${cmd('help')} for a list of commands.`;
    this.print(`zsh: command not found: ${esc(argv[0])}.${hint}`);
  }

  ask(label) {
    return new Promise((resolve, reject) => {
      this.pending = {
        label,
        resolve: (v) => (v === CANCEL_VALUE ? reject(CANCEL) : resolve(v)),
        reject,
      };
      this.renderPrompt();
      this.scroll();
      this.focus(true);
    });
  }

  cancelPending() {
    const p = this.pending;
    this.pending = null;
    this.renderPrompt();
    p.reject(CANCEL);
  }

  /* run something as if the visitor typed it */
  async runTyped(command) {
    if (this.busy) return;
    this.input.value = '';
    this.renderLine();
    this.echo(command);
    if (HISTORY.at(-1) !== command) HISTORY.push(command);
    store.set('baios.history', HISTORY);
    this.hIdx = HISTORY.length;
    await this.exec(command);
  }

  histNav(dir) {
    if (!HISTORY.length) return;
    if (this.hIdx === HISTORY.length) this.draft = this.input.value;
    this.hIdx = Math.max(0, Math.min(HISTORY.length, this.hIdx + dir));
    this.input.value = this.hIdx === HISTORY.length ? this.draft : HISTORY[this.hIdx];
    const end = this.input.value.length;
    this.input.setSelectionRange(end, end);
    this.renderLine();
  }

  complete() {
    const v = this.input.value;
    const words = v.split(/\s+/);
    const word = words[words.length - 1];
    let candidates = [];
    let prefix = word;
    let base = '';

    if (words.length <= 1) {
      candidates = Object.keys(COMMANDS).filter((n) => (COMMANDS[n].group) && (!COMMANDS[n].when || COMMANDS[n].when()));
    } else {
      const c = ALIASES[words[0]] || words[0];
      if (c === 'projects') candidates = projects.map((p) => p.slug);
      else if (c === 'theme') candidates = Object.keys(THEMES);
      else {
        const slash = word.lastIndexOf('/');
        base = slash >= 0 ? word.slice(0, slash + 1) : '';
        prefix = word.slice(slash + 1);
        const node = this.nodeAt(this.resolve(base || '.'));
        if (node && node.type === 'dir') {
          candidates = Object.entries(node.children)
            .filter(([n]) => !n.startsWith('.') || prefix.startsWith('.'))
            .map(([n, ch]) => (ch.type === 'dir' ? `${n}/` : n));
        }
        if (c === 'open' && !base) candidates = candidates.concat(this.ctx.apps, projects.map((p) => p.slug));
      }
    }
    const matches = [...new Set(candidates.filter((n) => n.startsWith(prefix)))].sort();
    if (!matches.length) return;
    const common = matches.reduce((a, m) => { let i = 0; while (i < a.length && a[i] === m[i]) i++; return a.slice(0, i); });
    const done = matches.length === 1 ? matches[0] + (matches[0].endsWith('/') ? '' : ' ') : common;
    if (done.length > prefix.length) {
      words[words.length - 1] = base + done;
      this.input.value = words.join(' ');
      this.renderLine();
    } else if (matches.length > 1) {
      this.echo(v);
      this.print(`<div class="t-ls">${matches.map((m) => `<span>${esc(m)}</span>`).join('')}</div>`);
    }
  }

  /* ----- intros ----- */
  lastLoginLine() {
    return prevVisit
      ? dim(`Last login: ${fmtLastLogin(prevVisit)} on ttys000 — welcome back!`)
      : dim(`Last login: ${fmtLastLogin(Date.now())} on ttys000`);
  }

  welcome() {
    this.print(`
      <p class="t-p">Welcome to ${acc(b(esc(site.osName)))} — the portfolio of ${b(esc(site.name))}, built like a tiny operating system.</p>
      <p class="t-p">Type ${cmd('help')} to see every command, or start here:</p>
      <div class="t-next">${cmd('about')} ${cmd('projects')} ${cmd('experience')} ${cmd('skills')} ${cmd('contact')}</div>`);
  }

  async intro() {
    if (this.ctx.isActive?.()) this.focus();
    this.print(this.lastLoginLine());
    if (reducedMotion()) {
      this.echo('neofetch');
      this.print(neofetchBlock(this.ctx.mode));
    } else {
      await sleep(350);
      await this.typeOut('neofetch');
      this.echo('neofetch');
      this.input.value = '';
      this.renderLine();
      this.print(neofetchBlock(this.ctx.mode));
    }
    this.welcome();
    if (this.ctx.isActive?.()) this.focus();
  }

  shortIntro() {
    this.print(this.lastLoginLine());
    this.print(`Type ${cmd('help')} to see what I can do.`);
  }

  async typeOut(text) {
    this.typing = true;
    this.skipTyping = false;
    this.input.value = '';
    for (const ch of text) {
      if (this.skipTyping) break;
      this.input.value += ch;
      this.input.setSelectionRange(this.input.value.length, this.input.value.length);
      this.renderLine();
      await sleep(70 + Math.random() * 60);
    }
    this.input.value = text;
    this.renderLine();
    if (!this.skipTyping) await sleep(260);
    this.typing = false;
  }
}

const CANCEL_VALUE = Symbol('cancel-value');
