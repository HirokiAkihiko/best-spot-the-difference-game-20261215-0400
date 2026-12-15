// Screenshot staging: ?shot=cover|play|mirror|ledger opens a fixed page
// mid-hunt so the entry's screenshots are real renders of the game itself.
export function shotSetup(search) {
  const params = new URLSearchParams(search);
  const shot = params.get('shot');
  if (!shot) return null;
  const setups = {
    // Cover: Circus at Dusk, four seals stamped, three changes still hiding.
    cover: { sceneIndex: 7, seed: 'cover-circus-7', mode: 'campaign', difficulty: 1, preFound: 4, score: 640, ink: 3, secondsLeft: 96, message: 'Four sealed, three still hiding — the ledger leans toward what you miss.' },
    // Play: Night Market with the lens out and a hint quadrant glowing.
    play: { sceneIndex: 1, seed: 'play-market-3', mode: 'campaign', difficulty: 1, preFound: 2, score: 280, ink: 2, secondsLeft: 121, lens: true, hint: true, message: 'The hint circles a quadrant, never the answer. The lens does the rest.' },
    // Mirror: Sakura Temple printed mirrored on the right.
    mirror: { sceneIndex: 8, seed: 'mirror-sakura-5', mode: 'mirror', difficulty: 1, preFound: 3, score: 470, ink: 3, secondsLeft: 104, message: 'Mirror Print: the second page is flipped — hunt the reflection.' },
    // Ledger: the remembering page itself, after a finished hunt.
    ledger: { sceneIndex: 2, seed: 'ledger-library-9', mode: 'campaign', difficulty: 1, preFound: 7, score: 1180, ink: 4, secondsLeft: 58, finish: true, message: 'Page sealed. The ledger remembers every kind you missed.' },
  };
  return setups[shot] || null;
}
