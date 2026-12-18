import { initLoader } from './loader';
import { initHero } from './hero';
import { initCurves, initReveal } from './reveal';
import { initQuote } from './quote';
import { initDrift, initFootMark, initLazyVideos, initStack, initStrip, initTouchShapes } from './sections';
import { initMenuFilter, initTrail } from './menu';
import { initMobileMenu, initTopbar } from './nav';
import { initHours } from './hours';

const safely = (fn: () => void) => { try { fn(); } catch (e) { console.error(e); } };

[initLoader, initHero, initReveal, initCurves, initQuote, initTouchShapes, initLazyVideos, initStrip,
  initMenuFilter, initTrail, initStack, initDrift, initFootMark, initMobileMenu, initTopbar, initHours].forEach(safely);
