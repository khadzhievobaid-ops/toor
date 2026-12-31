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
    const last = n.history[n.history.length - 1]; let who = 0; if (last) who = last.q >= 0 ? last.q : (last.m >= 0 ? last.m : 0); /* right of whoever took Q♠ in the previous round */
    lead = (who + 1) % 4;
  }
  n.turn = lead;
}

function startRound(n) {
  n.round += 1; n.hands = deal(); n.trick = []; n.taken = [0, 0, 0, 0]; n.tricks = [0, 0, 0, 0];
  n.last = null; n.qs = -1; n.reveal = null; n.swap = null; n.sw = null; n.phase = 'play'; n.slamUsed = [0, 0, 0, 0]; n.slam = null; n.vd = null;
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

// The card given back for the Q♠ may not be the player's only card of its suit (rule of 31 Dec 2026).
// If every suit but spades is a single card, a spade is left: the receiver always has several.
function canGive(h, c) { return c !== 'QS' && h.includes(c) && h.filter(x => suit(x) === suit(c)).length >= 2; }

function doSwap(n, c) {
  if (n.phase !== 'swap' || !n.swap) return false;
  const { from, to } = n.swap;
  if (!canGive(n.hands[to], c)) return false;
  n.hands[to] = n.hands[to].filter(x => x !== c);
  n.hands[from] = sortH([...n.hands[from], c]);
  n.sw = { from, to, c, r: n.round, ts: Date.now() }; // the finished exchange, shown to everybody for some seconds
  n.swap = null; n.phase = 'play'; setLead(n);
  return true;
}

function legal(n, seat, c) {
  const h = n.hands[seat];
  if (!h || !h.includes(c)) return false;
  if (c === 'JC' && n.tricks.every(t => t === 0) && n.trick.length && suit(n.trick[0].c) === 'C' &&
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
  if (n.trick.length && suit(c) !== suit(n.trick[0].c)) { if (!Array.isArray(n.vd)) n.vd = [0, 1, 2, 3].map(() => [0, 0, 0, 0]); n.vd[seat][SUITS.indexOf(suit(n.trick[0].c))] = 1; } // everyone saw this suit is empty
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

// ---- Bot ----
// The bot knows only what a player can know: its own hand, the cards on the table, which cards
// are still out (counted, never whose they are) and who has shown an empty suit.
// It deals the unknown cards at random many times, plays each deal to the end and keeps the best card.
const BOT_MS = 40, BOT_DEALS = 160;
const id = c => SUITS.indexOf(suit(c)) * 13 + rv(c);          // C 0-12, D 13-25, S 26-38, H 39-51
const P = Array.from({ length: 52 }, (_, x) => (x >= 39 ? 1 : x === 21 ? 3 : x === 9 ? 5 : x === 36 ? 9 : 0));
const X_JC = 9, X_QS = 36;
const su = x => (x / 13) | 0;

// Quick sensible move, used while playing the imagined deals to the end.
function quick(hand, trick, left, first) {
  if (!trick.length) {
    let best = -1, bs = 1e9; const len = [0, 0, 0, 0]; for (const x of hand) len[su(x)]++;
    for (const x of hand) {
      const s = su(x), r = x % 13; let lo = 0, hi = 0;
      for (let k = s * 13; k < s * 13 + 13; k++) if (left[k] && !hand.includes(k)) { if (k < x) lo++; else if (k > x) hi++; }
      const out = lo + hi; let risk = s === 3 ? 3 : 1.2;
      if (s === 2 && left[X_QS] && !hand.includes(X_QS)) risk = r > 10 ? 9 : 0;
      if (out < 5) risk += 2;
      let v = (out ? lo / out : 1) * risk + P[x] * (out ? 0.8 : 1) - r * 0.06;
      if (!out) v += 4;                                                   // last card of its suit: it always takes the trick
      if (s !== 3 && len[s] < 3) v -= (3 - len[s]) * 0.5;                // empty the short suit
      if (v < bs) { bs = v; best = x; }
    }
    return best;
  }
  const s = su(trick[0]); let top = -1, sum = 0;
  for (const x of trick) { sum += P[x]; if (su(x) === s && x > top) top = x; }
  let under = -1, underP = -1, hiSafe = -1, lo = -1, any = false;
  for (const x of hand) if (su(x) === s) {
    if (first && s === 0 && x === X_JC && hand.some(y => y !== x && su(y) === 0)) continue;
    any = true;
    if (x < top) { if (x > under) under = x; if (P[x] > (underP < 0 ? 1 : P[underP])) underP = x; }
    if (!P[x] && x > hiSafe) hiSafe = x;
    if (lo < 0 || (P[x] ? 1 : 0) < (P[lo] ? 1 : 0) || (!P[x] === !P[lo] && x < lo)) lo = x;   // a card without points first
  }
  if (!any) {
    const clean = first && s === 0 && hand.some(y => !P[y]);
    let best = -1, bs = -1e9;
    for (const x of hand) {
      if (clean && P[x]) continue;
      const r = x % 13, q = su(x);
      const v = P[x] * 10 + r + (q === 3 ? r * 0.8 : 0) + (q === 2 && r > 10 && left[X_QS] ? 25 : 0);
      if (v > bs) { bs = v; best = x; }
    }
    return best;
  }
  const last = trick.length === 3;
  if (underP >= 0 && (last || under === underP)) return underP;
  if (last && under < 0 && s === 3) return Math.max(...hand.filter(x => su(x) === 3));       // must take it: the biggest heart goes
  if (last) return sum === 0 ? (hiSafe >= 0 ? hiSafe : lo) : (under >= 0 ? under : (hiSafe >= 0 ? hiSafe : lo));
  if (under >= 0) return under;
  if (!sum && s !== 3 && hiSafe >= 0) {
    let out = 0; for (let k = s * 13; k < s * 13 + 13; k++) if (left[k] && !hand.includes(k)) out++;
    if (out >= 7 && !(s === 2 && left[X_QS])) return hiSafe;
  }
  return lo;
}

// The move of a player who collects everything for -30.
function collect(hand, trick, left, first) {
  if (!trick.length) {                                                  // lead the card that is hardest to beat, from the longest suit
    let best = -1, bs = -1e9; const len = [0, 0, 0, 0]; for (const x of hand) len[su(x)]++;
    for (const x of hand) {
      let hi = 0; for (let k = x + 1; k < su(x) * 13 + 13; k++) if (left[k] && !hand.includes(k)) hi++;
      const v = -hi * 10 + len[su(x)];
      if (v > bs) { bs = v; best = x; }
    }
    return best;
  }
  const s = su(trick[0]), same = hand.filter(x => su(x) === s);
  if (same.length) {
    let top = -1, sum = 0; for (const x of trick) { sum += P[x]; if (su(x) === s && x > top) top = x; }
    const over = same.filter(x => x > top), last = trick.length === 3;
    if (over.length) return last ? Math.min(...over) : Math.max(...over);
    return same.reduce((a, x) => ((P[x] > 0) - (P[a] > 0) || x - a) < 0 ? x : a);
  }
  return hand.reduce((a, x) => ((P[x] > 0) - (P[a] > 0) || x % 13 - a % 13) < 0 ? x : a);   // throw small cards without points
}

// Plays one imagined deal to the end and returns how good the round is for "me" (higher is better).
// w: how much the points of every other player matter to the bot (the leaders of the game matter most).
function finish(hands, trick, turn, taken, tricks, qs, zeros, left, me, firstCard, w4, exact, grab) {
  if (exact) {
    const hd = hands[turn]; hd.splice(hd.indexOf(firstCard), 1);
    return endgame(hands, trick, turn, firstCard, taken, qs, zeros, w4)[me];
  }
  let c = firstCard, lead = (turn - trick.length + 4) % 4;
  for (;;) {
    if (c < 0) c = grab && turn === me && !taken.some((v, i) => v && i !== me) ? collect(hands[turn], trick, left, !tricks) : quick(hands[turn], trick, left, !tricks);
    const hd = hands[turn]; hd.splice(hd.indexOf(c), 1); left[c] = 0; trick.push(c); c = -1; turn = (turn + 1) % 4;
    if (trick.length < 4) continue;
    let w = 0, sum = 0; const s = su(trick[0]);
    for (let i = 0; i < 4; i++) { sum += P[trick[i]]; if (su(trick[i]) === s && trick[i] > trick[w]) w = i; }
    w = (lead + w) % 4; taken[w] += sum; tricks++; if (trick.includes(X_QS)) qs = w;
    trick = []; turn = lead = w;
    if (!hands[0].length && !hands[1].length && !hands[2].length && !hands[3].length) break;
  }
  const r = scoreRound({ taken, qs, zeros: [...zeros] });
  return worth(r.p, me, w4);
}

function worth(p, me, w4) {
  let o = 0, t = 0; for (let i = 0; i < 4; i++) if (i !== me) { o += p[i] * w4[i]; t += w4[i]; }
  return o / t - p[me];
}

// The last three tricks are calculated to the end: every player picks what is best for himself.
function endgame(hands, trick, seat, c, taken, qs, zeros, w4) {
  trick = [...trick, c]; let next = (seat + 1) % 4;
  if (trick.length === 4) {
    const lead = next, s = su(trick[0]); let w = 0, sum = 0;
    for (let i = 0; i < 4; i++) { sum += P[trick[i]]; if (su(trick[i]) === s && trick[i] > trick[w]) w = i; }
    next = (lead + w) % 4;
    if (sum) { taken = [...taken]; taken[next] += sum; }
    if (trick.includes(X_QS)) qs = next;
    trick = [];
    if (!hands[next].length) {
      const r = scoreRound({ taken, qs, zeros: [...zeros] });
      return [0, 1, 2, 3].map(i => worth(r.p, i, w4));
    }
  }
  const hd = hands[next]; let can = hd;
  if (trick.length) { const f = hd.filter(x => su(x) === su(trick[0])); if (f.length) can = f; }
  let best = null;
  for (const x of can) {
    const hs = [...hands]; hs[next] = hd.filter(y => y !== x);
    const v = endgame(hs, trick, next, x, taken, qs, zeros, w4);
    if (!best || v[next] > best[next]) best = v;
  }
  return best;
}

// Deals the unknown cards to the other three, respecting suits they are known to have run out of.
function guess(pool, need, voids) {
  for (let t = 0; t < 12; t++) {
    const out = [[], [], [], []], room = [...need];
    const cs = pool.map(x => [x, [0, 1, 2, 3].filter(i => need[i] && !voids[i][su(x)]).length + Math.random() * 0.9]).sort((a, b) => a[1] - b[1]);
    let ok = true;
    for (const [x] of cs) {
      let tot = 0; for (let i = 0; i < 4; i++) if (room[i] && !voids[i][su(x)]) tot += room[i];
      if (!tot) { ok = false; break; }
      let r = Math.random() * tot, i = 0;
      for (; i < 4; i++) if (room[i] && !voids[i][su(x)]) { r -= room[i]; if (r < 0) break; }
      if (i > 3) { ok = false; break; }
      out[i].push(x); room[i]--;
    }
    if (ok) return out;
  }
  return null;
}

// Is -30 a real chance? Checked only while nobody else has a point and the hand is strong.
const ALL_NEED = 14;
function tryAll(n, seat, h, table) {
  if (n.taken.some((v, i) => v && i !== seat)) return null;
  const mine = n.hands[seat].map(id), got = n.taken[seat];
  if (got < 6 && mine.filter(x => x % 13 >= 10).length * 13 < mine.length * 5) return null;
  const need = [0, 1, 2, 3].map(i => (i === seat ? 0 : n.hands[i].length)), pool = [];
  for (let i = 0; i < 4; i++) if (i !== seat) for (const c of n.hands[i]) pool.push(id(c));
  pool.sort((a, b) => a - b);
  const none = [0, 0, 0, 0], voids = [0, 1, 2, 3].map(i => (n.vd || [])[i] || none), left0 = new Uint8Array(52);
  for (const x of mine) left0[x] = 1; for (const x of pool) left0[x] = 1;
  const ids = h.map(id), a = ids.map(() => 0), b = ids.map(() => 0), w4 = [1, 1, 1, 1], done = n.tricks.reduce((x, y) => x + y, 0);
  const t0 = Date.now(); let d = 0;
  while (d < 40 && (d < 4 || Date.now() - t0 < 20)) {
    const g = guess(pool, need, voids); if (!g) return null;
    for (let k = 0; k < ids.length; k++) for (const grab of [0, 1]) {
      const hands = g.map((x, i) => (i === seat ? [...mine] : [...x]));
      (grab ? b : a)[k] += finish(hands, [...table], seat, [...n.taken], done, n.qs, n.zeros, left0.slice(), seat, ids[k], w4, false, grab);
    }
    d++;
  }
  const A = Math.max(...a) / d, B = Math.max(...b) / d;
  return B > A + ALL_NEED ? h[b.indexOf(Math.max(...b))] : null;      // the others defend better than imagined, so ask for a clear gain
}

function botPick(n, seat) {
  const h = n.hands[seat].filter(c => legal(n, seat, c));
  if (h.length < 2) return h[0];
  const table = n.trick.map(p => id(p.c));
  const led = table.length ? su(table[0]) : -1;
  const sum = table.reduce((a, x) => a + P[x], 0);
  let opts = h;
  const go = tryAll(n, seat, h, table); if (go) return go;
  // Last to play and no points on the table.
  if (table.length === 3 && !sum && h.some(c => su(id(c)) === led)) {
    const top = Math.max(...table.filter(x => su(x) === led));
    const give = h.filter(c => pts(c) && id(c) < top).sort((a, b) => pts(b) - pts(a));
    if (give.length) return give[0];                                  // somebody else pays for it
    const free = h.filter(c => !pts(c)).sort((a, b) => rv(b) - rv(a));
    if (free.length) return free[0];                                  // free trick: get rid of the biggest card
  }
  // Has none of this suit: Q♠ goes away at once (unless the bot itself is collecting everything).
  const all = n.taken[seat] >= 12 && n.taken.every((v, i) => i === seat || !v);
  if (table.length && !all && h.includes('QS') && su(X_QS) !== led) return 'QS';
  // Somebody holds every point so far and is heading for -30.
  const who = n.taken.findIndex(v => v > 0), shoot = who >= 0 && who !== seat && n.taken[who] >= 10 && n.taken.every((v, i) => i === who || !v);
  const danger = shoot && n.taken[who] >= 14;
  const now = table.length ? n.trick.reduce((a, p) => (suit(p.c) === suit(n.trick[0].c) && rv(p.c) > rv(a.c) ? p : a)).s : -1;   // who is taking this trick now
  if (shoot && n.taken[who] >= 16 && table.length === 3 && sum && now === who) {       // last to play: take a cheap trick and break it
    const top = Math.max(...table.filter(x => su(x) === led));
    const win = h.filter(c => su(id(c)) === led && id(c) > top && sum + pts(c) <= 7).sort((a, b) => pts(a) - pts(b) || rv(b) - rv(a));
    if (win.length) return win[0];
  }
  // Must take the trick or go above: never with J♣, 10♦ or Q♠ while a card without points can do it.
  if (table.length) {
    const top = Math.max(...table.filter(x => su(x) === led));
    if (h.some(c => su(id(c)) === led && !pts(c))) {
      const o = h.filter(c => !(pts(c) && id(c) > top));
      if (o.length) opts = o;
      if (opts.length === 1) return opts[0];
    }
  }
  // Fixed card sense (not while somebody, or the bot itself, is collecting everything for -30).
  if (!all && (!danger || (table.length === 3 && now !== who))) {
    const others = []; for (let i = 0; i < 4; i++) if (i !== seat) for (const c of n.hands[i]) others.push(id(c));
    const biggest = cs => cs.reduce((a, c) => (id(c) > id(a) ? c : a));
    if (!table.length) {
      // Only this bot still has the suit: leading it takes the trick for sure and the others drop their points on it.
      if (others.some(x => P[x])) {
        const o = opts.filter(c => others.some(x => su(x) === su(id(c))));
        if (o.some(c => pts(c) < 2)) opts = o;
      }
      // Q♠ is with another player: never open with K♠ or A♠, open with the biggest spade below Q♠ and keep the small ones.
      if (others.includes(X_QS)) {
        const o = opts.filter(c => !(su(id(c)) === 2 && id(c) > X_QS));
        if (o.some(c => pts(c) < 2)) opts = o;
        const low = opts.filter(c => su(id(c)) === 2 && id(c) < X_QS);
        if (low.length > 1 && !(n.vd || []).some((v, i) => i !== seat && v[2])) { const b = biggest(low); opts = opts.filter(c => !low.includes(c) || c === b); }
      }
    } else if (h.some(c => su(id(c)) === led)) {
      // These cards lose the trick for sure: give the points away, otherwise let the biggest one go.
      const top = Math.max(...table.filter(x => su(x) === led)), under = opts.filter(c => id(c) < top);
      const gift = under.filter(c => pts(c) > 1);
      if (gift.length) return gift[0];
      if (table.length === 3) return biggest(under.length ? under : opts);      // last to play: never take points without need; if it must take, the biggest card goes
      if (under.length > 1) { const b = biggest(under); opts = opts.filter(c => !under.includes(c) || c === b); }
    } else {
      // Has none of this suit: from every suit only the biggest card (or J♣, 10♦) may go, the small ones stay.
      opts = opts.filter(c => pts(c) > 1 || !opts.some(d => su(id(d)) === su(id(c)) && pts(d) < 2 && id(d) > id(c)));
    }
    if (opts.length === 1) return opts[0];
  }
  const mine = n.hands[seat].map(id), need = [0, 1, 2, 3].map(i => (i === seat ? 0 : n.hands[i].length));
  const pool = []; for (let i = 0; i < 4; i++) if (i !== seat) for (const c of n.hands[i]) pool.push(id(c));
  pool.sort((a, b) => a - b);                                         // which cards are out, not who holds them
  const vd = n.vd || [], voids = [0, 1, 2, 3].map(i => vd[i] || [0, 0, 0, 0]);
  const left0 = new Uint8Array(52); for (const x of mine) left0[x] = 1; for (const x of pool) left0[x] = 1;
  const done = n.tricks.reduce((a, b) => a + b, 0), ids = opts.map(id), score = ids.map(() => 0);
  const low = Math.min(...n.totals.filter((_, i) => i !== seat)), span = 30 + 15 * Math.max(0, 13 - n.round);
  const w4 = n.totals.map(v => Math.exp((low - v) / span)), exact = mine.length <= 3 && done > 0;
  const t0 = Date.now(); let deals = 0;
  while (deals < BOT_DEALS && (deals < 4 || Date.now() - t0 < BOT_MS)) {
    const g = guess(pool, need, voids) || guess(pool, need, [0, 1, 2, 3].map(() => [0, 0, 0, 0]));
    if (!g) break;
    for (let k = 0; k < ids.length; k++) {
      const hands = g.map((x, i) => (i === seat ? [...mine] : [...x]));
      score[k] += finish(hands, [...table], seat, [...n.taken], done, n.qs, n.zeros, left0.slice(), seat, ids[k], w4, exact);
    }
    deals++;
  }
  let best = 0;
  // About equal: let go of the bigger card and keep the small one for later.
  const len = [0, 0, 0, 0]; for (const x of mine) len[su(x)]++;
  const bad = mine.some(x => P[x] > 1 || (x > X_QS && x < 39 && left0[X_QS]));       // something to throw away later
  const val = k => {
    const s = su(ids[k]);
    let v = score[k] / Math.max(1, deals) + (pts(opts[k]) || shoot ? 0 : rv(opts[k]) * 0.05);
    if (!table.length && bad && s !== 3 && !P[ids[k]] && len[s] < 3) v += (3 - len[s]) * 0.6;    // finish the short suit, then drop the points
    return v;
  };
  for (let k = 1; k < ids.length; k++) if (val(k) > val(best)) best = k;
  return opts[best];
}

function botSwapPick(n) {
  const h = n.hands[n.swap.to].filter(c => canGive(n.hands[n.swap.to], c));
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
  // everybody knows who has the Q♠ now; the card given for it only the two players
  const w = n.sw, sw = w ? { from: w.from, to: w.to, r: w.r } : null;
  if (w && (seat === w.from || seat === w.to)) sw.c = w.c;
  return { ...n, hands, seats, sw };
}

module.exports = { SUITS, RANKS, suit, rank, rv, pts, sortH, deal, newTable, resetGame, startRound, canGive, doSwap, legal, play, scoreRound, botPick, botSwapPick, actor, viewFor };
