/* ==========================================================================
   Entry point: choose the desktop or phone edition.

   - Phones (mobile user agent) and narrow windows (≤ 740px) get the phone edition.
   - Everything else gets the desktop edition.
   - ?view=desktop or ?view=mobile forces one (the phone edition is shown in a
     device frame when forced on a wide screen).
   - ?boot=0 skips the boot and lock screens (handy while developing).
   ========================================================================== */

const params = new URLSearchParams(location.search);
const forced = ['desktop', 'mobile'].includes(params.get('view')) ? params.get('view') : null;
const skipIntro = params.get('boot') === '0';
const mobileUA = /iPhone|iPod|Android.*Mobile|Windows Phone|Mobile.*Firefox/i.test(navigator.userAgent);
const narrow = matchMedia('(max-width: 740px)');

const pick = () => forced || (mobileUA || narrow.matches ? 'mobile' : 'desktop');
const mode = pick();
const root = document.getElementById('app');
document.documentElement.dataset.mode = mode;

if (mode === 'mobile') {
  const { startMobile } = await import('./mobile.js');
  startMobile(root, { skipIntro, framed: forced === 'mobile' && !narrow.matches && !mobileUA });
} else {
  const { startDesktop } = await import('./desktop.js');
  startDesktop(root, { skipIntro });
}

// Crossing the breakpoint (e.g. resizing a browser window) switches editions.
// Session flags make the reload skip the boot and lock screens.
if (!forced) {
  narrow.addEventListener('change', () => { if (pick() !== mode) location.reload(); });
}
