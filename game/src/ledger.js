// The remembering ledger: it tallies every kind of change you found,
// missed, or needed a hint for, across pages and visits. The next page
// leans toward the kinds you miss, sharpens the kinds you have mastered
// (smaller shifts, closer colours), and brings missed changes back as
// faint echo entries worth bonus time.
import { DIFFERENCE_KINDS } from './config.js';

const STORE_KEY = 'ledger-of-vanished-things-v1';

function blankKinds() {
  const kinds = {};
  for (const kind of DIFFERENCE_KINDS) kinds[kind.id] = { found: 0, missed: 0, hinted: 0, swift: 0 };
  return kinds;
}

export function freshLedger() {
  return {
    kinds: blankKinds(),
    pagesDone: 0,
    stars: {},
    bestScore: 0,
    echoesCaught: 0,
    pendingEchoes: [],
    streakBest: 0,
  };
}

export function loadLedger() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return freshLedger();
    const parsed = JSON.parse(raw);
    const ledger = freshLedger();
    for (const kind of DIFFERENCE_KINDS) {
      if (parsed.kinds && parsed.kinds[kind.id]) Object.assign(ledger.kinds[kind.id], parsed.kinds[kind.id]);
    }
    ledger.pagesDone = parsed.pagesDone | 0;
    ledger.stars = parsed.stars || {};
    ledger.bestScore = parsed.bestScore | 0;
    ledger.echoesCaught = parsed.echoesCaught | 0;
    ledger.pendingEchoes = Array.isArray(parsed.pendingEchoes) ? parsed.pendingEchoes.slice(0, 3) : [];
    ledger.streakBest = parsed.streakBest | 0;
    return ledger;
  } catch {
    return freshLedger();
  }
}

export function saveLedger(ledger) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(ledger));
  } catch {
    // A private window may refuse storage; the ledger still works in memory.
  }
}

// How strongly the next page should favour each kind of change.
export function kindWeights(ledger) {
  return DIFFERENCE_KINDS.map((kind) => {
    const tally = ledger.kinds[kind.id];
    const seen = tally.found + tally.missed;
    const missRate = seen ? tally.missed / seen : 0.35;
    return { value: kind.id, weight: 0.55 + missRate * 2.1 + tally.hinted * 0.12 };
  });
}

// Mastered kinds (found swiftly three times) are printed more subtly;
// kinds you keep missing stay bold so the lesson is fair.
export function subtletyFor(ledger, kindId, base) {
  const tally = ledger.kinds[kindId];
  if (tally.swift >= 3 && tally.missed === 0) return Math.min(1, base + 0.3);
  if (tally.missed >= 2) return Math.max(0.05, base - 0.25);
  return base;
}

export function ledgerVerdict(ledger, kindId) {
  const tally = ledger.kinds[kindId];
  if (tally.swift >= 3 && tally.missed === 0) return 'mastered · printed finer';
  if (tally.missed >= 2) return 'leans in · appears oftener';
  if (tally.found + tally.missed === 0) return 'not yet met';
  return 'learning';
}

export function recordFind(ledger, kindId, swift) {
  ledger.kinds[kindId].found += 1;
  if (swift) ledger.kinds[kindId].swift += 1;
}

export function recordMiss(ledger, kindId, sceneTitle) {
  ledger.kinds[kindId].missed += 1;
  ledger.pendingEchoes.push({ kindId, from: sceneTitle });
  ledger.pendingEchoes = ledger.pendingEchoes.slice(-3);
}

export function recordHint(ledger, kindId) {
  ledger.kinds[kindId].hinted += 1;
}

export function takeEchoes(ledger) {
  const echoes = ledger.pendingEchoes.slice(0, 2);
  ledger.pendingEchoes = ledger.pendingEchoes.slice(echoes.length);
  return echoes;
}
