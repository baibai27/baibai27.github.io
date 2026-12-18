/* Original SVG icon set for BaiOS. Every call gets unique gradient ids. */

let uid = 0;
const id = () => `ic${++uid}`;

function squircle(top, bottom, glyph) {
  const g = id();
  return `<svg class="ic-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>
    <rect x="2" y="2" width="60" height="60" rx="14.5" fill="url(#${g})"/>
    <rect x="2.5" y="2.5" width="59" height="59" rx="14" fill="none" stroke="#fff" stroke-opacity=".14"/>
    ${glyph}
  </svg>`;
}

const GITHUB_PATH =
  'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z';

const ICONS = {
  terminal: () => squircle('#34304a', '#14121d', `
    <rect x="10" y="12" width="44" height="7" rx="3.5" fill="#fff" fill-opacity=".06"/>
    <path d="M17 27l9 7.5-9 7.5" fill="none" stroke="#8ef0c6" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M30.5 43h15" stroke="#e4a5ff" stroke-width="4.6" stroke-linecap="round"/>`),

  projects: () => squircle('#86c5ff', '#2f74f0', `
    <path d="M13 22.5a4 4 0 0 1 4-4h9.2l4.3 4.3H47a4 4 0 0 1 4 4V44a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4z" fill="#eaf4ff"/>
    <path d="M13 28.5h38V44a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4z" fill="#fff"/>
    <path d="M23 38.5h18" stroke="#2f74f0" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>`),

  browser: () => squircle('#5fd3ff', '#1366e8', `
    <circle cx="32" cy="32" r="18" fill="none" stroke="#fff" stroke-width="3.2"/>
    <g transform="rotate(42 32 32)"><path d="M32 16.5l5.4 15.5H26.6z" fill="#ff6b7d"/><path d="M32 47.5l5.4-15.5H26.6z" fill="#fff"/></g>
    <circle cx="32" cy="32" r="2.2" fill="#1366e8"/>`),

  about: () => squircle('#ffb877', '#ff5f8f', `
    <circle cx="32" cy="25" r="8.5" fill="#fff"/>
    <path d="M16.5 47.5c1.6-8.2 7.8-12.3 15.5-12.3s13.9 4.1 15.5 12.3z" fill="#fff"/>`),

  experience: () => squircle('#ffd978', '#f39a12', `
    <path d="M25.5 23v-3.2a3.3 3.3 0 0 1 3.3-3.3h6.4a3.3 3.3 0 0 1 3.3 3.3V23" fill="none" stroke="#fff" stroke-width="3.4"/>
    <rect x="13.5" y="23" width="37" height="25" rx="5" fill="#fff"/>
    <path d="M13.5 33.5h37" stroke="#f39a12" stroke-opacity=".45" stroke-width="2.6"/>
    <rect x="28.5" y="30.5" width="7" height="6" rx="1.6" fill="#f39a12" fill-opacity=".75"/>`),

  skills: () => squircle('#74f2cd', '#0f9c88', `
    <path d="M32 15.5l17.5 9-17.5 9-17.5-9z" fill="#fff"/>
    <path d="M14.5 32.2l17.5 9 17.5-9" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M14.5 39.7l17.5 9 17.5-9" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`),

  mail: () => squircle('#78d6ff', '#2a5bea', `
    <rect x="12.5" y="19" width="39" height="27" rx="4.5" fill="#fff"/>
    <path d="M14 21.5l18 13.5 18-13.5" fill="none" stroke="#2a5bea" stroke-opacity=".5" stroke-width="3" stroke-linejoin="round"/>`),

  github: () => squircle('#33313d', '#0c0b10', `
    <path transform="translate(14 14) scale(2.25)" fill="#fff" d="${GITHUB_PATH}"/>`),

  linkedin: () => squircle('#2a8ce0', '#0a59b0', `
    <rect x="17" y="26" width="6.4" height="21" rx="1.2" fill="#fff"/>
    <circle cx="20.2" cy="19.2" r="3.9" fill="#fff"/>
    <path d="M28 26h6.1v3c1.2-2 3.6-3.6 7-3.6 5.4 0 6.9 3.5 6.9 8.6V47h-6.4V35.4c0-2.7-.6-4.6-3.2-4.6-2.7 0-4 1.9-4 4.9V47H28z" fill="#fff"/>`),

  resume: () => squircle('#f1eefa', '#c9c2dd', `
    <path d="M21 13h15l9 9v27a3 3 0 0 1-3 3H21a3 3 0 0 1-3-3V16a3 3 0 0 1 3-3z" fill="#fff"/>
    <path d="M36 13v9h9" fill="#ddd6ee"/>
    <path d="M24 30h16M24 36h16M24 42h10" stroke="#8a7fb0" stroke-width="2.6" stroke-linecap="round"/>`),

  sysinfo: () => logo(),
};

export function logo() {
  const g = id();
  return `<svg class="ic-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4d2ff"/><stop offset=".55" stop-color="#c58bff"/><stop offset="1" stop-color="#7a5cff"/></linearGradient></defs>
    <rect x="2" y="2" width="60" height="60" rx="14.5" fill="url(#${g})"/>
    <text x="32" y="41.5" text-anchor="middle" font-family="JetBrains Mono, ui-monospace, Menlo, monospace" font-weight="800" font-size="24" fill="#1b1530" letter-spacing="-1">NB</text>
  </svg>`;
}

/* Profile picture: an original pixel-art girl with headphones (24×25 grid).
   Pass an image path to use a photo instead. */
const AVATAR = [
  '........PPPPPPPP........',
  '......PPHHHHHHHHPP......',
  '.....PHHHHHHHHHHHHP.....',
  '....PHHhhHHHHHHHHHHP....',
  '...PHHhhHHHHHHHHHHHHP...',
  '...PHHhHHHHHHHHHHHHHP...',
  '...PHHHHHHHHHHHHHHHHP...',
  '..GPHHSHSSSHSSSSHSHHPG..',
  '..GPHHSSSSSSSSSSSSHHPG..',
  '..GPHHSWESSSSSSWESHHPG..',
  '..GPHHSEESSSSSSEESHHPG..',
  '..GPHHSIISSSSSSIISHHPG..',
  '..GPHHBBSSSSSSSSBBHHPG..',
  '...PHHsSSSSMMSSSSsHHP...',
  '....HHHsSSSSSSSSsHHH....',
  '....HHH.ssSSSSss.HHH....',
  '....HHH...NNNN...HHH....',
  '...HHHH...NNNN...HHHH...',
  '...HHHTTTTCNNCTTTTHHH...',
  '..HHHTTTTTTCCTTTTTTHHH..',
  '..HHTTTTTTTTTTTTTTTTHH..',
  '.TTTTTTTTTTTTTTTTTTTTTT.',
  '.TTTTTTTTTTTTTTTTTTTTTT.',
  'TTTTTTTTTTTTTTTTTTTTTTTT',
  'TTTTTTTTTTTTTTTTTTTTTTTT',
];
const AVATAR_COLORS = {
  P: '#1c1730', G: '#8ef0c6', // headphones + glow
  H: '#2a1d48', h: '#4b3482', // hair + highlight
  S: '#ffe0cf', s: '#f5c3ab', N: '#f5c3ab', // skin
  E: '#22183a', W: '#ffffff', I: '#8b6cff', // eyes: pupil, shine, iris
  B: '#ffa3bd', M: '#e2607f', // blush, mouth
  T: '#4b3fa0', C: '#8ef0c6', // hoodie + collar
};
let avatarSvgCache = '';
export function avatar(src = '') {
  if (src) return `<img class="avatar-img" src="${src}" alt="" />`;
  if (!avatarSvgCache) {
    let out = '';
    AVATAR.forEach((row, y) => {
      for (let x = 0; x < row.length;) {
        const c = row[x];
        let w = 1;
        while (row[x + w] === c) w++;
        if (c !== '.') out += `<rect x="${x}" y="${y}" width="${w}" height="1.02" fill="${AVATAR_COLORS[c]}"/>`;
        x += w;
      }
    });
    avatarSvgCache = `<svg class="avatar-svg" viewBox="-2 -2.5 28 28" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${out}</svg>`;
  }
  return avatarSvgCache;
}

/* Small monochrome mark for the menu bar. */
export function markSmall() {
  return `<svg viewBox="0 0 18 18" width="15" height="15" aria-hidden="true" focusable="false">
    <path d="M3 4.2l5 4.8-5 4.8" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M10 14h5.2" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/>
  </svg>`;
}

export function appIcon(name) {
  return (ICONS[name] || ICONS.terminal)();
}

/* Desktop file icon: a page with a coloured extension badge. */
export function fileIcon(ext, color = '#8a5cff') {
  return `<svg class="ic-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <path d="M16 6h22l12 12v38a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3z" fill="#f6f4fb"/>
    <path d="M38 6v12h12" fill="#d9d3ea"/>
    <path d="M19 26h20M19 31.5h24M19 37h17" stroke="#c4bdd8" stroke-width="2.2" stroke-linecap="round"/>
    <rect x="13" y="42" width="30" height="12" rx="3" fill="${color}"/>
    <text x="28" y="51" text-anchor="middle" font-family="-apple-system, Segoe UI, sans-serif" font-weight="700" font-size="8" fill="#fff">${ext.toUpperCase()}</text>
  </svg>`;
}

/* Desktop folder icon. */
export function folderIcon() {
  return `<svg class="ic-svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <path d="M5 15a4 4 0 0 1 4-4h14.5l5 5H55a4 4 0 0 1 4 4v30a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z" fill="#4f9cf6"/>
    <path d="M5 22.5h54V50a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z" fill="#7cbaff"/>
    <path d="M5 22.5h54" stroke="#fff" stroke-opacity=".35"/>
  </svg>`;
}

export const statusIcons = `
  <svg viewBox="0 0 16 12" width="16" height="12" aria-hidden="true"><path d="M8 10.8a1.3 1.3 0 1 0 0-2.6 1.3 1.3 0 0 0 0 2.6z" fill="currentColor"/><path d="M5.3 8.3a3.9 3.9 0 0 1 5.4 0M3 6a7.2 7.2 0 0 1 10 0M.8 3.7a10.4 10.4 0 0 1 14.4 0" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>
  <svg viewBox="0 0 26 12" width="25" height="12" aria-hidden="true"><rect x=".5" y=".5" width="21.5" height="11" rx="3.2" stroke="currentColor" stroke-opacity=".45" fill="none"/><rect x="2" y="2" width="16" height="8" rx="1.8" fill="currentColor"/><path d="M23.5 4v4a2.2 2.2 0 0 0 0-4z" fill="currentColor" fill-opacity=".45"/></svg>`;
