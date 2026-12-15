// The Ledger of Vanished Things: hunt the changes between two printings
// of the same page. The ledger tallies what you find and miss by kind,
// leans the next page toward your blind spots, prints mastered kinds
// finer, and returns missed changes as golden echo entries.
import { SCENES, MODES, DIFFICULTIES, DIFFERENCE_KINDS, SCORE, PANEL_W, PANEL_H } from './config.js';
import { buildPage, paintPanel } from './scenes.js';
import { loadLedger, saveLedger, recordFind, recordMiss, recordHint, takeEchoes, ledgerVerdict } from './ledger.js';
import { drawBoard, LEFT_X, RIGHT_X, PANEL_Y } from './render.js';
import { bindInput } from './input.js';
import { sound } from './audio.js';
import { shotSetup } from './shots.js';
import { hashSeed } from './random.js';

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const el = (id) => document.getElementById(id);
const kindLabel = Object.fromEntries(DIFFERENCE_KINDS.map((k) => [k.id, k.label]));

const ledger = loadLedger();
const shot = shotSetup(window.location.search);
if (shot) seedDemoLedger();

const state = {
  mode: 'campaign',
  difficulty: 1,
  sceneIndex: 0,
  page: null,
  leftCanvas: null,
  rightCanvas: null,
  mirror: false,
  playing: false,
  paused: false,
  secondsLeft: 150,
  secondsTotal: 150,
  score: 0,
  ink: 2,
  streak: 0,
  misclicks: 0,
  pageStartedAt: 0,
  lastFindAt: 0,
  lastTickSecond: -1,
  hover: null,
  lens: false,
  cursor: { active: false, side: 'left', x: PANEL_W / 2, y: PANEL_H / 2 },
  effects: [],
  hintQuadrant: null,
  hintUntil: 0,
  blitzPages: 0,
  seedSalt: 0,
};

function seedDemoLedger() {
  const demo = {
    vanish: [14, 1, 0, 6], recolor: [9, 4, 2, 1], resize: [11, 0, 0, 5],
    shift: [7, 5, 3, 0], detail: [6, 6, 4, 0], flip: [12, 0, 0, 4],
    twin: [5, 3, 1, 1], tilt: [8, 2, 1, 2], glow: [13, 0, 0, 7],
  };
  for (const [id, [found, missed, hinted, swift]] of Object.entries(demo)) {
    ledger.kinds[id] = { found, missed, hinted, swift };
  }
  ledger.pagesDone = 9;
  ledger.echoesCaught = 4;
  ledger.stars = { harbor: 3, market: 2, library: 3, observatory: 2, reef: 3, alpine: 1, greenhouse: 2, circus: 2, sakura: 3 };
}

function setMessage(text) {
  el('message').textContent = text;
}

function fmtTime(seconds) {
  if (!Number.isFinite(seconds)) return '∞';
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function requiredDiffs() {
  return state.page.differences.filter((d) => !d.echo);
}

function updateHud() {
  if (!state.page) return;
  const required = requiredDiffs();
  const found = required.filter((d) => d.found).length;
  const remain = required.length - found;
  el('hud-page').textContent = state.mode === 'blitz'
    ? `Blitz ${state.blitzPages + 1}`
    : `${state.sceneIndex + 1} · ${state.page.scene.title.split(' ').slice(0, 2).join(' ')}`;
  el('hud-found').textContent = `${found} / ${required.length}`;
  el('hud-remain').textContent = remain === 1 ? '1 remains' : `${remain} remain`;
  el('hud-time').textContent = fmtTime(state.secondsLeft);
  el('hud-score').textContent = String(state.score);
  el('hud-ink').textContent = '●'.repeat(state.ink) + '○'.repeat(Math.max(0, 5 - state.ink));
  const frac = Number.isFinite(state.secondsLeft) ? Math.max(0, Math.min(1, state.secondsLeft / state.secondsTotal)) : 1;
  el('timer-fill').style.width = `${frac * 100}%`;
}

function renderChips() {
  const wrap = el('kind-chips');
  wrap.innerHTML = '';
  for (const kind of DIFFERENCE_KINDS) {
    const tally = ledger.kinds[kind.id];
    const chip = document.createElement('span');
    const verdict = ledgerVerdict(ledger, kind.id);
    chip.className = 'chip' + (verdict.startsWith('leans') ? ' leaning' : verdict.startsWith('mastered') ? ' mastered' : '');
    chip.title = `${kind.label}: ${kind.note}. ${verdict}.`;
    chip.innerHTML = `${kind.glyph} ${kind.label} <b>${tally.found}✓</b> ${tally.missed}✗`;
    wrap.appendChild(chip);
  }
}

function ledgerGridHtml() {
  const rows = DIFFERENCE_KINDS.map((kind) => {
    const t = ledger.kinds[kind.id];
    return `<div class="row"><span>${kind.glyph} ${kind.label} — ${t.found} found · ${t.missed} missed</span><span class="verdict">${ledgerVerdict(ledger, kind.id)}</span></div>`;
  }).join('');
  return `<h3>The ledger remembers · ${ledger.pagesDone} pages sealed · ${ledger.echoesCaught} echoes caught</h3><div class="ledger-grid">${rows}</div>`;
}

function showOverlay(title, body, actions, withLedger) {
  el('overlay-title').textContent = title;
  el('overlay-body').innerHTML = body;
  const wrap = el('overlay-actions');
  wrap.innerHTML = '';
  for (const action of actions) {
    const button = document.createElement('button');
    button.type = 'button';
    if (action.primary) button.className = 'primary';
    button.innerHTML = action.label + (action.note ? `<small>${action.note}</small>` : '');
    button.addEventListener('click', action.run);
    wrap.appendChild(button);
  }
  el('overlay-ledger').innerHTML = withLedger ? ledgerGridHtml() : '';
  el('overlay').hidden = false;
}

function hideOverlay() {
  el('overlay').hidden = true;
}

function showMenu() {
  state.playing = false;
  const modeActions = MODES.map((mode) => ({
    label: mode.label,
    note: mode.note,
    primary: mode.id === 'campaign',
    run: () => startRun(mode.id, state.sceneIndex),
  }));
  const diffActions = DIFFICULTIES.map((diff, i) => ({
    label: `${i === state.difficulty ? '◆ ' : ''}${diff.label}`,
    note: `${diff.differences} changes · ${fmtTime(diff.seconds)}`,
    run: () => { state.difficulty = i; showMenu(); },
  }));
  const sceneActions = SCENES.map((scene, i) => ({
    label: `${i + 1}. ${scene.title}`,
    note: ledger.stars[scene.id] ? '★'.repeat(ledger.stars[scene.id]) : 'unsealed',
    run: () => startRun('campaign', i),
  }));
  showOverlay(
    'The Ledger of Vanished Things',
    'Two printings of the same page, side by side — but the second printing has <b>changed</b>. ' +
    'Click each difference on either print. The ledger tallies the <b>nine kinds of change</b> you find and miss: ' +
    'kinds you miss appear oftener, kinds you master are printed finer, and missed changes return on later pages as <b>golden echoes</b>.',
    [...modeActions, ...diffActions, ...sceneActions],
    true,
  );
  renderChips();
  updateHud();
}

function pageSeed(mode, scene) {
  if (mode === 'daily') {
    const today = new Date();
    return `daily-${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
  }
  state.seedSalt += 1;
  return `${mode}-${scene.id}-${Date.now()}-${state.seedSalt}`;
}

function startRun(mode, sceneIndex) {
  state.mode = mode;
  state.sceneIndex = sceneIndex;
  state.score = 0;
  state.ink = 2;
  state.streak = 0;
  state.blitzPages = 0;
  if (mode === 'daily') {
    const today = new Date();
    state.sceneIndex = hashSeed(`scene-${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`) % SCENES.length;
  }
  startPage();
}

function startPage(shotOverride) {
  const scene = SCENES[state.sceneIndex];
  const diff = DIFFICULTIES[state.difficulty];
  let count = diff.differences;
  let seconds = diff.seconds;
  let subtle = diff.subtle;
  if (state.mode === 'blitz') { count = 6; seconds = state.blitzPages === 0 ? 90 : state.secondsLeft; subtle = 0.5; }
  if (state.mode === 'zen') { seconds = Infinity; }
  if (state.mode === 'daily') { count = 8; seconds = 150; subtle = 0.55; }
  if (state.mode === 'mirror') { subtle = Math.max(0.2, subtle - 0.15); }
  state.mirror = state.mode === 'mirror';

  const echoes = shotOverride && shotOverride.echo
    ? [{ kindId: 'recolor' }]
    : takeEchoes(ledger);
  const seed = shotOverride ? shotOverride.seed : pageSeed(state.mode, scene);
  state.page = buildPage(scene, seed, count, subtle, ledger, echoes);
  state.leftCanvas = paintPanel(scene, state.page.leftProps, seed);
  state.rightCanvas = paintPanel(scene, state.page.rightProps, seed);
  state.secondsLeft = shotOverride ? shotOverride.secondsLeft : seconds;
  state.secondsTotal = state.mode === 'blitz' ? 90 : (Number.isFinite(seconds) ? seconds : 150);
  state.misclicks = 0;
  state.streak = 0;
  state.effects = [];
  state.hintQuadrant = null;
  state.paused = false;
  state.playing = true;
  state.pageStartedAt = performance.now();
  state.lastFindAt = state.pageStartedAt;
  state.lastTickSecond = -1;
  hideOverlay();
  sound.page();
  if (echoes.length && !shotOverride) {
    setMessage(`Golden echo${echoes.length > 1 ? 'es' : ''} returned: a ${echoes.map((e) => kindLabel[e.kindId].toLowerCase()).join(' and ')} change you once missed hides here for bonus.`);
  } else if (!shotOverride) {
    setMessage(`${scene.title} — ${count} changes hide between the printings${state.mirror ? ', and the second is mirrored' : ''}.`);
  }
  renderChips();
  updateHud();
}

function finishPage() {
  state.playing = false;
  const scene = state.page.scene;
  const timeFrac = Number.isFinite(state.secondsLeft) ? state.secondsLeft / state.secondsTotal : 0.5;
  const stars = state.misclicks === 0 && timeFrac > 0.35 ? 3 : state.misclicks <= 2 ? 2 : 1;
  if (state.mode === 'campaign' || state.mode === 'mirror') {
    ledger.stars[scene.id] = Math.max(ledger.stars[scene.id] || 0, stars);
  }
  ledger.pagesDone += 1;
  ledger.bestScore = Math.max(ledger.bestScore, state.score);
  saveLedger(ledger);
  sound.finish();
  renderChips();
  updateHud();

  if (state.mode === 'blitz') {
    state.blitzPages += 1;
    state.sceneIndex = (state.sceneIndex + 1 + Math.floor(Math.random() * 5)) % SCENES.length;
    setMessage(`Page sealed in the blitz — +6 seconds, next printing already open.`);
    state.secondsLeft += 6;
    startPage();
    return;
  }
  const nextIndex = (state.sceneIndex + 1) % SCENES.length;
  const echoNote = ledger.pendingEchoes.length
    ? ` ${ledger.pendingEchoes.length} echo${ledger.pendingEchoes.length > 1 ? 'es wait' : ' waits'} in the margin.`
    : '';
  showOverlay(
    `Page sealed — ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`,
    `<b>${scene.title}</b> is entered in the ledger. Score <b>${state.score}</b>, ${state.misclicks} ink blot${state.misclicks === 1 ? '' : 's'}, ` +
    `${fmtTime(state.secondsLeft)} to spare.${echoNote} The next page leans toward the kinds you miss and prints your mastered kinds finer.`,
    [
      { label: `Next page: ${SCENES[nextIndex].title}`, primary: true, run: () => { state.sceneIndex = nextIndex; startPage(); } },
      { label: 'Reprint this page', run: () => startPage() },
      { label: 'Pages & Modes', run: showMenu },
    ],
    true,
  );
}

function timeOut() {
  state.playing = false;
  const missed = requiredDiffs().filter((d) => !d.found);
  for (const diff of missed) {
    diff.found = true;
    diff.foundAt = performance.now();
    recordMiss(ledger, diff.kindId, state.page.scene.title);
  }
  ledger.bestScore = Math.max(ledger.bestScore, state.score);
  saveLedger(ledger);
  sound.blot();
  renderChips();
  updateHud();
  if (state.mode === 'blitz') {
    showOverlay(
      'The blitz clock wins',
      `You sealed <b>${state.blitzPages}</b> page${state.blitzPages === 1 ? '' : 's'} for <b>${state.score}</b> points. ` +
      `The ${missed.length} changes still hiding are circled above — and entered in the ledger as echoes for your next hunt.`,
      [
        { label: 'Blitz again', primary: true, run: () => startRun('blitz', state.sceneIndex) },
        { label: 'Pages & Modes', run: showMenu },
      ],
      true,
    );
    return;
  }
  showOverlay(
    'The ink dries — time',
    `${missed.length} change${missed.length === 1 ? '' : 's'} stayed hidden and ${missed.length === 1 ? 'is' : 'are'} circled above. ` +
    `The ledger has entered ${missed.length === 1 ? 'it' : 'them'} as golden echoes: ${missed.length === 1 ? 'it' : 'they'} will return on a later page. ` +
    `Kinds you missed will also appear oftener until you master them.`,
    [
      { label: 'Hunt this page again', primary: true, run: () => startPage() },
      { label: 'Pages & Modes', run: showMenu },
    ],
    true,
  );
}

function mark(hit) {
  if (!state.playing || state.paused) return;
  const now = performance.now();
  let best = null;
  let bestDist = Infinity;
  for (const diff of state.page.differences) {
    if (diff.found) continue;
    const dist = Math.hypot(diff.x - hit.x, diff.y - hit.y);
    if (dist <= diff.r && dist < bestDist) {
      best = diff;
      bestDist = dist;
    }
  }
  if (!best) {
    state.misclicks += 1;
    state.streak = 0;
    if (state.mode !== 'zen') state.secondsLeft = Math.max(0, state.secondsLeft - SCORE.misclickSeconds);
    state.effects.push({ type: 'blot', canvasX: hit.canvasX, canvasY: hit.canvasY, at: now });
    sound.blot();
    setMessage(state.mode === 'zen'
      ? 'An ink blot — no penalty in Zen. The change is elsewhere.'
      : `Ink blot: −${SCORE.misclickSeconds}s. Compare the same spot on both printings.`);
    updateHud();
    return;
  }
  best.found = true;
  best.foundAt = now;
  state.streak += 1;
  ledger.streakBest = Math.max(ledger.streakBest, state.streak);
  const swift = !best.hinted && (now - state.lastFindAt < 9000);
  state.lastFindAt = now;
  let gained;
  if (best.echo) {
    gained = SCORE.echo;
    ledger.echoesCaught += 1;
    if (state.mode === 'blitz') state.secondsLeft += 8;
    sound.echo();
    setMessage(`Echo caught — the ${kindLabel[best.kindId].toLowerCase()} change you once missed, sealed at last. +${gained}`);
  } else {
    gained = SCORE.find + (swift ? SCORE.swiftBonus : 0) + Math.min(state.streak - 1, 6) * 10;
    recordFind(ledger, best.kindId, swift);
    if (state.mode === 'blitz') state.secondsLeft += 4;
    sound.stamp(state.streak);
    const remain = requiredDiffs().filter((d) => !d.found).length;
    setMessage(`${kindLabel[best.kindId]} — sealed${swift ? ' swiftly' : ''}. +${gained}${state.mode === 'blitz' ? ' · +4s' : ''}. ${remain === 0 ? 'That was the last one.' : `${remain} still hiding.`}`);
  }
  state.score += gained;
  if (state.streak % SCORE.inkPerStreak === 0 && state.ink < 5) {
    state.ink += 1;
    setMessage(`${el('message').textContent} Streak of ${state.streak}: the inkwell refills (+1 ink).`);
  }
  state.effects.push({ type: 'ripple', x: best.x, y: best.y, echo: best.echo, at: now });
  state.effects.push({ type: 'float', text: `+${gained}`, canvasX: hit.canvasX, canvasY: hit.canvasY, echo: best.echo, at: now });
  saveLedger(ledger);
  renderChips();
  updateHud();
  if (requiredDiffs().every((d) => d.found)) {
    setTimeout(finishPage, 650);
    state.playing = false;
  }
}

function useHint() {
  if (!state.playing || state.paused) return;
  const unfound = requiredDiffs().filter((d) => !d.found);
  if (!unfound.length) return;
  if (state.ink < SCORE.hintInk) {
    setMessage(`The inkwell is low — a hint costs ${SCORE.hintInk} ink. Seal ${SCORE.inkPerStreak} in a row to refill it.`);
    return;
  }
  state.ink -= SCORE.hintInk;
  const target = unfound[Math.floor(Math.random() * unfound.length)];
  target.hinted = true;
  recordHint(ledger, target.kindId);
  saveLedger(ledger);
  const qw = PANEL_W / 2;
  const qh = PANEL_H / 2;
  state.hintQuadrant = {
    x: target.x < qw ? 0 : qw,
    y: target.y < qh ? 0 : qh,
    w: qw,
    h: qh,
  };
  state.hintUntil = performance.now() + 5200;
  sound.hint();
  setMessage(`A ${kindLabel[target.kindId].toLowerCase()} change hides in the gilded quadrant. The ledger notes you asked.`);
  renderChips();
  updateHud();
}

function togglePause() {
  if (!state.page) return;
  state.paused = !state.paused;
  el('btn-pause').textContent = state.paused ? 'Resume (P)' : 'Pause (P)';
}

function onKey(key, shift) {
  if (key === 'h') useHint();
  else if (key === 'z') { state.lens = !state.lens; setMessage(state.lens ? 'Lens out — hover a print to magnify it.' : 'Lens pocketed.'); }
  else if (key === 'p') togglePause();
  else if (key === 'm') setMessage(sound.toggleMute() ? 'Sound off.' : 'Sound on.');
  else if (key === 'r' && state.page) startPage();
  else if (key.startsWith('arrow')) {
    state.cursor.active = true;
    const step = shift ? 42 : 16;
    if (key === 'arrowleft') state.cursor.x -= step;
    if (key === 'arrowright') state.cursor.x += step;
    if (key === 'arrowup') state.cursor.y -= step;
    if (key === 'arrowdown') state.cursor.y += step;
    if (state.cursor.x < 0 && state.cursor.side === 'right') { state.cursor.side = 'left'; state.cursor.x = PANEL_W - 10; }
    if (state.cursor.x > PANEL_W && state.cursor.side === 'left') { state.cursor.side = 'right'; state.cursor.x = 10; }
    state.cursor.x = Math.max(8, Math.min(PANEL_W - 8, state.cursor.x));
    state.cursor.y = Math.max(8, Math.min(PANEL_H - 8, state.cursor.y));
  } else if (key === 'enter' || key === ' ') {
    if (!state.cursor.active) return;
    const rawX = state.mirror && state.cursor.side === 'right' ? PANEL_W - state.cursor.x : state.cursor.x;
    mark({
      side: state.cursor.side,
      x: rawX,
      y: state.cursor.y,
      canvasX: (state.cursor.side === 'left' ? LEFT_X : RIGHT_X) + state.cursor.x,
      canvasY: PANEL_Y + state.cursor.y,
    });
  } else if (key === 'tab') {
    state.cursor.active = true;
    state.cursor.side = state.cursor.side === 'left' ? 'right' : 'left';
  }
}

bindInput(canvas, {
  isMirror: () => state.mirror,
  hover: (hit) => { state.hover = hit; },
  mark,
  key: onKey,
});

el('btn-hint').addEventListener('click', useHint);
el('btn-lens').addEventListener('click', () => onKey('z', false));
el('btn-pause').addEventListener('click', togglePause);
el('btn-menu').addEventListener('click', showMenu);
el('btn-mute').addEventListener('click', () => onKey('m', false));

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.playing && !state.paused && Number.isFinite(state.secondsLeft)) {
    state.secondsLeft -= dt;
    const whole = Math.ceil(state.secondsLeft);
    if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      sound.tick();
    }
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      updateHud();
      timeOut();
    } else {
      updateHud();
    }
  }
  state.effects = state.effects.filter((e) => now - e.at < 1500);
  if (state.page) drawBoard(ctx, state, now);
  requestAnimationFrame(frame);
}

function bootShot() {
  state.mode = shot.mode;
  state.difficulty = shot.difficulty;
  state.sceneIndex = shot.sceneIndex;
  state.score = shot.score;
  state.ink = shot.ink;
  startPage({ seed: shot.seed, secondsLeft: shot.secondsLeft, echo: shot.sceneIndex === 7 });
  state.score = shot.score;
  state.ink = shot.ink;
  const now = performance.now();
  let toFind = shot.preFound;
  for (const diff of state.page.differences) {
    if (toFind <= 0) break;
    if (diff.echo && shot.sceneIndex !== 7) continue;
    diff.found = true;
    diff.foundAt = now - 900;
    toFind -= 1;
  }
  state.lens = Boolean(shot.lens);
  if (shot.lens) {
    const target = state.page.differences.find((d) => !d.found) || state.page.differences[0];
    state.hover = {
      side: 'right',
      x: target.x,
      y: target.y,
      canvasX: RIGHT_X + target.x,
      canvasY: PANEL_Y + target.y,
    };
  }
  if (shot.hint) {
    const target = state.page.differences.find((d) => !d.found && !d.echo);
    if (target) {
      const qw = PANEL_W / 2;
      const qh = PANEL_H / 2;
      state.hintQuadrant = { x: target.x < qw ? 0 : qw, y: target.y < qh ? 0 : qh, w: qw, h: qh };
      state.hintUntil = now + 60000;
    }
  }
  setMessage(shot.message);
  updateHud();
  renderChips();
  if (shot.finish) {
    state.playing = false;
    showOverlay(
      'Page sealed — ★★★',
      '<b>Clockwork Library</b> is entered in the ledger. Score <b>1180</b>, 0 ink blots, 0:58 to spare. ' +
      'The next page leans toward <b>detail</b> and <b>shifted</b> changes — your blind spots — and prints mastered kinds finer.',
      [
        { label: 'Next page: Desert Observatory', primary: true, run: () => { state.sceneIndex = 3; startPage(); } },
        { label: 'Reprint this page', run: () => startPage() },
        { label: 'Pages & Modes', run: showMenu },
      ],
      true,
    );
  } else {
    state.playing = false;
  }
}

if (shot) {
  bootShot();
} else {
  state.sceneIndex = 0;
  startPage();
  showMenu();
}
requestAnimationFrame(frame);
