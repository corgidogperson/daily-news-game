// "Utfordre en venn", shared by every game. No server: the score to beat travels in the link.
//
//   1. Game over: a button opens a panel that explains how it works and shares a ready-made text and the link
//      (the device's own share menu where there is one, copying, or LinkedIn)
//      https://nyhetsspill.no/games/<slug>/utfordring/?p=<score>
//   2. That page (written by tools/seo.js) has its own link preview and sends visitors on to the game with
//      ?utfordring=<score>. It exists because the game page's canonical address could make LinkedIn drop the score.
//   3. The game shows the score to beat on the start screen, and who won on the game-over screen.
//
// Use in a game (see CLAUDE.md): <script src="../challenge.js"></script> before the game script, then
//   Challenge.init({ title: 'Nordlysjakt', format: n => fmt(n) + ' poeng' });  // once, at the end of the game script
//   Challenge.finish(score);                                                   // in the game over function
// It needs the usual #stage, #startOv, #startBtn, #endOv, #endRecord and .btns. Higher scores must be better.
(function () {
  'use strict';
  var cfg = null, target = 0, score = 0, btn = null, line = null, panel = null;

  function readTarget() {
    var m = /[?&]utfordring=(\d{1,9})(?:&|$)/.exec(location.search);
    return m ? +m[1] : 0;
  }
  function link() {
    // Folder addresses only work on the real site, not in the pull request preview or from disk.
    var page = location.hostname === 'nyhetsspill.no' ? '' : 'index.html';
    return new URL('utfordring/' + page + '?p=' + score, location.href.split(/[?#]/)[0]).href;
  }
  function text() { return 'Resultatet mitt i «' + cfg.title + '»: ' + cfg.format(score) + '. Klarer du å slå meg?'; }
  function count(name) { // visitor stats, so we can see whether anyone uses this
    try { window.goatcounter.count({ path: name, title: cfg.title, event: true }); } catch (e) {}
  }
  function oldCopy(t) {
    var a = document.createElement('textarea'), ok = false;
    a.value = t; a.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.appendChild(a); a.select();
    try { ok = document.execCommand('copy'); } catch (e) {}
    a.remove();
    return ok;
  }
  function copy(t) {
    if (!navigator.clipboard || !navigator.clipboard.writeText) return Promise.resolve(oldCopy(t));
    return navigator.clipboard.writeText(t).then(function () { return true; }, function () { return oldCopy(t); });
  }

  var CSS =
    '#startOv,#endOv{justify-content:safe center;overflow-y:auto}' +
    '#startOv>*,#endOv>*{flex-shrink:0}' +
    '.ch-btn{margin-top:10px;font:inherit;font-weight:700;font-size:1rem;padding:9px 22px;min-height:44px;border:0;border-radius:999px;background:#0a66c2;color:#fff;' +
      'cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;text-align:center;line-height:1.2}' +
    '.ch-btn:hover{background:#0b5aa9}' +
    '.ch-plain{background:none;border:2px solid rgba(255,255,255,.4)}.ch-plain:hover{background:rgba(255,255,255,.1)}' +
    '.ch-btn:focus-visible{outline:3px solid #fff;outline-offset:3px}' +
    '.ch-goal,.ch-line{font-weight:700;line-height:1.25;color:#fff;background:rgba(10,102,194,.55);border:1px solid rgba(255,255,255,.35);border-radius:999px;padding:6px 16px}' +
    '.ch-goal{margin:10px auto}' +
    '.ch-line{margin:6px auto 0}.ch-line.won{background:#ffd76a;color:#2a1c00;border-color:#ffd76a}' +
    '#endOv.ch-on .sub{display:none}' +
    '.ch-panel{background:rgba(6,12,26,.95)!important;z-index:5!important;color:#fff;overflow-y:auto;justify-content:safe center!important}' +
    '.ch-panel h2{font-size:1.7rem!important}' +
    '.ch-panel p{margin:10px 0 0;max-width:330px;line-height:1.4;font-size:.95rem}' +
    '.ch-panel .ch-text{background:#f3eee2;color:#1d1a14;border-radius:12px;padding:12px 16px;font-weight:600;user-select:text;-webkit-user-select:text}' +
    '.ch-panel .ch-btn{width:100%;max-width:330px}' +
    '.ch-steps{margin:10px 0 0;padding:0;max-width:330px;width:100%;list-style:none;counter-reset:ch;text-align:left;font-size:.95rem;line-height:1.35}' +
    '.ch-steps li{counter-increment:ch;display:flex;gap:10px;align-items:flex-start;margin-top:7px}' +
    '.ch-steps li::before{content:counter(ch);flex:none;width:24px;height:24px;border-radius:50%;background:#ffd76a;color:#2a1c00;font-weight:800;font-size:.85rem;display:grid;place-items:center}' +
    '.ch-row{display:flex;gap:8px;width:100%;max-width:330px}.ch-panel .ch-row .ch-btn{flex:1;padding:9px 8px;font-size:.92rem}' +
    '.ch-how{margin:0 auto 8px;max-width:330px;font-size:.92rem;line-height:1.35}' +
    '.ch-status{min-height:1.4em}' +
    '@container (max-height:640px){.ch-panel{padding:12px 18px!important}.ch-panel h2{font-size:1.45rem!important}.ch-steps{font-size:.86rem;margin-top:4px}.ch-steps li{margin-top:5px}' +
      '.ch-panel p{margin-top:8px;font-size:.86rem}.ch-panel .ch-text{padding:8px 14px}.ch-how{font-size:.84rem;margin-bottom:4px}' +
      '.ch-goal{margin:8px auto;padding:4px 14px;font-size:.9rem}.ch-line{padding:4px 14px;font-size:.9rem}.ch-btn{margin-top:8px}}' +
    '@container (max-height:440px){.ch-how{display:none}}' +
    '@container (max-height:520px){.ch-how{font-size:.8rem}#endOv .ch-line,.ch-goal{font-size:.82rem;padding:3px 12px;margin:4px auto}' +
      '#startOv .play{position:sticky;bottom:0;z-index:1}#endOv .ch-btn{margin-top:6px;font-size:.92rem;padding:6px 18px}}';

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt) e.textContent = txt;
    if (tag === 'button') e.type = 'button';
    return e;
  }

  function closePanel() {
    if (!panel) return;
    panel.remove(); panel = null;
    btn.focus();
  }
  function openPanel() {
    if (panel) return;
    var t = text(), url = link();
    panel = el('div', 'overlay ch-panel');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Utfordre en venn');
    var status = el('p', 'ch-status'); status.setAttribute('aria-live', 'polite');
    function say(ok, done) { status.textContent = ok ? done : 'Klarte ikke å kopiere. Marker teksten over og kopier den selv.'; }

    var steps = el('ol', 'ch-steps');
    ['Send utfordringen til en venn, i den appen du vil.',
      'Vennen åpner lenken og får samme spill, med resultatet ditt å slå.',
      'Blir du slått, kan vennen utfordre deg tilbake.'].forEach(function (t) {
      var li = el('li'); li.appendChild(el('span', '', t)); steps.appendChild(li);
    });

    var both = t + ' ' + url;
    function copyBoth() { copy(both).then(function (ok) { say(ok, 'Kopiert! Lim det inn i en melding til vennen din.'); }); }
    var go = el('button', 'ch-btn', navigator.share ? 'Del utfordringen' : 'Kopier utfordringen');
    go.addEventListener('click', function () {
      count('utfordring-del');
      if (!navigator.share) return copyBoth();
      navigator.share({ text: t, url: url }).catch(function (e) { if (!e || e.name !== 'AbortError') copyBoth(); }); // AbortError: the player closed the menu
    });
    var cl = el('button', 'ch-btn ch-plain', 'Kopier lenken');
    cl.addEventListener('click', function () {
      count('utfordring-lenke');
      copy(url).then(function (ok) { say(ok, 'Lenken er kopiert.'); });
    });
    var li = el('a', 'ch-btn ch-plain', 'Del på LinkedIn');
    li.href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(url);
    li.target = '_blank'; li.rel = 'noopener';
    li.addEventListener('click', function () { // LinkedIn only takes the link, so the text has to be pasted in
      count('utfordring-linkedin');
      copy(t).then(function (ok) { say(ok, 'Teksten er kopiert. Lim den inn i innlegget.'); });
    });
    var row = el('div', 'ch-row'); row.appendChild(cl); row.appendChild(li);
    var back = el('button', 'ch-btn ch-plain', 'Tilbake');
    back.addEventListener('click', closePanel);
    [el('h2', '', 'Utfordre en venn'), steps, el('p', 'ch-text', t), go, row, back, status].forEach(function (e) { panel.appendChild(e); });
    // keep keys away from the game's own handlers (Enter and space start a new round in some games)
    ['keydown', 'keyup'].forEach(function (type) {
      panel.addEventListener(type, function (e) {
        e.stopPropagation();
        if (type === 'keydown' && e.key === 'Escape') closePanel();
      });
    });
    document.getElementById('stage').appendChild(panel);
    go.focus();
  }

  function init(c) {
    cfg = c; target = readTarget();
    var endOv = document.getElementById('endOv'), startBtn = document.getElementById('startBtn');
    if (!endOv || !startBtn) return;
    var st = el('style'); st.textContent = CSS; document.head.appendChild(st);
    btn = el('button', 'ch-btn hidden', 'Utfordre en venn');
    btn.addEventListener('click', openPanel);
    ['keydown', 'keyup'].forEach(function (type) { btn.addEventListener(type, function (e) { e.stopPropagation(); }); });
    endOv.querySelector('.btns').insertAdjacentElement('afterend', btn);
    if (!target) return;
    var goal = el('div', 'ch-goal', 'Du er utfordret! Slå ' + cfg.format(target));
    (document.querySelector('#startOv h2') || startBtn).insertAdjacentElement('afterend', goal);
    goal.insertAdjacentElement('afterend', el('div', 'ch-how', 'En venn har sendt deg resultatet sitt. Kom høyere, så vinner du og kan utfordre tilbake.'));
    line = el('div', 'ch-line hidden');
    document.getElementById('endRecord').insertAdjacentElement('afterend', line);
    endOv.classList.add('ch-on');
  }

  function finish(n) {
    if (!btn) return;
    score = Math.max(0, Math.round(n) || 0);
    btn.classList.toggle('hidden', !score);
    if (!line) return;
    var goal = cfg.format(target), tie = cfg.format(score) === goal, won = !tie && score > target;
    line.textContent = won ? 'Du slo utfordringen på ' + goal + '!' : tie ? 'Uavgjort på ' + goal + '!' : 'Du må slå ' + goal + '. Prøv igjen!';
    line.classList.toggle('won', won);
    line.classList.remove('hidden');
    btn.textContent = won ? 'Utfordre tilbake' : 'Utfordre en venn';
  }

  window.Challenge = { init: init, finish: finish };
})();
