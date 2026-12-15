// The Ledger of Vanished Things: twelve illustrated pages, nine kinds of
// change, five ways to hunt. Each page is a pair of near-identical prints
// in a keeper's ledger; the ledger remembers what you found and missed.
export const PANEL_W = 596;
export const PANEL_H = 548;

export const DIFFERENCE_KINDS = [
  { id: 'vanish', label: 'Vanished', glyph: '∅', note: 'gone from the second print' },
  { id: 'recolor', label: 'Recoloured', glyph: '◐', note: 'same shape, new ink' },
  { id: 'resize', label: 'Resized', glyph: '⤢', note: 'grown or shrunk' },
  { id: 'shift', label: 'Shifted', glyph: '⇥', note: 'moved from its place' },
  { id: 'detail', label: 'Detail', glyph: '✦', note: 'a stripe, dot or star changed' },
  { id: 'flip', label: 'Flipped', glyph: '⇋', note: 'mirrored left to right' },
  { id: 'twin', label: 'Twinned', glyph: '⚭', note: 'a small copy appeared' },
  { id: 'tilt', label: 'Tilted', glyph: '∠', note: 'leaning at a new angle' },
  { id: 'glow', label: 'Lit / Dark', glyph: '☼', note: 'its light switched' },
];

export const MODES = [
  { id: 'campaign', label: 'Campaign', note: '12 pages in order, stars kept' },
  { id: 'blitz', label: 'Blitz 90', note: 'endless pages, 90 seconds, finds buy time' },
  { id: 'zen', label: 'Zen Ledger', note: 'no clock, no penalty, just looking' },
  { id: 'mirror', label: 'Mirror Print', note: 'the right page is printed mirrored' },
  { id: 'daily', label: 'Daily Page', note: 'one seeded page, same for everyone today' },
];

export const DIFFICULTIES = [
  { id: 'apprentice', label: 'Apprentice', differences: 5, seconds: 180, subtle: 0.25 },
  { id: 'keeper', label: 'Keeper', differences: 7, seconds: 150, subtle: 0.55 },
  { id: 'archivist', label: 'Archivist', differences: 10, seconds: 120, subtle: 0.85 },
];

// Each scene: sky and ground inks, a backdrop silhouette family, and the
// prop kinds that populate its shelves, shore, stalls or sky.
export const SCENES = [
  { id: 'harbor', title: 'Harbor at First Light', sky: ['#f7c98b', '#f2e3c2'], ground: '#2e6f7e', far: '#7fa8a0', ink: '#274156', palette: ['#c8553d', '#e9b44c', '#588157', '#3d5a80', '#f4f1de'], backdrop: 'sea', props: ['boat', 'lighthouse', 'crate', 'buoy', 'gull', 'barrel', 'lamp', 'flag', 'shell', 'rope'] },
  { id: 'market', title: 'The Night Market', sky: ['#2b2d5c', '#574b90'], ground: '#3a2e4f', far: '#453a6b', ink: '#1d1b33', palette: ['#ee6c4d', '#f2cc8f', '#81b29a', '#e07a5f', '#f4f1de'], backdrop: 'roofs', props: ['lantern', 'stall', 'jar', 'sign', 'bottle', 'fruit', 'lamp', 'flag', 'basket', 'cat'] },
  { id: 'library', title: 'Clockwork Library', sky: ['#e8dcc3', '#d9c39a'], ground: '#6b4f35', far: '#a98a64', ink: '#3e2f23', palette: ['#9b2226', '#005f73', '#ee9b00', '#5f6c37', '#e9d8a6'], backdrop: 'shelves', props: ['book', 'clock', 'globe', 'candle', 'key', 'scroll', 'lamp', 'owl', 'bottle', 'ladder'] },
  { id: 'observatory', title: 'Desert Observatory', sky: ['#1d3557', '#457b9d'], ground: '#c98a5a', far: '#8a5a44', ink: '#14213d', palette: ['#fca311', '#e5e5e5', '#90e0a8', '#ef476f', '#ffd166'], backdrop: 'dunes', props: ['telescope', 'dome', 'cactus', 'star', 'rock', 'lantern', 'moon', 'sign', 'crate', 'owl'] },
  { id: 'reef', title: 'The Coral Ledger', sky: ['#48cae4', '#90e0ef'], ground: '#0077b6', far: '#0096c7', ink: '#023e8a', palette: ['#ff7096', '#ffb703', '#70d6ff', '#ff9770', '#caffbf'], backdrop: 'waves', props: ['fish', 'coral', 'turtle', 'bubble', 'chest', 'shell', 'starfish', 'kelp', 'crab', 'anchor'] },
  { id: 'alpine', title: 'Alpine Village', sky: ['#a8dadc', '#f1faee'], ground: '#e8f1f2', far: '#7fb3b0', ink: '#1d3557', palette: ['#e63946', '#f4a261', '#2a9d8f', '#457b9d', '#ffffff'], backdrop: 'peaks', props: ['cabin', 'pine', 'snowman', 'sled', 'lamp', 'flag', 'barrel', 'bird', 'sign', 'bell'] },
  { id: 'greenhouse', title: 'Rainy Greenhouse', sky: ['#b7e4c7', '#d8f3dc'], ground: '#40916c', far: '#74c69d', ink: '#1b4332', palette: ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#f78c6b'], backdrop: 'panes', props: ['flower', 'pot', 'mushroom', 'butterfly', 'can', 'leaf', 'jar', 'bee', 'sign', 'snail'] },
  { id: 'circus', title: 'Circus at Dusk', sky: ['#5a189a', '#ff8500'], ground: '#3c096c', far: '#7b2cbf', ink: '#240046', palette: ['#ffcf56', '#ef476f', '#06d6a0', '#4cc9f0', '#f72585'], backdrop: 'tents', props: ['tent', 'wheel', 'balloon', 'flag', 'caravan', 'lamp', 'star', 'drum', 'hat', 'cat'] },
  { id: 'sakura', title: 'Sakura Temple', sky: ['#ffe5ec', '#fff0f3'], ground: '#95b8a2', far: '#c9ada7', ink: '#5e503f', palette: ['#c9184a', '#ff8fa3', '#588157', '#e9c46a', '#ffffff'], backdrop: 'hills', props: ['pagoda', 'torii', 'lantern', 'tree', 'petal', 'stone', 'lamp', 'bird', 'sign', 'koi'] },
  { id: 'trainyard', title: 'Steam Train Yard', sky: ['#f4a261', '#e9c46a'], ground: '#606c38', far: '#8a8b6c', ink: '#283618', palette: ['#bc4749', '#386641', '#f2cc8f', '#3d5a80', '#dda15e'], backdrop: 'roofs', props: ['loco', 'wagon', 'signal', 'crate', 'barrel', 'lamp', 'flag', 'clock', 'sign', 'wheel'] },
  { id: 'bakery', title: 'The Midnight Bakery', sky: ['#ffe8d6', '#ffd7ba'], ground: '#9c6644', far: '#c08a5e', ink: '#5c3d2e', palette: ['#e76f51', '#f4a261', '#e9c46a', '#bc6c25', '#fefae0'], backdrop: 'shelves', props: ['cake', 'jar', 'bottle', 'sign', 'lamp', 'fruit', 'basket', 'cat', 'clock', 'candle'] },
  { id: 'farm', title: 'Moonlit Farm', sky: ['#22223b', '#4a4e69'], ground: '#3f5a36', far: '#5a7052', ink: '#16162a', palette: ['#f2e9e4', '#c9ada7', '#e9c46a', '#9a8c98', '#ffffff'], backdrop: 'hills', props: ['barn', 'windmill', 'hay', 'fence', 'moon', 'star', 'owl', 'barrel', 'lamp', 'flower'] },
];

export const SCORE = { find: 100, swiftBonus: 60, echo: 150, misclickSeconds: 5, hintSeconds: 10, hintInk: 2, inkPerStreak: 3 };
