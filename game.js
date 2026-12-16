'use strict';
// TOOR rules. All game logic runs on the server only.
const crypto = require('crypto');

const SUITS = ['C', 'D', 'S', 'H'];
const RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
const suit = c => c.slice(-1);
const rank = c => c.slice(0, -1);
const rv = c => RANKS.indexOf(rank(c));
const pts = c => (suit(c) === 'H' ? 1 : c === '10D' ? 3 : c === 'JC' ? 5 : c === 'QS' ? 9 : 0);
const sortH = h => [...h].sort((a, b) => SUITS.indexOf(suit(a)) - SUITS.indexOf(suit(b)) || rv(a) - rv(b));

function deal() {
  const d = [];
  for (const s of SUITS) for (const r of RANKS) d.push(r + s);
  for (let i = d.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [d[i], d[j]] = [d[j], d[i]];
  }
  const h = {};
  for (let i = 0; i < 4; i++) h[i] = sortH(d.slice(i * 13, i * 13 + 13));
  return h;
}

function newTable(code, hostId) {
  return {
    v: 1, ts: Date.now(), code, host: hostId,
    seats: [null, null, null, null], phase: 'lobby', round: 0,
    hands: { 0: [], 1: [], 2: [], 3: [] }, trick: [], turn: 0,
    taken: [0, 0, 0, 0], tricks: [0, 0, 0, 0], totals: [0, 0, 0, 0], zeros: [0, 0, 0, 0],
    history: [], last: null, qs: -1, reveal: null, swap: null, turnAt: Date.now()
  };
}

function resetGame(n) {
  n.totals = [0, 0, 0, 0]; n.zeros = [0, 0, 0, 0]; n.history = []; n.round = 0;
}

function setLead(n) {
  let lead;
  if (n.round === 1) {
    const h2 = [0, 1, 2, 3].find(i => n.hands[i].includes('2C'));
    // 2C holder leads, any card
    lead = h2;
  } else {
    let mx = -Infinity, who = 0;
    const last = n.history[n.history.length - 1]; if (last && last.m >= 0) who = last.m; else if (last) { last.p.forEach((t, i) => { if (t > mx) { mx = t; who = i; } }); if (last.q >= 0 && last.p[last.q] === mx) who = last.q; } /* previous round's most points */
    lead = (who + 1) % 4;
  }
  n.turn = lead;
}

function startRound(n) {
  n.round += 1; n.hands = deal(); n.trick = []; n.taken = [0, 0, 0, 0]; n.tricks = [0, 0, 0, 0];
  n.last = null; n.qs = -1; n.reveal = null; n.swap = null; n.phase = 'play';
  const h = [0, 1, 2, 3].find(i => n.hands[i].includes('QS'));
  const sp = i => n.hands[i].filter(c => suit(c) === 'S').length;
  if (sp(h) === 1) {
    let t = -1, best = -1;
    for (let k = 1; k < 4; k++) { const i = (h + k) % 4; if (sp(i) > best) { best = sp(i); t = i; } }
    n.hands[h] = n.hands[h].filter(c => c !== 'QS');
    n.hands[t] = sortH([...n.hands[t], 'QS']);
    n.swap = { from: h, to: t }; n.phase = 'swap'; n.turn = t;
    return;
  }
  setLead(n);
}

function doSwap(n, c) {
  if (n.phase !== 'swap' || !n.swap) return false;
  const { from, to } = n.swap;
  if (c === 'QS' || !n.hands[to].includes(c)) return false;
  n.hands[to] = n.hands[to].filter(x => x !== c);
  n.hands[from] = sortH([...n.hands[from], c]);
  n.swap = null; n.phase = 'play'; setLead(n);
  return true;
}

function legal(n, seat, c) {
  const h = n.hands[seat];
  if (!h || !h.includes(c)) return false;
  if (c === 'JC' && n.tricks.every(t => t === 0) && (!n.trick.length || suit(n.trick[0].c) === 'C') &&
      h.filter(x => suit(x) === 'C').length >= 2) return false;
  if (!n.trick.length) return true;
  const led = suit(n.trick[0].c);
  if (suit(c) !== led && h.some(x => suit(x) === led)) return false; if (led === 'C' && suit(c) !== 'C' && n.tricks.every(t => t === 0) && pts(c) > 0 && h.some(x => pts(x) === 0)) return false; return true;
}

function scoreRound(n) {
  const p = [...n.taken], b = [0, 0, 0, 0], q = n.qs;
  if (q >= 0) for (let i = 0; i < 4; i++) if (i !== q && p[i] === 1) { p[i] = 0; p[q] += 1; }
  const moon = p.findIndex(v => v === 30);
  if (moon >= 0) {
    for (let i = 0; i < 4; i++) p[i] = i === moon ? -30 : 30;
    n.zeros = [0, 0, 0, 0];
    return { p, b, m: moon, q };
  }
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) { n.zeros[i] += 1; if (n.zeros[i] % 3 === 0) { p[i] = -10 * (n.zeros[i] / 3); b[i] = 1; } }
    else n.zeros[i] = 0;
  }
  return { p, b, m: -1, q };
}

// Returns true if the card was played.
function play(n, seat, c) {
  if (n.phase !== 'play' || n.turn !== seat || !legal(n, seat, c)) return false;
  n.hands[seat] = n.hands[seat].filter(x => x !== c);
  n.trick.push({ s: seat, c }); n.reveal = null;
  n.turn = (n.turn + 1) % 4;
  if (n.trick.length === 4) {
    const led = suit(n.trick[0].c);
    let w = n.trick[0];
    for (const p of n.trick) if (suit(p.c) === led && rv(p.c) > rv(w.c)) w = p;
    const sum = n.trick.reduce((a, p) => a + pts(p.c), 0);
    n.taken[w.s] += sum; n.tricks[w.s] += 1;
    if (n.trick.some(p => p.c === 'QS')) n.qs = w.s;
    n.last = { plays: n.trick, w: w.s, p: sum };
    n.trick = []; n.turn = w.s;
    if ([0, 1, 2, 3].every(i => n.hands[i].length === 0)) {
      const r = scoreRound(n);
      n.totals = n.totals.map((t, i) => t + r.p[i]);
      n.history.push(r);
      n.phase = n.round >= 13 ? 'over' : 'roundEnd';
    }
  }
  return true;
}

function botPick(n, seat) {
  const h = n.hands[seat].filter(c => legal(n, seat, c));
  if (!n.trick.length) return [...h].sort((a, b) => pts(a) - pts(b) || rv(a) - rv(b))[0];
  const led = suit(n.trick[0].c);
  const same = h.filter(c => suit(c) === led);
  if (!same.length) return [...h].sort((a, b) => pts(b) - pts(a) || rv(b) - rv(a))[0];
  const top = n.trick.filter(p => suit(p.c) === led).reduce((m, p) => Math.max(m, rv(p.c)), -1);
  const under = same.filter(c => rv(c) < top).sort((a, b) => rv(b) - rv(a));
  if (under.length) return under[0];
  if (n.trick.length === 3) {
    const safe = same.filter(c => pts(c) === 0);
    return (safe.length ? safe : same).sort((a, b) => rv(b) - rv(a))[0];
  }
  return same.sort((a, b) => rv(a) - rv(b))[0];
}

function botSwapPick(n) {
  const h = n.hands[n.swap.to].filter(c => c !== 'QS');
  return [...h].sort((a, b) => pts(b) - pts(a) || rv(b) - rv(a))[0];
}

// Who must act now (seat index) or -1.
function actor(n) {
  if (n.phase === 'play') return n.turn;
  if (n.phase === 'swap' && n.swap) return n.swap.to;
  return -1;
}

// The view one seat is allowed to see: other hands become hidden cards.
function viewFor(n, seat) {
  const hands = {};
  for (let i = 0; i < 4; i++) hands[i] = i === seat || n.phase === 'over' ? n.hands[i] : n.hands[i].map(() => 'X');
  const seats = n.seats.map(x => x && { uid: x.uid, name: x.name, bot: !!x.bot, away: !!x.away });
  return { ...n, hands, seats };
}

module.exports = { SUITS, RANKS, suit, rank, rv, pts, sortH, deal, newTable, resetGame, startRound, doSwap, legal, play, scoreRound, botPick, botSwapPick, actor, viewFor };
