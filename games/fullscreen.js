// Fullskjerm on phones and tablets, shared by every game.
// When a round starts on a touch device (a tap on the start or retry button, `#stage .play`), the game stage fills the
// screen: the browser's own fullscreen where it exists (Android, iPad), and a fixed full-window stage everywhere else
// (iPhone Safari has no fullscreen for pages). A slim bar above the game has the title and a close button.
// The stage keeps its aspect ratio, so the canvas is never stretched. Desktop (mouse) is left alone.
//
// Use in a game (see CLAUDE.md): <script src="../fullscreen.js"></script> after ../leaderboard.js.
// The page needs `<div class="stage" id="stage">` with the start/retry buttons as `button.play` inside it.
// Games that start a round some other way can call window.GameFullscreen?.enter() from the tap that starts it.
(function () {
  'use strict';
  var root = document.documentElement;
  var stage = null, bar = null, shade = null, on = false, native = false;

  function touchDevice() {
    var mm = window.matchMedia;
    if (/[?&]fs=1\b/.test(location.search)) return true; // for testing on a desktop
    if (mm && mm('(pointer: coarse)').matches) return true;
    // iPadOS Safari reports itself as a Mac with a fine pointer when a trackpad or keyboard is attached
    return navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent);
  }
  function fsElement() { return document.fullscreenElement || document.webkitFullscreenElement || null; }

  var CSS =
    'html.fs-on,html.fs-on body{overflow:hidden!important;overscroll-behavior:none}' +
    '.fs-shade{position:fixed;inset:0;z-index:2147482000;display:none}' +
    'html.fs-on .fs-shade{display:block}' +
    'html.fs-on #stage{position:fixed!important;z-index:2147482001;margin:auto!important;min-height:0!important;max-height:none!important;' +
      'aspect-ratio:auto!important;transform:none!important;' +
      '--fsT:calc(env(safe-area-inset-top,0px) + 52px);--fsB:calc(env(safe-area-inset-bottom,0px) + 6px);' +
      '--fsL:calc(env(safe-area-inset-left,0px) + 6px);--fsR:calc(env(safe-area-inset-right,0px) + 6px);' +
      '--fsW:calc(100vw - var(--fsL) - var(--fsR));--fsH:calc(100dvh - var(--fsT) - var(--fsB));' +
      'top:var(--fsT)!important;bottom:var(--fsB)!important;left:var(--fsL)!important;right:var(--fsR)!important;' +
      'width:min(var(--fsW),var(--fsH) * var(--fsAR,.6875))!important;height:min(var(--fsH),var(--fsW) / var(--fsAR,.6875))!important}' +
    '.fs-bar{position:fixed;z-index:2147482002;top:env(safe-area-inset-top,0px);left:0;right:0;height:52px;display:none;align-items:center;' +
      'justify-content:space-between;gap:10px;padding:0 calc(env(safe-area-inset-right,0px) + 6px) 0 calc(env(safe-area-inset-left,0px) + 14px);' +
      'color:#fff;font:700 1rem/1.1 system-ui,-apple-system,"Segoe UI",sans-serif;pointer-events:none}' +
    'html.fs-on .fs-bar{display:flex}' +
    '.fs-title{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.85;text-shadow:0 1px 4px rgba(0,0,0,.5)}' +
    '.fs-x{pointer-events:auto;flex:none;display:inline-flex;align-items:center;gap:6px;min-width:44px;height:44px;padding:0 12px 0 10px;border-radius:999px;' +
      'border:0;background:rgba(0,0,0,.35);color:#fff;font:600 .88rem system-ui,-apple-system,"Segoe UI",sans-serif;cursor:pointer;' +
      '-webkit-tap-highlight-color:transparent}' +
    '.fs-x:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
    '.fs-x:active{background:rgba(0,0,0,.55)}' +
    '.fs-open{display:none;align-items:center;gap:6px;background:none;border:0;color:inherit;font:inherit;font-size:.92rem;font-weight:600;' +
      'cursor:pointer;padding:8px 4px;min-height:44px;opacity:.85;-webkit-tap-highlight-color:transparent}' +
    'html.fs-touch .fs-open{display:inline-flex}' +
    'html.fs-touch header .date{display:none}' +
    'html.fs-touch header .back{white-space:nowrap}' +
    '@media (max-width:374px){.fs-open span{display:none}.fs-open{min-width:44px;justify-content:center}}' +
    '.fs-open:focus-visible{outline:3px solid #fff;outline-offset:2px}';

  function aspect(el) {
    var cs = getComputedStyle(el), m = /([\d.]+)\s*\/\s*([\d.]+)/.exec(cs.aspectRatio || '');
    if (m && +m[2]) return +m[1] / +m[2];
    var r = el.getBoundingClientRect();
    return r.height ? r.width / r.height : 11 / 16;
  }

  var ICON = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  // On touch devices: the styles, and a "Fullskjerm" button in the header to (re-)enter fullscreen at any time.
  function setup() {
    stage = stage || document.getElementById('stage');
    if (!stage || !touchDevice() || document.querySelector('.fs-open')) return;
    var st = document.createElement('style');
    st.textContent = CSS;
    document.head.appendChild(st);
    root.classList.add('fs-touch');
    var ob = document.createElement('button');
    ob.type = 'button';
    ob.className = 'fs-open';
    ob.setAttribute('aria-label', 'Spill i fullskjerm');
    ob.innerHTML = ICON + '<span>Fullskjerm</span>';
    ob.addEventListener('click', enter);
    var hdr = document.querySelector('header');
    if (hdr) hdr.appendChild(ob); else stage.parentNode.insertBefore(ob, stage.nextSibling);
  }

  function build() {
    shade = document.createElement('div');
    shade.className = 'fs-shade';
    bar = document.createElement('div');
    bar.className = 'fs-bar';
    var h1 = document.querySelector('h1');
    bar.innerHTML = '<span class="fs-title"></span><button type="button" class="fs-x" aria-label="Avslutt fullskjerm">' +
      '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M9.5 9.5l5 5M14.5 9.5l-5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg><span>Lukk</span></button>';
    bar.querySelector('.fs-title').textContent = h1 ? h1.textContent : '';
    var x = bar.querySelector('.fs-x');
    x.addEventListener('click', function (e) { e.stopPropagation(); exit(); });
    // keep a keyboard Enter/Space on the close button away from the game's own restart keys
    x.addEventListener('keydown', function (e) { e.stopPropagation(); });
    document.body.appendChild(shade);
    document.body.appendChild(bar);
  }

  function enter() {
    stage = stage || document.getElementById('stage');
    if (!stage || on || !touchDevice()) return;
    setup();
    if (!bar) build();
    // the page's own background, behind the stage
    var bs = getComputedStyle(document.body);
    shade.style.background = bs.background || bs.backgroundColor;
    if (!shade.style.background) shade.style.background = bs.backgroundImage + ',' + bs.backgroundColor;
    if (!shade.style.background) shade.style.background = '#000';
    stage.style.setProperty('--fsAR', aspect(stage).toFixed(4));
    on = true;
    root.classList.add('fs-on');
    var req = root.requestFullscreen || root.webkitRequestFullscreen;
    if (req && !fsElement()) {
      try {
        var p = req.call(root, { navigationUI: 'hide' });
        native = true;
        if (p && p.catch) p.catch(function () { native = false; });
      } catch (e) { native = false; }
    }
    window.dispatchEvent(new Event('resize'));
  }

  function exit() {
    if (!on) return;
    on = false;
    root.classList.remove('fs-on');
    if (stage) stage.style.removeProperty('--fsAR');
    if (fsElement()) {
      var ex = document.exitFullscreen || document.webkitExitFullscreen;
      try { var p = ex && ex.call(document); if (p && p.catch) p.catch(function () {}); } catch (e) {}
    }
    native = false;
    window.dispatchEvent(new Event('resize'));
  }

  // Leaving the browser's fullscreen (back gesture, Esc) leaves the full-window stage too.
  function onChange() { if (native && on && !fsElement()) exit(); }
  document.addEventListener('fullscreenchange', onChange);
  document.addEventListener('webkitfullscreenchange', onChange);

  // A tap on a start/retry button inside the stage. Capture phase, so it runs inside the same tap (browsers only allow
  // fullscreen from a user gesture) and before the game's own handler starts the round.
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('#stage button.play');
    if (b) enter();
  }, true);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();

  window.GameFullscreen = { enter: enter, exit: exit, active: function () { return on; } };
})();
