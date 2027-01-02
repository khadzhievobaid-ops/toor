'use strict';
// TOOR game server: web page, accounts, tables, live updates, chat, Telegram bot.
// No outside packages: only Node.js (version 20 or newer).
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const G = require('./game');

// ---------- settings ----------
loadEnv(path.join(__dirname, '.env'));
const T = require('./texts');
const PORT = +process.env.PORT || 3000;
const SITE = process.env.SITE_URL || 'https://xokogames.com';
const BOT_TOKEN = process.env.TELEGRAM_TOKEN || '';
let BOT_NAME = process.env.TELEGRAM_BOT || 'xokogames_bot'; // the real name comes from Telegram (botName)
const phFile = (u, n) => path.join(path.join(process.env.DATA_DIR || path.join(__dirname, 'data'), 'avatars'), String(u.id).replace(/[^A-Za-z0-9_-]/g, '') + '_' + n + '.jpg');
const DATA = process.env.DATA_DIR || path.join(__dirname, 'data'); const AVDIR = path.join(DATA, 'avatars'); try { require('fs').mkdirSync(AVDIR, { recursive: true }); } catch (e) { /* ignore */ }
const PUB = fs.existsSync(path.join(__dirname, 'public', 'index.html')) ? path.join(__dirname, 'public') : __dirname;
const SOON = false; const SOON_HASH = '219b00d86d57ed98adcd0725171420de420397476f5e7303e02c3490d9dbde99'; const SOON_HTML = `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>TOOR — скоро · coming soon</title><meta name="description" content="TOOR — карточная игра онлайн для 4 игроков. Скоро! Free online card game for 4 players. Coming soon."><link rel="icon" href="/favicon.ico?v=4" sizes="any"><link rel="icon" type="image/png" href="/icon-192.png?v=4"><link rel="apple-touch-icon" href="/apple-touch-icon.png?v=4"><meta property="og:type" content="website"><meta property="og:url" content="https://xokogames.com/"><meta property="og:title" content="TOOR card game"><meta property="og:description" content="Карточная игра онлайн для 4 игроков · Free online card game for 4 players"><meta property="og:image" content="https://xokogames.com/round-preview.jpg?v=4"><meta name="twitter:card" content="summary_large_image"><style>*{box-sizing:border-box}html,body{height:100%;margin:0}body{display:flex;align-items:center;justify-content:center;background:#3be86c;color:#0b3d22;font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;text-align:center;padding:24px}.box{max-width:520px}.logo{width:132px;height:132px;border-radius:30px;box-shadow:0 10px 40px rgba(0,0,0,.45);display:block;margin:0 auto 26px}.word{font:900 76px Arial,sans-serif;letter-spacing:-3px;color:#fff;margin-bottom:10px;text-shadow:0 6px 24px rgba(0,0,0,.4)}.word em{color:#ff4d5e;font-style:normal}.suits{font-size:26px;letter-spacing:10px;margin-bottom:18px;color:#000}.suits .r{color:#fa0202}h1{font-size:44px;margin:0 0 6px;letter-spacing:1px;color:#000}h2{font-size:26px;margin:0 0 22px;font-weight:600;color:#0b3d22}p{margin:6px 0;font-size:17px;line-height:1.45;color:#0b3d22}.sep{width:60px;height:2px;background:rgba(0,0,0,.25);margin:22px auto}small{display:block;margin-top:30px;color:#11502c;font-size:13px}</style></head><body><div class="box"><img src="/splash-logo.webp" alt="TOOR" style="width:min(78vw,380px);display:block;margin:0 auto 16px"><div class="suits">♠ <span class="r">♥</span> ♣ <span class="r">♦</span></div><h1>Скоро</h1><h2>Coming soon</h2><p>Мы готовим TOOR — семейную карточную игру онлайн для 4 игроков.</p><div class="sep"></div><p>We are getting TOOR ready — a family card game online for 4 players.</p><small>xokogames.com</small></div></body></html>`; const FILES = ['index.html', 'bday-card-ru.jpg', 'bday-card-en.jpg', 'bday-top-ru.jpg', 'bday-top-en.jpg', 'bday-end-ru.jpg', 'bday-end-en.jpg', 'tg-bday-ru.png', 'tg-bday-en.png', 'tg-card-acc-ru.png', 'tg-card-acc-en.png', 'tg-card-fb-ru.png', 'tg-card-fb-en.png', 'tg-card-pw-ru.png', 'tg-card-pw-en.png', 'tg-card-bday-ru.png', 'tg-card-bday-en.png', 'tg-card-code-ru.png', 'tg-card-code-en.png', 'tg-card-alert-ru.png', 'tg-card-alert-en.png', 'tg-card-day-ru.png', 'tg-card-day-en.png', 'xoko.html', 'mail-facebook.png', 'mail-logo.png', 'tg-reset-ru.png', 'tg-reset-en.png', 'tg-hello-ru.png', 'tg-hello-en.png', 'tg-code-ru.png', 'tg-code-en.png', 'tg-in-ru.png', 'tg-in-en.png', 'tg-ok-ru.png', 'tg-ok-en.png', 'tg-tgchg-ru.png', 'tg-tgchg-en.png', 'tg-tgok-ru.png', 'tg-tgok-en.png', 'tg-answer-ru.png', 'tg-answer-en.png', 'mail-telegram.png', 'mail-vk.png', 'mail-instagram.png', 'xoko-icon-192.png', 'xoko-apple-touch-icon.png', 'xoko-favicon-64.png', 'xoko-link-preview.png', 'manifest.webmanifest', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.jpg', 'icon-192.jpg', 'icon-512.jpg', 'round-preview.jpg', 'rules-en.html', 'rules-ru.html', 'splash-10d.webp', 'splash-qs.webp', 'splash-jc.webp', 'splash-toor.webp', 'splash-2c.webp', 'favicon.ico', 'splash-logo.webp', 'deck-01.webp', 'deck-02.webp', 'deck-04.webp', 'deck-06.webp', 'deck-07.webp', 'deck-08.webp', 'deck-09.webp', 'deck-10.webp', 'TOOR-Rules-en.pdf', 'TOOR-Rules-ru.pdf', 'xs-1125x2436.png', 'xs-1136x640.png', 'xs-1170x2532.png', 'xs-1179x2556.png', 'xs-1206x2622.png', 'xs-1242x2208.png', 'xs-1242x2688.png', 'xs-1284x2778.png', 'xs-1290x2796.png', 'xs-1320x2868.png', 'xs-1334x750.png', 'xs-1792x828.png', 'xs-2208x1242.png', 'xs-2436x1125.png', 'xs-2532x1170.png', 'xs-2556x1179.png', 'xs-2622x1206.png', 'xs-2688x1242.png', 'xs-2778x1284.png', 'xs-2796x1290.png', 'xs-2868x1320.png', 'xs-640x1136.png', 'xs-750x1334.png', 'xs-828x1792.png'];
const GUEST_KEEP_DAYS = 30; // a guest (played or not) is deleted after so many days without a visit
const GUEST_DAYS = 30; const GUEST_FREE_DAYS = 10; // days 1-10 free of any alert; day 11-30 a countdown alert; after 30 days: confirm to keep playing
const AWAY_MS = 30000;          // offline player: bot plays after this
const SLOW_MS = 90000;          // online player who does not act: one card is played for them
const NEXT_ROUND_MS = 5000;

function loadEnv(f) {
  try {
    for (const line of fs.readFileSync(f, 'utf8').split('\n')) {
      const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  } catch (e) { /* no .env */ }
}

// ---------- storage (JSON files, written safely) ----------
fs.mkdirSync(DATA, { recursive: true });
function readJson(name, def) {
  try { return JSON.parse(fs.readFileSync(path.join(DATA, name), 'utf8')); } catch (e) { return def; }
}
const timers = {};
function saveJson(name, obj) {
  clearTimeout(timers[name]);
  timers[name] = setTimeout(() => {
    const f = path.join(DATA, name), tmp = f + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(obj));
    fs.renameSync(tmp, f);
  }, 400);
}
const db = { users: readJson('users.json', {}), sessions: readJson('sessions.json', {}) };
// one-time welcome bonus: +BONUS coins for a confirmed email, +BONUS for a linked Telegram (once per account, once per address / Telegram id)
const BONUS = 50;
function mailKey(e) { let [l, d] = String(e || '').toLowerCase().trim().split('@'); if (!d) return ''; l = l.split('+')[0]; if (d === 'googlemail.com') d = 'gmail.com'; if (d === 'gmail.com') l = l.replace(/\./g, ''); return l + '@' + d; }
function clog(u, a, k, o) { if (!u) return; u.cl = Array.isArray(u.cl) ? u.cl : []; u.cl.push(Object.assign({ t: Date.now(), a, k }, o || {})); if (u.cl.length > 60) u.cl.splice(0, u.cl.length - 60); }
function giveBonus(u, kind, key) {
  key = String(key || ''); if (!key || !u) return 0;
  u.bx = u.bx || {}; if (u.bx[kind]) return 0;
  for (const x of Object.values(db.users)) if (x.bx && x.bx[kind] === key) return 0;
  u.bx[kind] = key; u.coins = (u.coins || 0) + BONUS; clog(u, BONUS, kind === 'mail' ? 'bm' : 'bt'); return BONUS;
}
const saveUsers = () => saveJson('users.json', db.users);
// Backups: users.json, sessions.json, tables.json are copied to DATA/backups/YYYY-MM-DD (at start, then every 6 hours; the same day is refreshed). The last 14 days are kept. A copy is not overwritten if the new users.json has less than half of the users of the saved one (protects against a damaged file).
const BK_DIR = path.join(DATA, 'backups'), BK_KEEP = 14, BK_FILES = ['users.json', 'sessions.json', 'tables.json'];
function backupNow() {
  try {
    const day = new Date().toISOString().slice(0, 10), d = path.join(BK_DIR, day); fs.mkdirSync(d, { recursive: true });
    const cnt = f => { try { return Object.keys(JSON.parse(fs.readFileSync(f, 'utf8'))).length; } catch (e) { return -1; } };
    for (const n of BK_FILES) {
      const src = path.join(DATA, n), dst = path.join(d, n); if (!fs.existsSync(src)) continue;
      if (n === 'users.json') { const a = cnt(src), b = fs.existsSync(dst) ? cnt(dst) : 0; if (a < 0 || (b > 0 && a < b / 2)) { console.error('backup: users.json looks damaged, kept the older copy', a, b); continue; } }
      fs.copyFileSync(src, dst + '.tmp'); fs.renameSync(dst + '.tmp', dst);
    }
    const days = fs.readdirSync(BK_DIR).filter(x => /^\d{4}-\d\d-\d\d$/.test(x)).sort();
    while (days.length > BK_KEEP) fs.rmSync(path.join(BK_DIR, days.shift()), { recursive: true, force: true });
  } catch (e) { console.error('backup', e.message); }
}
setTimeout(backupNow, 20000); setInterval(backupNow, 6 * 3600e3);
const saveSessions = () => saveJson('sessions.json', db.sessions);
// one-time rating reset (2026-12-18): the old rating held only test players. A backup of users.json is kept; accounts, coins and decks stay.
try { const flag = path.join(DATA, 'rating-reset-1.done'); if (!fs.existsSync(flag)) { try { fs.copyFileSync(path.join(DATA, 'users.json'), path.join(DATA, 'users.before-rating-reset.json')); } catch (e) { } for (const u of Object.values(db.users)) u.stats = { games: 0, wins: 0 }; fs.writeFileSync(path.join(DATA, 'users.json'), JSON.stringify(db.users)); fs.writeFileSync(flag, new Date().toISOString()); } } catch (e) { console.error('rating reset failed', e.message); }


// IDs have 5 digits since 1 Jan 2027. One time: 1708 -> 17080 for the players from before. A copy of users.json is kept. u.on = the old ID, it still works for signing in and search
try {
  const four = n => Number.isInteger(n) && n >= 1000 && n <= 9999, up = o => { if (o && four(o.num)) { o.num *= 10; return 1; } return 0; };
  const old = Object.values(db.users).filter(u => four(u.num));
  if (old.length) {
    const keep = path.join(DATA, 'users.before-5digits.json'); if (!fs.existsSync(keep)) fs.copyFileSync(path.join(DATA, 'users.json'), keep);
    const put = (f, t) => { fs.writeFileSync(f + '.tmp', t); fs.renameSync(f + '.tmp', f); };
    for (const u of Object.values(db.users)) { if (four(u.num)) { u.on = u.num; u.num *= 10; } for (const c of Array.isArray(u.cl) ? u.cl : []) up(c); }
    const oi = readJson('old-ids.json', []); put(path.join(DATA, 'old-ids.json'), JSON.stringify(oi.map(n => four(n) ? n * 10 : n)));
    const gd = path.join(DATA, 'games'); if (fs.existsSync(gd)) for (const f of fs.readdirSync(gd)) { try { const p = path.join(gd, f), a = fs.readFileSync(p, 'utf8').split('\n').map(l => { if (!l) return l; try { const g = JSON.parse(l); return (g.players || []).reduce((n, x) => n + up(x), 0) ? JSON.stringify(g) : l; } catch (e) { return l; } }); put(p, a.join('\n')); } catch (e) { console.error('5 digits', f, e.message); } }
    put(path.join(DATA, 'users.json'), JSON.stringify(db.users)); console.log('5-digit IDs:', old.length);
  }
} catch (e) { console.error('5 digits', e.message); }

// tables: code -> { t: game state, chat: [], subs: Set }
const tables = new Map();
for (const [code, x] of Object.entries(readJson('tables.json', {}))) tables.set(code, { t: x.t, chat: x.chat || [], subs: new Set() });
function saveTables() {
  const o = {};
  for (const [code, x] of tables) if (Date.now() - x.t.ts < 3 * 864e5) o[code] = { t: x.t, chat: x.chat.slice(-50) };
  saveJson('tables.json', o);
}

// ---------- helpers ----------
const rid = (n = 16) => crypto.randomBytes(n).toString('hex');
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const now = () => Date.now();
function hashPass(p) { const salt = rid(8); return salt + ':' + crypto.scryptSync(p, salt, 32).toString('hex'); }
function checkPass(p, h) {
  if (!h) return false;
  const [salt, k] = h.split(':');
  const a = crypto.scryptSync(p, salt, 32), b = Buffer.from(k, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
// PLAYER ID STANDARD: exactly 5 digits, 10000-99999. Every place uses only this. (Table codes have 4 digits, security codes 6: not touched.)
const PID = { min: 10000, max: 99999, err: 'Player ID must contain 5 digits.', ok: v => /^[1-9]\d{4}$/.test(String(v == null ? '' : v).trim()) };
const cleanName = s => String(s || '').replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, 16);
function cleanContact(s) {
  s = String(s || '').trim().toLowerCase();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) && s.length <= 80) return { kind: 'email', value: s };
  const d = s.replace(/[\s\-()]/g, '');
  if (/^\+?\d{9,15}$/.test(d)) { let n = d.replace('+', ''); if (/^89\d{9}$/.test(n)) n = '7' + n.slice(1); if (d[0] !== '+' && /^9\d{9}$/.test(n)) n = '7' + n; if (n[0] === '7' && n.length !== 11) return null; return { kind: 'phone', value: '+' + n }; }
  return null;
}
// accounts from before 31 Dec 2026 saved as +968… instead of +7968…
function oldPhone(v) { if (!/^\+79\d{9}$/.test(v)) return null; const u = findByContact('+' + v.slice(2)); return u && u.contact && u.contact.kind === 'phone' ? u : null; }
function byNumOrMail(b) { if (b && b.email) { const c = cleanContact(b.email); return c && c.kind === 'email' ? findByContact(c.value) : null; } return byNum((b && b.num) || ''); }
/* recovery code: only its fingerprint is saved. u.rc = the player's own code, u.rh = a one-time code sent by the bot or by support, 3 days */
const RC_ABC = '23456789ABCDEFGHJKMNPQRSTVWXYZ', RC_HELP = 3 * 864e5, rcTickets = new Map();
const rcClean = s => String(s || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
const RC_KEY = crypto.scryptSync(String(process.env.RC_KEY || BOT_TOKEN || 'xoko-test'), 'xoko-recovery', 32);
function rcEnc(uid, t) { const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', RC_KEY, iv); c.setAAD(Buffer.from(String(uid))); const d = Buffer.concat([c.update(t, 'utf8'), c.final()]); return Buffer.concat([iv, c.getAuthTag(), d]).toString('base64'); }
function rcDec(uid, e) { try { const b = Buffer.from(String(e), 'base64'), c = crypto.createDecipheriv('aes-256-gcm', RC_KEY, b.subarray(0, 12)); c.setAAD(Buffer.from(String(uid))); c.setAuthTag(b.subarray(12, 28)); return Buffer.concat([c.update(b.subarray(28)), c.final()]).toString('utf8'); } catch { return ''; } }
function rcMake(u, k) { let c = ''; for (let i = 0; i < 16; i++) c += RC_ABC[crypto.randomInt(RC_ABC.length)]; u[k] = { h: sha(u.id + ':' + c), at: now() }; if (k === 'rc') u.rc.e = rcEnc(u.id, c); saveUsers(); return c.match(/.{4}/g).join('-'); }
const bdNow = () => { const d = new Date(now() + 3 * 3600e3); return { d: d.getUTCDate(), m: d.getUTCMonth() + 1, y: d.getUTCFullYear() }; };
const BD_GIFT = 100; // coins for the birthday
function bdCheck(u) { const b = u && u.bd; if (!b || !u.contact) return; const t = bdNow(), leap = (t.y % 4 === 0 && t.y % 100 !== 0) || t.y % 400 === 0, bd = b.m === 2 && b.d === 29 && !leap ? 28 : b.d; if (b.m !== t.m || bd !== t.d || u.bdy === t.y || now() - (b.at || 0) < 7 * 864e5) return; u.bdy = t.y; u.bdn = BD_GIFT || 1; if (BD_GIFT) { u.coins = (u.coins || 0) + BD_GIFT; clog(u, BD_GIFT, 'b'); } saveUsers(); if (BD_GIFT) bdMsg(u); }
function rcAuto(u) { return u && u.contact && !u.rc ? { recovery: rcMake(u, 'rc') } : {}; }
function rcOk(u, code) { const h = sha(u.id + ':' + rcClean(code)); return !!((u.rc && u.rc.h === h) || (u.rh && u.rh.h === h && now() - u.rh.at < RC_HELP)); }
function byWho(b) { if (b && b.phone) { const c = cleanContact(b.phone); return c && c.kind === 'phone' ? findByContact(c.value) || oldPhone(c.value) : null; } return byNumOrMail({ num: b && b.num }); }
const rcSelf = new Map(); // uid -> 6 digits, to check a signed-in player who has no password
function endOthers(uid) { let n = 0; for (const [k, s] of Object.entries(db.sessions)) if (s.uid === uid) { delete db.sessions[k]; n++; } if (n) saveSessions(); }
function pwNotice(x) { // the player hears about every reset and can stop it
  const k = rid(18); x.nm = { k: sha(k), at: now() }; saveUsers(); const h = SITE + '/#nm-' + k, id = prNum(x), ru = langOf(x) === 'ru';
  const t = ru ? '🔑 <b>XOKO GAMES — Пароль изменён</b>\n\n' + whoOf(x, 1) + '\n\nВсе другие устройства вышли из аккаунта.\n\n🛡️ Это были не вы? Нажмите кнопку: новый пароль перестанет работать.\n\n<b>XOKO Games</b> ♠️ ♥️ ♣️ ♦️' : '🔑 <b>XOKO GAMES — Password changed</b>\n\n' + whoOf(x, 0) + '\n\nAll other devices were signed out.\n\n🛡️ Was it not you? Press the button: the new password stops working.\n\n<b>XOKO Games</b> ♠️ ♥️ ♣️ ♦️';
  if (x.tg && x.tg.id && BOT_TOKEN) tgPic(x.tg.id, ru ? 'tg-new-ru.png' : 'tg-new-en.png', t, { inline_keyboard: [[{ text: ru ? '🚨 Это не я' : '🚨 This was not me', url: h }]] }).catch(e => console.error('notice tg', e.message));
  if (mailOn() && mailOf(x) && x.verified) sendMail(mailOf(x), ru ? 'XOKO: пароль изменён' : 'XOKO: password changed', (ru ? 'Пароль аккаунта XOKO Games изменён. Если это были не вы, откройте: ' : 'The password of your XOKO Games account was changed. If this was not you, open: ') + h, { html: mailPage(ru ? 'Пароль изменён' : 'Password changed', mailHi(x, ru) + '<p style="margin:16px 0 18px">' + (ru ? 'Новый пароль сохранён. Все другие устройства вышли из аккаунта.' : 'Your new password is saved. All other devices were signed out.') + '</p>' + mailBtn(h, ru ? 'Это не я' : 'This was not me') + mailSafe(ru ? 'Это были вы? Ничего не делайте.' : 'Was it you? Do nothing.', ru ? 'Если это были не вы, нажмите кнопку: новый пароль сразу перестанет работать.' : 'If it was not you, press the button: the new password stops working at once.') + mailBye(ru), ru) }).catch(e => console.error('notice mail', e.message));
}
function mailOf(u) { return u && ((u.contact && u.contact.kind === 'email') ? u.contact.value : (u.mail || '')); }
function findByContact(value) { return Object.values(db.users).find(u => (u.contact && u.contact.value === value) || (u.mail && u.mail === value)); }
function guestDaysLeft(u) { return Math.max(0, GUEST_DAYS - Math.floor((now() - u.createdAt) / 864e5)); }
function warnLeft(u) { if (u.verified) return 0; const d = Math.floor((now() - u.createdAt) / 864e5); return d >= GUEST_FREE_DAYS ? Math.max(0, GUEST_DAYS - d) : 0; }
function mustRegister(u) { return !u.verified && now() - u.createdAt > GUEST_DAYS * 864e5; }
const oldNums = readJson('old-ids.json', []); // IDs of deleted guests: never given to another player
let pidWarn = 0;
function newNum() { const used = new Set(Object.values(db.users).map(x => x.num).concat(oldNums)); if (used.size > 80000 && now() - pidWarn > 864e5) { pidWarn = now(); owner('⚠️ <b>XOKO GAMES — Player IDs</b>\n\n' + used.size + ' of 90000 five-digit IDs are used.').catch(() => {}); } for (let k = 0; k < 300; k++) { const n = crypto.randomInt(PID.min, PID.max + 1); if (!used.has(n)) return n; } for (let n = PID.min; n <= PID.max; n++) if (!used.has(n)) return n; throw new Error('no free Player ID'); } function publicUser(u) { if (!u.num) { u.num = newNum(); saveUsers(); }
  return { id: u.id, num: u.num, name: u.name, verified: !!u.verified, guest: !u.contact, kind: u.contact ? u.contact.kind : '', tgn: u.tg && u.tg.username ? u.tg.username : '', contact: u.contact ? (u.contact.kind === 'telegram' ? 'Telegram' + (u.tg && u.tg.username ? ' @' + u.tg.username : '') : u.contact.value) : null,
    telegram: !!u.tg, phone: (u.contact && u.contact.kind === 'phone') ? u.contact.value : (u.phone || ''), phoneFixed: !!(u.contact && u.contact.kind === 'phone'), email: mailOf(u), wl: warnLeft(u), bm: !!(u.bx && u.bx.mail), bt: !!(u.bx && u.bx.tg), canAddMail: !!(mailOn() && u.contact && !mailOf(u)), hasPw: !!u.pass, hasRc: !!u.rc, bd: u.bd ? { d: u.bd.d, m: u.bd.m } : null, bdOk: !u.bd || now() - u.bd.at > 365 * 864e5, bdn: u.bdn || 0, canMail: !!(mailOn() && u.contact && u.contact.kind === 'email'), av: u.av || 0, frq: (u.fr && Array.isArray(u.fr.i)) ? u.fr.i.length : 0, coins: u.coins || 0, guestDaysLeft: guestDaysLeft(u), mustRegister: mustRegister(u),
    decks: Array.isArray(u.decks) ? u.decks : [], stats: u.stats || { games: 0, wins: 0 }, ph: Array.isArray(u.ph) ? u.ph.slice(0, 4) : [0, 0, 0, 0] };
}

// rate limit per key
const hits = new Map();
function limited(key, per, ms) { // only accepted tries are counted
  const t = now(), a = (hits.get(key) || []).filter(x => t - x < ms);
  if (a.length >= per) { hits.set(key, a); return a[a.length - per] + ms; } // the time when it opens again
  a.push(t); hits.set(key, a); return 0;
}
const waitMsg = at => 'Too many codes. Try again in ' + Math.max(1, Math.ceil((at - now()) / 60000)) + ' min.';
setInterval(() => { for (const [k, a] of hits) if (!a.length || now() - a.at(-1) > 3600e3) hits.delete(k); }, 600000);

// ---------- sessions (cookie) ----------
function cookies(req) {
  const o = {};
  for (const p of (req.headers.cookie || '').split(';')) { const i = p.indexOf('='); if (i > 0) o[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim()); }
  return o;
}
function userOf(req) {
  const tok = cookies(req).toor_s;
  if (!tok) return null;
  const s = db.sessions[sha(tok)];
  return s ? db.users[s.uid] || null : null;
}
function startSession(res, u) {
  const tok = rid(24);
  db.sessions[sha(tok)] = { uid: u.id, at: now() };
  saveSessions();
  const secure = SITE.startsWith('https') ? '; Secure' : '';
  res.setHeader('Set-Cookie', `toor_s=${tok}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000${secure}`);
}
// the phone remembers the player for 1 year; each visit (once a week) starts the year again
function keepSession(req, res) {
  const tok = cookies(req).toor_s, s = db.sessions[sha(tok)]; if (!s || now() - (s.rn || s.at || 0) < 7 * 864e5) return;
  s.rn = now(); saveSessions();
  res.setHeader('Set-Cookie', `toor_s=${tok}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000${SITE.startsWith('https') ? '; Secure' : ''}`);
}
function endSession(req, res) {
  const tok = cookies(req).toor_s;
  if (tok) { delete db.sessions[sha(tok)]; saveSessions(); }
  res.setHeader('Set-Cookie', 'toor_s=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
}
function newUser(name) {
  const u = { id: 'u' + rid(8), name: cleanName(name) || 'Player', createdAt: now(), verified: false, coins: COIN.start, stats: { games: 0, wins: 0 } };
  db.users[u.id] = u; saveUsers();
  return u;
}

// ---------- Telegram links (confirm account / sign in) ----------
// code -> { kind:'confirm'|'login', uid?, at, approvedUid? }
const tgCodes = new Map();
const mailChg = new Map(), mailTk = new Map(); // change of email: uid -> { code, at, tries } / uid -> { t, at }
const tgChg = new Map(); // change of Telegram: uid -> { code, at, tries }
function tgCode(kind, uid) {
  const c = rid(10);
  tgCodes.set(c, { kind, uid, at: now() });
  return c;
}
setInterval(() => { for (const [c, x] of tgCodes) if (now() - x.at > 30 * 60000) tgCodes.delete(c); }, 60000);
// 6-digit sign-in codes sent by the bot: digits -> { uid, at }
const digitCodes = new Map();
function digitCode(uid) { for (const [k, v] of digitCodes) if (v.uid === uid) digitCodes.delete(k); let d; do { d = String(crypto.randomInt(100000, 1000000)); } while (digitCodes.has(d)); digitCodes.set(d, { uid, at: now() }); return d; }
setInterval(() => { for (const [k, v] of digitCodes) if (now() - v.at > 10 * 60000) digitCodes.delete(k); }, 60000);
// Telegram-only account: same TOOR id as the one who started the bot
function tgAccount(from, guestUid, name) { const g = guestUid && db.users[guestUid]; const u = g && !g.contact && !g.tg ? g : newUser(name || from.first_name || from.username || 'Player'); if (name) { u.name = cleanName(name) || u.name; seatSync(u); } u.tg = { id: from.id, username: from.username || '', lang: T.lang(from.language_code) }; if (!u.contact) u.contact = { kind: 'telegram', value: 'tg:' + from.id }; u.verified = true; saveUsers(); return u; }
// one-time web sign-in links sent by the bot: code -> uid
const webLinks = new Map();

// ---------- tables ----------
function code4() {
  for (let k = 0; k < 200; k++) {
    const c = String(crypto.randomInt(10000)).padStart(4, '0');
    const x = tables.get(c);
    if (!x || x.t.phase === 'over' || now() - x.t.ts > 12 * 3600e3) return c;
  }
  return String(crypto.randomInt(100000, 999999));
}
const seatOf = (t, uid) => t.seats.findIndex(x => x && x.uid === uid);
// ---- watching: everybody with the code may watch an open game, nobody a private one; a watcher never gets the cards of a player (game.js viewFor)
const WATCH_MAX = 10, playing = t => t.phase !== 'lobby' && t.phase !== 'over';
const watchers = x => { const m = new Map(); for (const s of x.subs) if (seatOf(x.t, s.uid) < 0 && !m.has(s.uid)) { const w = db.users[s.uid]; if (w) m.set(s.uid, { u: w.id, n: w.name, num: w.num || 0, av: w.av || 0 }); } return [...m.values()]; };
// '' = may come in, else the reason
function noEntry(x, u) { if (seatOf(x.t, u.id) >= 0 || x.t.host === u.id) return ''; if (x.t.priv) return 'Table is private'; const w = watchers(x); return (x.t.phase !== 'lobby' || x.t.seats.every(Boolean)) && w.length >= WATCH_MAX && !w.some(z => z.u === u.id) ? 'Too many people are watching' : ''; }
// ---- the waiting line (t.wait): who wants to play here. A bot's seat is taken between rounds, with its points; the seat of the last player after the game ----
const LATE = 7; // who sits down after round 7 plays, but gets no coins and no cups for this game
const lineOf = x => (x.t.wait || []).filter(w => online(x, w.uid) && seatOf(x.t, w.uid) < 0);
const botSeats = t => [0, 1, 2, 3].filter(i => t.seats[i] && t.seats[i].bot);
const unline = (t, uid) => { t.wait = (t.wait || []).filter(w => w.uid !== uid); };
// what he gets: { bot, pts, next, late } = a bot's seat, { line: n } = his place in the line
function joinInfo(x, u) {
  const t = x.t, L = lineOf(x), k = L.findIndex(w => w.uid === u.id), n = k < 0 ? L.length : k, b = botSeats(t), end = t.phase === 'over' || (t.phase !== 'lobby' && t.round >= 13);
  if (n < b.length) return { bot: t.seats[b[n]].name, pts: t.totals[b[n]] || 0, next: end ? 1 : 0, late: !end && t.phase !== 'lobby' && t.round + 1 > LATE ? 1 : 0 };
  return { line: n - b.length + 1 };
}
function seatIn(x, i, w, from) { x.t.seats[i] = { uid: w.uid, name: (db.users[w.uid] || w).name || w.name, from }; unline(x.t, w.uid); }
function nextRound(x) { const t = x.t, b = botSeats(t); for (const w of lineOf(x)) { if (!b.length) break; seatIn(x, b.shift(), w, t.round + 1); } G.startRound(t); }
// who changes before the next game: bots first, then players who are not here, then the last one of this game
function planNext(x) {
  const t = x.t, L = lineOf(x); if (t.phase !== 'over' || t.priv || !L.length) return [];
  const gone = [0, 1, 2, 3].filter(i => t.seats[i] && !t.seats[i].bot && (t.seats[i].away || !online(x, t.seats[i].uid))), vac = [...botSeats(t), ...gone], T = t.totals, last = ((t.history || [])[(t.history || []).length - 1] || { p: [0, 0, 0, 0] }).p;
  const out = L.slice(0, vac.length).map((w, k) => ({ i: vac[k], w }));
  if (L.length > vac.length) { const lo = [0, 1, 2, 3].filter(i => !vac.includes(i)).sort((a, b) => T[b] - T[a] || last[b] - last[a])[0]; if (lo !== undefined) out.push({ i: lo, w: L[vac.length], lost: 1 }); }
  return out;
}
function newGame(x) {
  const t = x.t; for (const p of planNext(x)) { const o = t.seats[p.i]; seatIn(x, p.i, p.w, 1); if (p.lost) t.wait.push({ uid: o.uid, name: o.name }); }
  for (const s of t.seats) if (s) delete s.from;
  G.resetGame(t); t.paid = false; passHost(x); G.startRound(t);
}
// the host is not here: the next real player is the host
function passHost(x) { const t = x.t, h = seatOf(t, t.host); if (h >= 0 && online(x, t.host)) return false; for (let k = 1; k <= 4; k++) { const s = t.seats[(Math.max(h, 0) + k) % 4]; if (s && !s.bot && s.uid !== t.host && online(x, s.uid)) { t.host = s.uid; return true; } } return false; }
function watchLine(x) { // every 250 ms: 60 s without the host, 2 minutes without a waiting player
  const t = x.t, n = now(); let ch = false;
  if (online(x, t.host)) x.hOff = 0; else if (!x.hOff) x.hOff = n; else if (n - x.hOff > 60000) { x.hOff = n; ch = passHost(x); }
  for (const w of t.wait || []) if (online(x, w.uid)) w.off = 0; else if (!w.off) w.off = n; else if (n - w.off > 120000) { unline(t, w.uid); ch = true; }
  if (ch) { t.v++; broadcast(x); saveTables(); }
}
// the open games of my friends
function friendGames(u) {
  const a = FR(u), out = [];
  for (const [code, x] of tables) {
    const t = x.t; if (!playing(t) || t.priv || seatOf(t, u.id) >= 0) continue;
    const f = t.seats.filter(s => s && !s.bot && !s.away && online(x, s.uid) && a.f.includes(s.uid) && !a.b.includes(s.uid) && !FR(db.users[s.uid] || {}).b.includes(u.id)); if (!f.length) continue;
    out.push({ code, round: Math.min(t.round || 1, 13), names: t.seats.map(s => s ? { n: s.name, bot: !!s.bot, f: f.includes(s) ? 1 : 0 } : null).filter(Boolean), w: watchers(x).length, ts: t.ts || 0 });
  }
  return out.sort((p, q) => q.ts - p.ts).slice(0, 20).map(({ ts, ...o }) => o);
}
function myTable(uid) { let best = null; for (const [c, x] of tables) { const t = x.t; if (t.phase === 'lobby' || t.phase === 'over' || seatOf(t, uid) < 0) continue; if (now() - (t.ts || 0) > 45 * 60000) continue; if (!best || (t.ts || 0) > best.ts) best = { code: c, ts: t.ts || 0 }; } return best ? best.code : null; }
const online = (x, uid) => [...x.subs].some(s => s.uid === uid);

function send(res, event, data) { res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`); }
// name or photo changed: show it at the tables where this player sits
function seatSync(u) {
  let any = false;
  for (const x of tables.values()) {
    let sit = false;
    for (const z of x.t.seats) if (z && !z.bot && z.uid === u.id) { sit = true; if (z.name !== u.name) { z.name = u.name; any = true; } }
    if (sit) broadcast(x);
  }
  if (any) saveTables();
}
function broadcast(x) {
  const W = watchers(x), L = lineOf(x), NX = planNext(x).map(p => ({ i: p.i, out: x.t.seats[p.i].name, n: p.w.name, u: p.w.uid, lost: p.lost || 0 }));
  for (const s of x.subs) {
    const seat = seatOf(x.t, s.uid);
    const v = G.viewFor(x.t, seat); v.watch = W.map(w => { const k = L.findIndex(z => z.uid === w.u); return k < 0 ? w : { ...w, q: k + 1 }; }); delete v.wait; v.nx = NX; v.jn = seat < 0 && L.some(z => z.uid === s.uid) ? joinInfo(x, { id: s.uid }) : null;
    v.online = x.t.seats.map(z => !!(z && !z.bot && online(x, z.uid)));
    v.nums = x.t.seats.map(z => { const w = z && !z.bot ? db.users[z.uid] : null; return w && w.num ? w.num : 0; });
    v.avs = x.t.seats.map(z => { const w = z && !z.bot ? db.users[z.uid] : null; return w && w.av && w.num ? w.num + '.' + w.av : ''; });
    send(s.res, 'state', v);
  }
}
function changed(x, actorBefore) {
  const t = x.t;
  t.v++; t.ts = now();
  const a = G.actor(t);
  t.turnAt = now();
  if (t.phase === 'over' && !t.paid) payOut(t);
  broadcast(x); saveTables();
}
// ---- coin rules (4 players per table) ----
const DECK_PRICE = { '09': 300, '06': 500, '08': 800, 'tw': 500, 'ta': 800, 'tb': 700, 'tn': 1000, 'tr': 650 };
const COIN = { start: 150, finish: 5, finishGames: 20, firstOfDay: 20, first: 20, second: 10, zero10: 5, bigWin: 50, botMul: 0.25 };
const dayKey = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10); // Moscow day
// ---- finished-game records for registered players (kept for good, one small file per player) ----
const gameFile = uid => path.join(DATA, 'games', String(uid).replace(/[^\w-]/g, '') + '.jsonl');
function saveGameRecords(t, T, WIN, LOSE, pl) {
  try {
    const players = [0, 1, 2, 3].map(i => { const s = t.seats[i] || {}; const w = (!s.bot && s.uid) ? db.users[s.uid] : null; return { name: s.name || 'Player', bot: !!s.bot, num: (w && w.num) || 0, avv: (w && w.av) || '', pay: (!s.bot && t.pay && t.pay[i]) || 0, total: T[i], win: !!WIN[i], medal: (LOSE[i] && !WIN[i]) ? 'c' : String(Math.min(pl[i], 3)) }; });
    const h = (t.history || []).map(r => ({ p: r.p, m: r.m, b: r.b }));
    const bots = t.seats.some(s => s && s.bot);
    fs.mkdirSync(path.join(DATA, 'games'), { recursive: true });
    for (const i of [0, 1, 2, 3]) {
      const s = t.seats[i]; if (!s || s.bot || s.away) continue; // left and did not come back: not in his history
      const u = db.users[s.uid]; if (!u || !u.contact) continue; // registered players only
      fs.appendFileSync(gameFile(u.id), JSON.stringify({ t: Date.now(), me: i, bots, pay: (t.pay && t.pay[i]) || 0, players, h }) + '\n');
    }
  } catch (e) { console.error('game record', e.message); }
}
function readGames(uid, max) {
  let txt = ''; try { txt = fs.readFileSync(gameFile(uid), 'utf8'); } catch (e) { return []; }
  const out = []; for (const ln of txt.split('\n')) { if (!ln) continue; try { out.push(JSON.parse(ln)); } catch (e) { } }
  return out.reverse().slice(0, max);
}
function payOut(t) {
  day('games'); t.paid = true; t.pay = [0, 0, 0, 0];
  // final tie-break: ties at the lowest total are decided by the Round 13 score (lowest wins); equal scores share
  const T = t.totals, L = ((t.history || [])[(t.history || []).length - 1] || { p: [0, 0, 0, 0] }).p, mn = Math.min(...T);
  const WIN = [0, 1, 2, 3].map(i => T[i] === mn && L[i] === Math.min(...[0, 1, 2, 3].filter(j => T[j] === mn).map(j => L[j])));
  const pl = [0, 1, 2, 3].map(i => 1 + [0, 1, 2, 3].filter(j => T[j] < T[i] || (T[j] === mn && T[i] === mn && L[j] < L[i])).length);
  const mx = Math.max(...T), LOSE = [0, 1, 2, 3].map(i => T[i] === mx && L[i] === Math.max(...[0, 1, 2, 3].filter(j => T[j] === mx).map(j => L[j]))); const place = i => pl[i]; const draw = [...pl].sort().join() === '1,1,3,3';
  const mul = t.seats.some(s => s && s.bot) ? COIN.botMul : 1; // games with bots pay 25%
  const today = dayKey();
  for (const i of [0, 1, 2, 3]) {
    const s = t.seats[i]; if (!s || s.bot || s.away) continue; // left and did not come back: no coins, no cups, no history
    if (s.from > LATE) continue; // sat down late on a bot's points
    const u = db.users[s.uid]; if (!u) continue;
    u.stats = u.stats || { games: 0, wins: 0 };
    u.stats.games++; if (WIN[i]) u.stats.wins++; else if (LOSE[i]) u.stats.cp = (u.stats.cp || 0) + 1; else if (pl[i] === 2) u.stats.s2 = (u.stats.s2 || 0) + 1; else if (pl[i] === 3) u.stats.s3 = (u.stats.s3 || 0) + 1;
    if (u.coinDay !== today) { u.coinDay = today; u.coinGames = 0; }
    let c = 0;
    if (u.coinGames < COIN.finishGames) c += COIN.finish;
    if (u.coinGames === 0) c += COIN.firstOfDay;
    u.coinGames++;
    const p = place(i);
    if (p === 1) c += COIN.first; else if (p === 2 || (draw && p === 3)) c += COIN.second;
    for (const r of (t.history || [])) {
      if (r.m >= 0) { if (r.p[i] < 0) c += COIN.bigWin; }
      else if (r.b && r.b[i] && r.p[i] === -10) c += COIN.zero10;
    }
    c = Math.round(c * mul);
    u.coins = (u.coins || 0) + c; t.pay[i] = c; clog(u, c, 'g', { p, b: mul < 1 ? 1 : 0 });
  }
  saveUsers();
  saveGameRecords(t, T, WIN, LOSE, pl);
}

const EMOJI_COST = 20, STICKER_COST = 50; const CHAT_EMOJI = ['😂','🤣','😍','🥰','😘','😎','🤩','😭','😡','🤔','🙏','👍','👏','🔥','🎉']; const CHAT_STICKERS = ['tea','cheers','cold','coffee','drink','gg','gift','love','luck','cake','win','hurry','rose'];
// Sends a last message to some of the people at a table and ends their connection.
function tell(x, ev, who) { for (const z of [...x.subs]) if (who(z)) { send(z.res, ev, {}); x.subs.delete(z); setTimeout(() => { try { z.res.end(); } catch (e) { /* gone */ } }, 300); } }
function act(x, u, a) {
  const t = x.t, before = G.actor(t); let me = seatOf(t, u.id);
  const isHost = t.host === u.id;
  switch (a.type) {
    case 'sit': {
      const i = +a.seat;
      if (t.phase !== 'lobby' || me >= 0 || !(i >= 0 && i < 4) || t.seats[i]) return 'Seat not free';
      t.seats[i] = { uid: u.id, name: u.name };
      break;
    }
    case 'bot': {
      const i = +a.seat;
      if (t.phase !== 'lobby' || !isHost || !(i >= 0 && i < 4) || t.seats[i]) return 'Not allowed';
      if (t.seats.filter(z => z && z.bot).length >= 3) return 'One seat is for a player'; // 3 bots at most
      t.seats[i] = { uid: 'bot' + i, name: ['Dima', 'Mike', 'Alex'].find(b => !t.seats.some(z => z && z.bot && z.name === b)) || 'Bot', bot: true };
      break;
    }
    case 'leave': {
      const i = +a.seat, s = t.seats[i];
      // the host keeps his own seat; he can take away bots and players, the others can only stand up
      if (t.phase !== 'lobby' || !s || (isHost ? s.uid === u.id : s.uid !== u.id)) return 'Not allowed';
      t.seats[i] = null;
      if (isHost && !s.bot) tell(x, 'kicked', z => z.uid === s.uid);
      break;
    }
    case 'quit': // left the waiting room: the seat is free again
      if (t.phase !== 'lobby' || isHost) return 'Not allowed';
      if (me < 0) return null;
      t.seats[me] = null; me = -1;
      break;
    case 'close': // the host closes the waiting room for everybody
      if (t.phase !== 'lobby' || !isHost) return 'Not allowed';
      tables.delete(t.code); saveTables(); tell(x, 'closed', () => true);
      return null;
    case 'start':
      if (!isHost) return 'Only the host can start the game';
      if (t.phase !== 'lobby' || !t.seats.every(Boolean)) return 'Need 4 players';
      if (t.seats.some(z => !z.bot && z.uid !== u.id && !online(x, z.uid))) return 'A player is offline';
      if (t.seats.every(z => z.bot)) return 'One seat is for a player';
      t.priv = !!a.priv; if (t.priv) tell(x, 'private', z => seatOf(t, z.uid) < 0);
      if (t.priv) t.wait = []; for (const s of t.seats) delete s.from;
      G.resetGame(t); t.paid = false; G.startRound(t);
      break;
    case 'join': // watch -> play
      if (me >= 0 || t.priv) return t.priv ? 'Table is private' : 'Not allowed';
      { const no = noEntry(x, u); if (no) return no; }
      if (t.phase === 'lobby') { const i = [0, 1, 2, 3].find(k => !t.seats[k] || t.seats[k].bot); if (i !== undefined) { t.seats[i] = { uid: u.id, name: u.name }; unline(t, u.id); me = i; break; } }
      if (!(t.wait || []).some(w => w.uid === u.id)) (t.wait = t.wait || []).push({ uid: u.id, name: u.name });
      t.v++; broadcast(x); saveTables(); return null; // the clock of the game does not change
    case 'unjoin':
      unline(t, u.id); t.v++; broadcast(x); saveTables(); return null;
    case 'next':
      if (t.phase !== 'roundEnd' || me < 0) return 'Not allowed';
      nextRound(x); me = seatOf(t, u.id);
      break;
    case 'again':
      if (t.phase !== 'over' || me < 0) return 'Not allowed';
      newGame(x); me = seatOf(t, u.id);
      break;
    case 'play': {
      if (me < 0 || !G.play(t, me, String(a.card))) return 'Not your turn or card not allowed';
      const pw = Math.max(0, Math.min(1, +a.pw || 0));
      if (pw >= 0.15) {
        if (!Array.isArray(t.slamUsed)) t.slamUsed = [0, 0, 0, 0];
        if (t.slamUsed[me] < 3) { t.slamUsed[me]++; t.slamN = (t.slamN || 0) + 1; t.slam = { s: me, c: String(a.card), v: Math.round(pw * 100) / 100, n: t.slamN, ts: Date.now() }; }
      }
      break;
    }
    case 'swap':
      if (me < 0 || !t.swap || t.swap.to !== me || !G.doSwap(t, String(a.card))) return 'Not allowed';
      break;
    default: return 'Unknown action';
  }
  if (me >= 0 && t.seats[me] && t.seats[me].away) t.seats[me].away = false;
  changed(x, before);
  return null;
}

// Bots, away players, slow players, next round: checked often.
setInterval(() => {
  for (const x of tables.values()) {
    const t = x.t; watchLine(x);
    if (t.phase === 'roundEnd' && now() - t.turnAt > NEXT_ROUND_MS) { const b = G.actor(t); nextRound(x); changed(x, b); continue; }
    const a = G.actor(t); if (a < 0) continue;
    const s = t.seats[a]; if (!s) continue;
    const wait = now() - t.turnAt;
    let auto = false;
    if (s.bot || s.away) auto = wait > (t.phase === 'swap' ? 3500 : t.sw && t.sw.r === t.round && !t.trick.length && !t.tricks.some(Boolean) ? 4500 : t.trick.length === 0 && t.last ? (t.last.plays && t.last.plays.some(p => p.c === 'QS' || p.c === 'JC' || p.c === '10D') ? 2800 : 1700) : 900);
    else if (!online(x, s.uid) && wait > AWAY_MS) { s.away = true; auto = true; }
    else if (wait > SLOW_MS) auto = true;
    if (!auto) continue;
    const b = G.actor(t);
    if (t.phase === 'swap') G.doSwap(t, G.botSwapPick(t));
    else G.play(t, a, G.botPick(t, a));
    changed(x, b);
  }
}, 250);


// ---------- friends ----------
const seenAt = new Map();
const invites = new Map();
const gifts = new Map();
const popGifts = id => { const a = gifts.get(id) || []; gifts.delete(id); return a; };
const FRMAX = 50;
function FR(u) { if (!u.fr) u.fr = { f: [], i: [], o: [], b: [] }; for (const k of ['f', 'i', 'o', 'b']) if (!Array.isArray(u.fr[k])) u.fr[k] = []; return u.fr; }
const without = (a, id) => { const k = a.indexOf(id); if (k >= 0) a.splice(k, 1); };
function inGame(id) { for (const x of tables.values()) for (const sb of x.subs) if (sb.uid === id) return true; return false; }
function isOnline(id) {
  if (now() - (seenAt.get(id) || 0) < 120000) return true;
  for (const x of tables.values()) for (const sb of x.subs) if (sb.uid === id) return true;
  return false;
}
function byNum(n) { if (!PID.ok(n)) return null; n = +String(n).trim(); return Object.values(db.users).find(y => y.num === n) || null; }
function relOf(u, t) {
  if (u.id === t.id) return 'me';
  const a = FR(u);
  if (a.b.includes(t.id)) return 'blocked';
  if (a.f.includes(t.id)) return 'friend';
  if (a.i.includes(t.id)) return 'in';
  if (a.o.includes(t.id)) return 'out';
  return 'none';
}
const cardOf = x => ({ num: x.num, name: x.name, av: x.av || 0, ok: !!x.verified });
// ---------- email codes (own mailbox over SMTP, port 465 with TLS; no outside packages) ----------
// Settings live in .env on the server: SMTP_HOST, SMTP_PORT (465), SMTP_USER, SMTP_PASS, SMTP_FROM (optional)
const tlsLib = require('tls');
const MAIL = { host: process.env.SMTP_HOST || '', port: +process.env.SMTP_PORT || 465, user: process.env.SMTP_USER || '', pass: process.env.SMTP_PASS || '', from: process.env.SMTP_FROM || process.env.SMTP_USER || '' };
const mailOn = () => !!(MAIL.host && MAIL.user && MAIL.pass);
const mailEsc = x => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const MAIL_SOC = [['Telegram', 'https://t.me/xokogame', 'mail-telegram.png'], ['VK', 'https://vk.com/xoko_games', 'mail-vk.png'], ['Instagram', 'https://www.instagram.com/xokogames/', 'mail-instagram.png'], ['Facebook', 'https://www.facebook.com/xokogames', 'mail-facebook.png']];
const mailFootHtml = '<div style="text-align:center;margin-top:20px"><div style="font-size:12px;color:#7A8C82;margin-bottom:8px">Follow us / Мы в соцсетях</div>' + MAIL_SOC.map(([n, u, i]) => '<a href="' + u + '" style="display:inline-block;margin:0 5px;text-decoration:none"><img src="https://xokogames.com/' + i + '" width="28" height="28" alt="' + n + '" style="border:0;border-radius:7px;font-size:11px;color:#526C60"></a>').join('') + '</div>';
const mailFootText = '\n\n--\nFollow us / Мы в соцсетях:\n' + MAIL_SOC.map(([n, u]) => n + ': ' + u).join('\n');
function mailHtml(text, noFoot) {
  const parts = String(text).split(/\n\n/).map(p => p.trim()).filter(Boolean);
  const body = parts.map(p => {
    if (/^Code \/ Код:/.test(p)) { const c = p.replace(/^Code \/ Код:\s*/, ''); return '<div style="margin:18px 0;padding:14px 18px;background:#E5F3EA;border-radius:12px;text-align:center"><div style="font-size:13px;color:#526C60;margin-bottom:4px">Code / Код</div><div style="font-size:32px;font-weight:800;letter-spacing:6px;color:#00432D">' + mailEsc(c) + '</div></div>'; }
    if (/^xokogames\.com$/.test(p)) return '<p style="margin:18px 0 0"><a href="https://xokogames.com" style="color:#00432D;font-weight:700;text-decoration:none">xokogames.com</a></p>';
    return '<p style="margin:0 0 12px;font-size:15px;line-height:1.5;color:#1d2b24">' + mailEsc(p).replace(/\n/g, '<br>') + '</p>';
  }).join('');
  return '<!DOCTYPE html><html><body style="margin:0;padding:0;background:#FCF8F2"><div style="max-width:480px;margin:0 auto;padding:24px 18px;font-family:Arial,Helvetica,sans-serif"><div style="text-align:center;margin-bottom:18px"><img src="https://xokogames.com/xoko-icon-192.png" width="72" height="72" alt="XOKO Games" style="border-radius:16px;border:0"><div style="font-size:18px;font-weight:800;color:#00432D;margin-top:8px">XOKO Games</div></div><div style="background:#FFFDF9;border:1px solid #D5E4DB;border-radius:16px;padding:20px">' + body + '</div>' + (noFoot ? '' : mailFootHtml) + '</div></body></html>';
}
const mailGreet = u => { const n = String((u && u.name) || '').replace(/[\r\n<>]+/g, ' ').trim().slice(0, 40); return n ? 'Hello, ' + n + '! / Здравствуйте, ' + n + '!\n\n' : 'Hello! / Здравствуйте!\n\n'; };
function sendMail(to, subject, text, opt) {
  opt = opt || {};
  return new Promise((resolve, reject) => {
    if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(to)) return reject(new Error('bad address'));
    const b64 = x => Buffer.from(x, 'utf8').toString('base64');
    const addr = (MAIL.from.match(/<([^>]+)>/) || [null, MAIL.from])[1].trim();
    const fromHdr = /</.test(MAIL.from) ? MAIL.from : 'XOKO Games <' + addr + '>';
    const b64w = x => (b64(x).match(/.{1,76}/g) || []).join('\r\n');
    const bnd = '=_xoko_' + crypto.randomBytes(8).toString('hex');
    const msg = ['From: ' + fromHdr, 'To: <' + to + '>', ...(opt.replyTo && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(opt.replyTo) ? ['Reply-To: <' + opt.replyTo + '>'] : []), 'Subject: =?UTF-8?B?' + b64(subject) + '?=', 'Date: ' + new Date().toUTCString(), 'Message-ID: <' + crypto.randomBytes(12).toString('hex') + '@' + (addr.split('@')[1] || 'xokogames.com') + '>', 'MIME-Version: 1.0', 'Content-Type: multipart/alternative; boundary="' + bnd + '"', '',
      '--' + bnd, 'Content-Type: text/plain; charset=utf-8', 'Content-Transfer-Encoding: base64', '', b64w(text + (opt.plain || opt.html ? '' : mailFootText)),
      '--' + bnd, 'Content-Type: text/html; charset=utf-8', 'Content-Transfer-Encoding: base64', '', b64w(opt.html || mailHtml(text, opt.plain)),
      '--' + bnd + '--', '.'].join('\r\n');
    const steps = [[220, 'EHLO xokogames.com'], [250, 'AUTH LOGIN'], [334, b64(MAIL.user)], [334, b64(MAIL.pass)], [235, 'MAIL FROM:<' + addr + '>'], [250, 'RCPT TO:<' + to + '>'], [250, 'DATA'], [354, msg], [250, 'QUIT']];
    const sock = tlsLib.connect({ host: MAIL.host, port: MAIL.port, servername: MAIL.host, rejectUnauthorized: process.env.SMTP_TLS_REJECT !== '0' });
    let buf = '', i = 0, done = false;
    const end = (err) => { if (done) return; done = true; try { sock.destroy(); } catch (e) { /* closed */ } if (err) reject(err instanceof Error ? err : new Error(String(err))); else { resolve(); saveSent(msg.slice(0, -3) + '\r\n'); } };
    sock.setTimeout(20000, () => end('SMTP timeout'));
    sock.on('error', end);
    sock.on('close', () => end(i >= steps.length ? null : 'SMTP closed early'));
    sock.on('data', d => {
      buf += d.toString('utf8');
      const lines = buf.split('\r\n'); const last = lines[lines.length - 2];
      if (!buf.endsWith('\r\n') || !last || !/^\d{3} /.test(last)) return; // wait for the full reply
      const code = +last.slice(0, 3); buf = '';
      if (i >= steps.length) return;
      if (code !== steps[i][0]) return end('SMTP ' + code + ' at step ' + i);
      const cmd = steps[i][1]; i++;
      sock.write(cmd + '\r\n');
      if (i >= steps.length) setTimeout(() => end(null), 300);
    });
  });
}
// Keep a copy of every sent email in the mailbox's "Sent" folder (SMTP alone does not do this).
// Best effort: it runs after the email is already sent and can never make sending fail.
// .env (all optional): IMAP_SAVE=0 turns it off, IMAP_HOST (default imap.yandex.com), IMAP_PORT (993), IMAP_SENT (default Sent)
function saveSent(raw) {
  try {
    if (process.env.IMAP_SAVE === '0' || !mailOn()) return;
    const host = process.env.IMAP_HOST || (/yandex/i.test(MAIL.host) ? 'imap.yandex.com' : '');
    if (!host) return;
    const q = x => '"' + String(x).replace(/[\\"]/g, '\\$&') + '"';
    const data = Buffer.from(raw, 'utf8');
    const folder = process.env.IMAP_SENT || 'Sent';
    const sock = tlsLib.connect({ host, port: +process.env.IMAP_PORT || 993, servername: host, rejectUnauthorized: process.env.IMAP_TLS_REJECT !== '0' });
    let buf = '', step = 0, fin = false;
    const end = why => { if (fin) return; fin = true; if (why) console.log('[mail] copy to Sent folder not saved: ' + why); try { sock.destroy(); } catch (e) { /* closed */ } };
    sock.setTimeout(20000, () => end('timeout'));
    sock.on('error', e => end(e.message));
    sock.on('close', () => end(step >= 4 ? '' : 'connection closed early'));
    sock.on('data', d => {
      buf += d.toString('utf8');
      if (step === 0 && /^\* (OK|PREAUTH)/m.test(buf)) { buf = ''; step = 1; sock.write('a1 LOGIN ' + q(MAIL.user) + ' ' + q(MAIL.pass) + '\r\n'); }
      else if (step === 1 && /^a1 (OK|NO|BAD)/m.test(buf)) {
        if (!/^a1 OK/m.test(buf)) return end('login refused (is IMAP switched on for this mailbox?)');
        buf = ''; step = 2; sock.write('a2 APPEND ' + q(folder) + ' (\\Seen) {' + data.length + '}\r\n');
      }
      else if (step === 2 && /^(\+ |a2 (NO|BAD))/m.test(buf)) {
        if (!/^\+ /m.test(buf)) return end('Sent folder not accepted: ' + buf.trim().slice(0, 120));
        buf = ''; step = 3; sock.write(data); sock.write('\r\n');
      }
      else if (step === 3 && /^a2 (OK|NO|BAD)/m.test(buf)) {
        const ok = /^a2 OK/m.test(buf); buf = ''; step = 4; sock.write('a3 LOGOUT\r\n');
        setTimeout(() => end(ok ? '' : 'save refused'), 200);
      }
    });
  } catch (e) { console.log('[mail] copy to Sent folder failed: ' + e.message); }
}
const emailCodes = new Map(); const pwCodes = new Map(); const mailAddCodes = new Map();
const maskMail = e => prMail(e);


// ---------- HTTP ----------
function json(res, code, obj) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}
function body(req, max) { // read once, the same answer for everybody who asks
  if (req.bodyP) return req.bodyP;
  return req.bodyP = new Promise((ok, bad) => {
    let s = '';
    req.on('data', d => { s += d; if (s.length > (max || 20000)) { bad(new Error('too big')); req.destroy(); } });
    req.on('end', () => { try { ok(s ? JSON.parse(s) : {}); } catch (e) { bad(e); } });
  });
}
const MIME = { '.pdf': 'application/pdf', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json', '.css': 'text/css', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
let verIs = '', verAt = 0; const pageMem = {};
function version() {
  if (verIs && now() - verAt < 5000) return verIs;
  try {
    const h = crypto.createHash('sha1');
    for (const f of FILES) { try { const st = fs.statSync(path.join(PUB, f)); h.update(f + st.size + st.mtimeMs); } catch (e) { /* missing */ } }
    verAt = now(); return verIs = h.digest('hex').slice(0, 12);
  } catch (e) { return '0'; }
}
function serveStatic(req, res, p) {
  if (p === '/') p = '/xoko.html';
  const name = p.slice(1);
  const f = path.join(PUB, name);
  if (!FILES.includes(name) || !fs.existsSync(f)) { res.writeHead(404); return res.end('Not found'); }
  const ext = path.extname(f);
  const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' };
  headers['Cache-Control'] = (ext === '.png' || ext === '.jpg' || ext === '.webp') ? 'public, max-age=86400' : 'no-cache';
  if (ext === '.html') {
    const v = version(); let m = pageMem[name]; if (!m || m.v !== v) { const html = fs.readFileSync(f, 'utf8').replace('__APP_VER__', v).replace('__BOT__', BOT_NAME); m = pageMem[name] = { v, html: Buffer.from(html), tag: crypto.createHash('sha1').update(html).digest('hex').slice(0, 16) }; }
    headers.ETag = '"' + m.tag + '"'; if (String(req.headers['if-none-match'] || '').includes(m.tag)) { res.writeHead(304, headers); return res.end(); }
    res.writeHead(200, headers); return res.end(m.html);
  }
  res.writeHead(200, headers); fs.createReadStream(f).pipe(res);
}

const IDX_KEY = '8f3c1b7e5a9d4c62b0e7d1f4a6c93e58';
const SEO_FILES = { '/google911b757d8b49a8c4.html': 'google-site-verification: google911b757d8b49a8c4.html', '/yandex_2f7d7a7c35091755.html': '<html><head><meta http-equiv="Content-Type" content="text/html; charset=UTF-8"></head><body>Verification: 2f7d7a7c35091755</body></html>', ['/' + IDX_KEY + '.txt']: IDX_KEY };
const SEO_PAGES = ['/', '/rules-ru.html', '/rules-en.html'];
const pageDay = f => { try { return fs.statSync(path.join(PUB, f === '/' ? 'xoko.html' : f)).mtime.toISOString().slice(0, 10); } catch (e) { return ''; } };
function siteMap() { const alt = '<xhtml:link rel="alternate" hreflang="ru" href="' + SITE + '/rules-ru.html"/><xhtml:link rel="alternate" hreflang="en" href="' + SITE + '/rules-en.html"/>'; return '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' + SEO_PAGES.map(f => '<url><loc>' + SITE + f + '</loc>' + (pageDay(f) ? '<lastmod>' + pageDay(f) + '</lastmod>' : '') + (f === '/' ? '' : alt) + '</url>').join('') + '</urlset>'; }
async function indexNow() { // tells the search engines only when one of the pages really changed
  if (SITE !== 'https://xokogames.com') return; const h = {}; for (const f of SEO_PAGES) try { h[f] = crypto.createHash('sha1').update(fs.readFileSync(path.join(PUB, f === '/' ? 'xoko.html' : f))).digest('hex'); } catch (e) { /* no page */ }
  const old = readJson('indexnow.json', {}), ch = Object.keys(h).filter(f => old[f] !== h[f]); if (!ch.length) return; let ok = 0;
  for (const e of ['https://yandex.com/indexnow', 'https://api.indexnow.org/indexnow']) try { const r = await fetch(e, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: 'xokogames.com', key: IDX_KEY, keyLocation: SITE + '/' + IDX_KEY + '.txt', urlList: ch.map(f => SITE + f) }), signal: AbortSignal.timeout(20000) }); console.log('indexnow', e, r.status); if (r.ok) ok++; } catch (x) { console.error('indexnow', e, x.message); }
  if (ok) saveJson('indexnow.json', h); }
setTimeout(indexNow, 60000);

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  const ip = req.headers['x-forwarded-for'] ? String(req.headers['x-forwarded-for']).split(',')[0].trim() : req.socket.remoteAddress;
  try {
    if (p === '/sw.js') { res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-cache' }); return res.end(fs.readFileSync(path.join(PUB, 'sw.js'))); }
    if (p === '/version.json') return json(res, 200, { v: version() }); if (p === '/robots.txt') { res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end(['User-agent: *', 'Allow: /', 'Disallow: /api/', 'Sitemap: ' + SITE + '/sitemap.xml', ''].join(String.fromCharCode(10))); } if (p === '/sitemap.xml') { res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8' }); return res.end(siteMap()); } if (SEO_FILES[p]) { res.writeHead(200, { 'Content-Type': (p.endsWith('.txt') ? 'text/plain' : 'text/html') + '; charset=utf-8' }); return res.end(SEO_FILES[p]); } if (p === '/tg/' + TG_SECRET && req.method === 'POST') return tgWebhook(req, res);
    if (!p.startsWith('/api/')) { if (SOON) { const k = url.searchParams.get('k') || ''; if (k && sha(k) === SOON_HASH) { res.writeHead(302, { 'Set-Cookie': 'toor_k=' + encodeURIComponent(k) + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000' + (SITE.startsWith('https') ? '; Secure' : ''), Location: '/' }); return res.end(); } if (sha(cookies(req).toor_k || '') !== SOON_HASH && (p === '/' || p.endsWith('.html') || !path.extname(p))) { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }); return res.end(SOON_HTML); } } return serveStatic(req, res, p); }
    if (req.method === 'POST' && !String(req.headers['content-type'] || '').includes('application/json')) return json(res, 415, { error: 'JSON only' });
    if (limited('ip:' + ip, 120, 10000)) return json(res, 429, { error: 'Too many requests, wait a moment' });
    const u = userOf(req); { const xl = req.headers['x-lang']; if (u && (xl === 'ru' || xl === 'en') && u.lg !== xl) { u.lg = xl; saveUsers(); } }
    if (u) { seenAt.set(u.id, now()); if (now() - (u.sn || 0) > 6 * 3600e3) { u.sn = now(); saveUsers(); } }
    if (u && p === '/api/me') keepSession(req, res);

    // --- every address that takes a Player ID: 5 digits or a clear error ---
    if (req.method === 'POST' && /^\/api\/(login|friend|gift|invite|pw\/|pr\/)/.test(p)) { const b = await body(req, 20000); if (b && b.num != null && b.num !== '' && !b.phone && !b.email && !b.contact && !PID.ok(b.num)) return json(res, 400, { error: PID.err }); }
    // --- accounts ---
    if (p === '/api/me' && u) { if (!u.lg) u.lg = /^\s*(ru|uk|be|kk|uz|ky|tg|az)/i.test(req.headers['accept-language'] || 'ru') ? 'ru' : 'en'; bdCheck(u); }
    if (p === '/api/me') return json(res, 200, { gift: u ? popGifts(u.id) : [], inv: u ? (invites.get(u.id) || []).filter(i => now() - i.at < 600000 && tables.has(i.code) && tables.get(i.code).t.phase === 'lobby').map(i => ({ name: i.name, num: i.num, code: i.code, who: tables.get(i.code).t.seats.filter(z => z && !z.bot).map(z => z.name), bots: tables.get(i.code).t.seats.filter(z => z && z.bot).length })) : [], user: u ? publicUser(u) : null, rt: u ? myTable(u.id) : null, bot: BOT_NAME, guestDays: GUEST_DAYS });
    if (p === '/api/guest' && req.method === 'POST') {
      const b = await body(req);
      if (limited('guest:' + ip, 10, 3600e3)) return json(res, 429, { error: 'Too many new players from this network' });
      const nu = u || newUser(b.name);
      if (u && b.name && !u.contact) { u.name = cleanName(b.name) || u.name; saveUsers(); }
      if (!u) startSession(res, nu);
      return json(res, 200, { user: publicUser(nu) });
    }
    if (p === '/api/coinlog') { if (!u) return json(res, 401, { error: 'Sign in first' }); return json(res, 200, { log: (Array.isArray(u.cl) ? u.cl : []).slice(-50).reverse() }); }
    if (p === '/api/games') { if (!u) return json(res, 401, { error: 'Sign in first' }); return json(res, 200, { games: readGames(u.id, 100) }); }
    if (p === '/api/feedback' && req.method === 'POST') {
      const b = await body(req); const tx = String(b.text || '').trim();
      if (tx.length < 2) return json(res, 400, { error: 'Empty message' });
      if (!fbOk(u ? u.id : ip)) return json(res, 429, { error: 'Slow down' });
      const kd = ['idea', 'problem', 'question'].includes(b.kind) ? b.kind : ''; const ct = String(b.contact || '').replace(/[\r\n<>]+/g, ' ').trim().slice(0, 80); const rt = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(ct) ? ct : (mailOf(u) || '');
      const us = u && u.contact ? { tg: u.tg && u.tg.id ? 'tg' : '', email: mailOf(u) ? 'email' : '', phone: phoneOf(u) ? 'phone' : '' }[b.use] || '' : ''; // a saved contact: the real value comes from the account
      const ct2 = us === 'tg' ? 'Telegram' + (u.tg.username ? ' @' + u.tg.username : '') : us === 'email' ? mailOf(u) : us === 'phone' ? phoneOf(u) : ct, how = us || (/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(ct) ? 'email' : '');
      const dv = kd === 'problem' ? String(b.dev || '').replace(/[^\w .,:()\u00B7\u00D7-]+/g, ' ').trim().slice(0, 120) : '', lg = b.lang === 'ru' ? 'Russian' : b.lang === 'en' ? 'English' : '';
      const fid = fbSend('site', u ? u.name + ' · ID ' + prNum(u) : 'Guest, no account', tx, ['🌐 ' + [lg, u ? daysOf(u) + ' days' : '', u ? '🪙 ' + (u.coins || 0) : ''].filter(Boolean).join(' · '), dv ? '📱 ' + dv : ''].filter(x => x.length > 3).join('\n'), { kind: kd, contact: ct2, how, uid: us === 'tg' ? u.id : '', replyTo: how === 'email' ? ct2 : how ? '' : rt, lang: b.lang === 'ru' ? 'ru' : 'en', num: u ? prNum(u) : '', src: b.src === 'code' ? 'code' : '', whoH: u ? '<b>' + fbEsc(u.name) + '</b> · ID ' + prNum(u) + ' · ' + stOf(u) : '' });
      return json(res, 200, { ok: true, id: fid, to: us === 'tg' ? 'Telegram' : us === 'email' ? prMail(ct2) : us === 'phone' ? prPhone(ct2) : ct2 });
    }
    if (p.startsWith('/api/avatar/') && req.method === 'GET') {
      const n = parseInt(p.slice(12), 10); const x = n ? Object.values(db.users).find(y => y.num === n) : null;
      const f = x && x.av ? path.join(AVDIR, String(x.id).replace(/[^A-Za-z0-9_-]/g, '') + '.jpg') : '';
      if (!f || !fs.existsSync(f)) { res.writeHead(404); return res.end('Not found'); }
      res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "sandbox; default-src 'none'" });
      return fs.createReadStream(f).pipe(res);
    }
    if (p.startsWith('/api/myphoto/') && req.method === 'GET') {
      if (!u) { res.writeHead(401); return res.end('Sign in'); }
      const n = parseInt(p.slice(13), 10); const f = (n >= 1 && n <= 4 && u.ph && u.ph[n - 1]) ? phFile(u, n) : '';
      if (!f || !fs.existsSync(f)) { res.writeHead(404); return res.end('Not found'); }
      res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=3600', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "sandbox; default-src 'none'" });
      return fs.createReadStream(f).pipe(res);
    }
    if (p === '/api/avatar' && req.method === 'POST') {
      if (!u) return json(res, 401, { error: 'Sign in first' });
      if (!u.contact) return json(res, 403, { error: 'Register first' });
      if (limited('av:' + u.id, 8, 3600e3)) return json(res, 429, { error: 'Too many changes, try later' });
      const b = await body(req, 120000); const f = path.join(AVDIR, String(u.id).replace(/[^A-Za-z0-9_-]/g, '') + '.jpg');
      const ph = Array.isArray(u.ph) ? u.ph.slice(0, 4) : []; while (ph.length < 4) ph.push(0);
      if (b.del) { const n = parseInt(b.del, 10); if (n >= 1 && n <= 4 && ph[n - 1]) { try { fs.unlinkSync(phFile(u, n)); } catch (e) { /* none */ } ph[n - 1] = 0; u.ph = ph; saveUsers(); seatSync(u); } return json(res, 200, { user: publicUser(u) }); }
      if (b.use) { const n = parseInt(b.use, 10); if (!(n >= 1 && n <= 4) || !ph[n - 1] || !fs.existsSync(phFile(u, n))) return json(res, 400, { error: 'No such photo' }); fs.copyFileSync(phFile(u, n), f); u.av = Date.now(); saveUsers(); seatSync(u); return json(res, 200, { user: publicUser(u) }); }
      if (!b.img) { try { fs.unlinkSync(f); } catch (e) { /* none */ } u.av = 0; saveUsers(); seatSync(u); return json(res, 200, { user: publicUser(u) }); }
      const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(b.img));
      if (!m) return json(res, 400, { error: 'Photo must be a JPEG' });
      const buf = Buffer.from(m[1], 'base64');
      if (buf.length < 500 || buf.length > 80000 || buf[0] !== 0xFF || buf[1] !== 0xD8 || buf[2] !== 0xFF || buf[buf.length - 2] !== 0xFF || buf[buf.length - 1] !== 0xD9) return json(res, 400, { error: 'Bad photo' });
      if (b.save) { const i = ph.findIndex(x => !x); if (i < 0) return json(res, 400, { error: 'You already have 4 photos. Delete one first.' }); fs.writeFileSync(phFile(u, i + 1), buf); ph[i] = Date.now(); u.ph = ph; }
      fs.writeFileSync(f, buf); u.av = Date.now(); saveUsers(); seatSync(u);
      return json(res, 200, { user: publicUser(u) });
    }
    if (p.startsWith('/api/player/') && req.method === 'GET') {
      const t = byNum(p.slice(12)); if (!t) return json(res, 404, { error: 'No such player' });
      return json(res, 200, { player: cardOf(t), rel: u ? relOf(u, t) : 'none', canAdd: !!(u && u.contact) });
    }
    if (p === '/api/friends' && req.method === 'GET') {
      if (!u) return json(res, 401, { error: 'Sign in first' });
      const a = FR(u); const L = ids => ids.map(id => db.users[id]).filter(Boolean);
      return json(res, 200, {
        friends: L(a.f).map(x => ({ ...cardOf(x), blocked: a.b.includes(x.id), online: isOnline(x.id), ing: inGame(x.id) })).sort((p1, p2) => (p1.blocked - p2.blocked) || (p2.online - p1.online) || (p2.ing - p1.ing) || String(p1.name).localeCompare(String(p2.name))),
        incoming: L(a.i).map(cardOf), outgoing: L(a.o).map(cardOf), blocked: L(a.b.filter(id => !a.f.includes(id))).map(cardOf)
      });
    }
    if (p === '/api/gift' && req.method === 'POST') {
      if (!u || !u.verified) return json(res, 403, { error: 'Confirm your account to send coins' });
      if (limited('gift:' + u.id, 20, 3600e3)) return json(res, 429, { error: 'Too many transfers. Wait a little.' });
      const b = await body(req, 1000); const t = byNum(b.num); const amt = Math.floor(Number(b.amount));
      if (!t || relOf(u, t) !== 'friend') return json(res, 400, { error: 'You can send coins only to friends' });
      if (!t.verified) return json(res, 400, { error: 'This player has not confirmed the account yet' });
      if (!(amt >= 1)) return json(res, 400, { error: 'Enter the number of coins' });
      if ((u.coins || 0) < amt) return json(res, 400, { error: 'Not enough coins' });
      u.coins -= amt; t.coins = (t.coins || 0) + amt; clog(u, -amt, 's', { n: t.name, num: t.num }); clog(t, amt, 'r', { n: u.name, num: u.num }); saveUsers();
      gifts.set(t.id, (gifts.get(t.id) || []).concat([{ name: u.name, amt }]).slice(-5));
      return json(res, 200, { user: publicUser(u) });
    }
    if (p === '/api/invite' && req.method === 'POST') {
      if (mustRegister(u)) return json(res, 403, { error: 'register' });
      if (limited('inv:' + u.id, 30, 3600e3)) return json(res, 429, { error: 'Too many invites. Wait a little.' });
      const b = await body(req, 2000); const t = byNum(b.num); const code = String(b.code || '');
      if (!t || relOf(u, t) !== 'friend') return json(res, 400, { error: 'You can invite only friends' });
      const x = tables.get(code);
      if (!x || seatOf(x.t, u.id) < 0) return json(res, 400, { error: 'Sit at a table first' });
      if (x.t.phase !== 'lobby' || !x.t.seats.some(s => !s)) return json(res, 400, { error: 'This table is not open for new players' });
      const list = (invites.get(t.id) || []).filter(i => i.from !== u.id && now() - i.at < 600000);
      list.push({ from: u.id, name: u.name, num: u.num, code, at: now() });
      invites.set(t.id, list.slice(-5));
      return json(res, 200, { ok: true });
    }
    if (p === '/api/invite/no' && req.method === 'POST') {
      if (!u) return json(res, 401, { error: 'Sign in first' });
      const b = await body(req, 500); const code = String(b.code || '');
      invites.set(u.id, (invites.get(u.id) || []).filter(i => i.code !== code));
      return json(res, 200, { ok: true });
    }
    if (p === '/api/friend' && req.method === 'POST') {
      if (!u) return json(res, 401, { error: 'Sign in first' });
      if (!u.contact) return json(res, 403, { error: 'Register first to add friends' });
      const b = await body(req); const t = byNum(b.num); const op = String(b.op || '');
      if (!t || t.id === u.id) return json(res, 404, { error: 'No player with this code' });
      if (limited('fr:' + u.id, 40, 3600e3)) return json(res, 429, { error: 'Too many requests, try later' });
      const A = FR(u), B = FR(t);
      const link = () => { without(A.i, t.id); without(A.o, t.id); without(B.i, u.id); without(B.o, u.id); if (!A.f.includes(t.id)) A.f.push(t.id); if (!B.f.includes(u.id)) B.f.push(u.id); };
      const clear = () => { for (const k of ['f', 'i', 'o']) { without(A[k], t.id); without(B[k], u.id); } };
      if (op === 'add') {
        if (A.b.includes(t.id) || B.b.includes(u.id) || !t.contact) return json(res, 400, { error: 'Cannot send a request to this player' });
        if (A.f.includes(t.id) || A.o.includes(t.id)) { /* already */ }
        else if (A.i.includes(t.id)) { if (A.f.length >= FRMAX || B.f.length >= FRMAX) return json(res, 400, { error: 'Friends list is full (50)' }); link(); }
        else { if (A.f.length >= FRMAX) return json(res, 400, { error: 'Friends list is full (50)' }); if (A.o.length >= 50 || B.i.length >= 50) return json(res, 400, { error: 'Too many pending requests' }); A.o.push(t.id); B.i.push(u.id); }
      } else if (op === 'accept') {
        if (!A.i.includes(t.id)) return json(res, 400, { error: 'No request from this player' });
        if (A.f.length >= FRMAX || B.f.length >= FRMAX) return json(res, 400, { error: 'Friends list is full (50)' });
        link();
      } else if (op === 'decline') { without(A.i, t.id); without(B.o, u.id); }
      else if (op === 'cancel') { without(A.o, t.id); without(B.i, u.id); }
      else if (op === 'remove') { without(A.f, t.id); without(B.f, u.id); }
      else if (op === 'block') { for (const k of ['i', 'o']) { without(A[k], t.id); without(B[k], u.id); } without(B.f, u.id); if (!A.b.includes(t.id)) A.b.push(t.id); }
      else if (op === 'unblock') { without(A.b, t.id); if (A.f.includes(t.id) && !B.f.includes(u.id) && B.f.length < FRMAX) B.f.push(u.id); }
      else return json(res, 400, { error: 'Bad action' });
      saveUsers();
      return json(res, 200, { rel: relOf(u, t), user: publicUser(u) });
    }
    if (p === '/api/name' && req.method === 'POST') {
      if (!u) return json(res, 401, { error: 'Sign in first' });
      const b = await body(req); const n = cleanName(b.name);
      if (!n) return json(res, 400, { error: 'Type a name' });
      u.name = n; saveUsers(); seatSync(u);
      return json(res, 200, { user: publicUser(u) });
    }
    if (p === '/api/top') {
      const list = Object.values(db.users).filter(x => x.stats && x.stats.games > 0).map(x => ({ id: x.id, num: x.num || 0, name: x.name, games: x.stats.games, wins: x.stats.wins || 0, s2: x.stats.s2 || 0, s3: x.stats.s3 || 0, cp: x.stats.cp || 0 })).sort((a, b) => b.wins - a.wins || b.s2 - a.s2 || b.s3 - a.s3 || a.games - b.games); // gold, silver, bronze, then fewer games
      const mi = u ? list.findIndex(x => x.id === u.id) : -1;
      return json(res, 200, { top: list.slice(0, 20).map((x, i) => ({ rank: i + 1, num: x.num, name: x.name, games: x.games, wins: x.wins, s2: x.s2, s3: x.s3, cp: x.cp, me: !!u && x.id === u.id })), me: mi >= 0 ? { rank: mi + 1, games: list[mi].games, wins: list[mi].wins, s2: list[mi].s2, s3: list[mi].s3, cp: list[mi].cp } : null, total: list.length });
    }
    if (p === '/api/buy-deck' && req.method === 'POST') {
      if (!u) return json(res, 401, { error: 'Sign in first' });
      if (!u.contact) return json(res, 403, { error: 'Register first' });
      const b = await body(req); const d = String(b.deck || ''); const price = DECK_PRICE[d];
      if (!price) return json(res, 400, { error: 'No such deck' });
      u.decks = Array.isArray(u.decks) ? u.decks : [];
      if (u.decks.includes(d)) return json(res, 200, { user: publicUser(u) });
      if ((u.coins || 0) < price) return json(res, 400, { error: 'Not enough coins: this costs ' + price + ' 🪙. Win games to earn coins.' });
      u.coins -= price; u.decks.push(d); clog(u, -price, 'd', { d }); saveUsers();
      return json(res, 200, { user: publicUser(u) });
    }
    if (p === '/api/register' && req.method === 'POST') {
      const b = await body(req);
      const c = cleanContact(b.contact);
      if (!c) return json(res, 400, { error: 'Type a valid email or phone number' });
      if (String(b.password || '').length < 6) return json(res, 400, { error: 'Password: at least 6 characters' });
      const other = findByContact(c.value);
      if (other && (!u || other.id !== u.id)) return json(res, 409, { error: 'This email or phone is already registered. Sign in instead.' });
      const me = u || newUser(b.name);
      if (b.name) me.name = cleanName(b.name) || me.name;
      me.contact = c; me.pass = hashPass(String(b.password)); saveUsers(); seatSync(me);
      if (!u) startSession(res, me);
      const code = tgCode('confirm', me.id);
      const recovery = rcMake(me, 'rc');
      return json(res, 200, { user: publicUser(me), recovery, telegram: `https://t.me/${BOT_NAME}?start=c_${code}` });
    }
    if (p === '/api/confirm-link' && req.method === 'POST') {
      if (!u || !u.contact) return json(res, 400, { error: 'Register first' });
      return json(res, 200, { telegram: `https://t.me/${BOT_NAME}?start=c_${tgCode('confirm', u.id)}` });
    }
    if (p === '/api/email/send' && req.method === 'POST') {
      if (!u || !u.contact || u.contact.kind !== 'email') return json(res, 400, { error: 'Register with an email first' });
      if (u.verified) return json(res, 400, { error: 'Already confirmed' });
      if (!mailOn()) return json(res, 503, { error: 'Email codes are not available yet' });
      { const w = limited('mail:' + u.id, 3, 3600e3) || limited('mailip:' + ip, 60, 3600e3); if (w) return json(res, 429, { error: waitMsg(w) }); }
      const code = String(crypto.randomInt(100000, 1000000));
      emailCodes.set(u.id, { code, at: now(), tries: 0 });
      try { await cMail('ok', u, code, u.contact.value, langOf(u) === 'ru') }
      catch (e) { console.error('mail failed:', e.message); emailCodes.delete(u.id); return json(res, 502, { error: 'Could not send the email. Try later.' }); }
      return json(res, 200, { ok: true, to: u.contact.value });
    }
    if (p === '/api/phone/set' && req.method === 'POST') {
      if (!u) return json(res, 401, { error: 'Sign in first' });
      if (limited('phs:' + u.id, 20, 3600e3)) return json(res, 429, { error: 'Too many tries. Wait a little.' });
      const b = await body(req, 400);
      const raw = String(b.phone || '').trim();
      if (u.contact && u.contact.kind === 'phone') { // sign-in phone: change it with the password, no SMS yet
        if (!u.pass || !checkPass(String(b.pw || ''), u.pass)) return json(res, 400, { error: 'Wrong current password' });
        const c2 = cleanContact(raw);
        if (!c2 || c2.kind !== 'phone') return json(res, 400, { error: 'Type a valid phone number' });
        if (c2.value === u.contact.value) return json(res, 400, { error: 'This is already your number' });
        const o = findByContact(c2.value); if (o && o.id !== u.id) return json(res, 400, { error: 'This number is already used by another account' });
        u.contact.value = c2.value; u.phoneOk = false; saveUsers();
        return json(res, 200, { ok: true, user: publicUser(u) });
      }
      if (!raw) { delete u.phone; saveUsers(); return json(res, 200, { ok: true, user: publicUser(u) }); }
      const c = cleanContact(raw);
      if (!c || c.kind !== 'phone') return json(res, 400, { error: 'Type a valid phone number' });
      u.phone = c.value; saveUsers();
      return json(res, 200, { ok: true, user: publicUser(u) });
    }
    if (p === '/api/tgchg/start' && req.method === 'POST') {
      if (!u || !u.tg) return json(res, 400, { error: 'Link Telegram first' });
      let rec = tgChg.get(u.id);
      if (!rec || now() - rec.at > 540000) {
        if (limited('tgchg:' + u.id, 5, 3600e3)) return json(res, 429, { error: 'Too many codes. Try later.' });
        rec = { code: String(crypto.randomInt(100000, 1000000)), at: now(), tries: 0 }; tgChg.set(u.id, rec);
        tgPic(u.tg.id, (u.tg.lang || 'ru') === 'ru' ? 'tg-tgchg-ru.png' : 'tg-tgchg-en.png', T.t(u.tg.lang || 'ru', 'tgchgCode', { num: u.num, who: whoOf(u, (u.tg.lang || 'ru') === 'ru'), code: rec.code }), codeKb(rec.code, (u.tg.lang || 'ru') === 'ru')).catch(() => {});
      }
      return json(res, 200, { ok: true, telegram: `https://t.me/${BOT_NAME}?start=o_${tgCode('oldtg', u.id)}` });
    }
    if (p === '/api/tgchg/ok' && req.method === 'POST') {
      if (!u || !u.tg) return json(res, 400, { error: 'Link Telegram first' });
      const b = await body(req, 500);
      if (b.pw) {
        if (limited('pwc:' + u.id, 10, 3600e3)) return json(res, 429, { error: 'Too many tries. Wait a little.' });
        if (!u.pass || !checkPass(String(b.pw), u.pass)) return json(res, 400, { error: 'Wrong current password' });
      } else {
        const rec = tgChg.get(u.id);
        if (!rec || now() - rec.at > 600000) { tgChg.delete(u.id); return json(res, 400, { error: 'The code expired. Send a new one.' }); }
        if (++rec.tries > 5) { tgChg.delete(u.id); return json(res, 400, { error: 'Too many wrong tries. Send a new code.' }); }
        if (String(b.code || '').trim() !== rec.code) return json(res, 400, { error: 'Wrong code' });
      }
      tgChg.delete(u.id); const code = tgCode('newtg', u.id); tgCodes.get(code).old = u.tg.id;
      return json(res, 200, { code, telegram: `https://t.me/${BOT_NAME}?start=n_${code}` });
    }
    if (p === '/api/tgchg/check' && req.method === 'POST') {
      const b = await body(req, 300); const x = tgCodes.get(String(b.code || ''));
      if (!u || !x || x.kind !== 'newtg' || x.uid !== u.id) return json(res, 404, { error: 'Link expired. Try again.' });
      if (!x.done) { const why = x.why; x.why = ''; return json(res, 200, { waiting: true, why: why || '' }); }
      tgCodes.delete(String(b.code)); return json(res, 200, { user: publicUser(u) });
    }
    if (p === '/api/mailchg/start' && req.method === 'POST') {
      if (!u || !mailOf(u)) return json(res, 400, { error: 'Add an email first' });
      if (!mailOn()) return json(res, 503, { error: 'Email codes are not available yet' });
      const b = await body(req, 200); let rec = mailChg.get(u.id);
      if (!rec || b.again || now() - rec.at > 540000) {
        { const w = limited('mailchg:' + u.id, 4, 3600e3); if (w) return json(res, 429, { error: waitMsg(w) }); }
        rec = { code: String(crypto.randomInt(100000, 1000000)), at: now(), tries: 0 }; mailChg.set(u.id, rec);
        try { await cMail('chg', u, rec.code, mailOf(u), langOf(u) === 'ru') }
        catch (e) { console.error('mail failed:', e.message); mailChg.delete(u.id); return json(res, 502, { error: 'Could not send the email. Try later.' }); }
      }
      return json(res, 200, { ok: true });
    }
    if (p === '/api/mailchg/ok' && req.method === 'POST') {
      if (!u || !mailOf(u)) return json(res, 400, { error: 'Add an email first' });
      const b = await body(req, 500);
      if (b.pw) {
        if (limited('pwc:' + u.id, 10, 3600e3)) return json(res, 429, { error: 'Too many tries. Wait a little.' });
        if (!u.pass || !checkPass(String(b.pw), u.pass)) return json(res, 400, { error: 'Wrong current password' });
      } else {
        const rec = mailChg.get(u.id);
        if (!rec || now() - rec.at > 600000) { mailChg.delete(u.id); return json(res, 400, { error: 'The code expired. Send a new one.' }); }
        if (++rec.tries > 5) { mailChg.delete(u.id); return json(res, 400, { error: 'Too many wrong tries. Send a new code.' }); }
        if (String(b.code || '').trim() !== rec.code) return json(res, 400, { error: 'Wrong code' });
      }
      mailChg.delete(u.id); const t = rid(24); mailTk.set(u.id, { t, at: now() }); return json(res, 200, { ok: true, ticket: t });
    }
    if (p === '/api/mailadd/send' && req.method === 'POST') {
      if (!u || !u.contact) return json(res, 400, { error: 'Register first' });
      const b = await body(req, 300); const chg = !!b.change;
      if (mailOf(u) && !chg) return json(res, 400, { error: 'This account already has an email' });
      if (chg && !mailOf(u)) return json(res, 400, { error: 'Add an email first' });
      if (chg) { const k = mailTk.get(u.id); if (!k || !b.ticket || k.t !== b.ticket || now() - k.at > 20 * 60000) return json(res, 400, { error: 'Confirm the old email first' }); }
      if (!mailOn()) return json(res, 503, { error: 'Email codes are not available yet' });
      const c = cleanContact(b.email);
      if (!c || c.kind !== 'email') return json(res, 400, { error: 'Type a valid email' });
      if (chg && c.value === mailOf(u)) return json(res, 400, { error: 'This is already your email' });
      if (findByContact(c.value)) return json(res, 400, { error: 'This email is already used by another account' });
      { const w = limited('mailadd:' + u.id + ':' + c.value, 3, 3600e3) || limited('mailadd:' + u.id, 6, 3600e3) || limited('mailaddip:' + ip, 30, 3600e3); if (w) return json(res, 429, { error: waitMsg(w) }); }
      const code = String(crypto.randomInt(100000, 1000000));
      mailAddCodes.set(u.id, { code, email: c.value, at: now(), tries: 0, change: chg });
      try { await cMail('add', u, code, c.value, langOf(u) === 'ru') }
      catch (e) { console.error('mail failed:', e.message); mailAddCodes.delete(u.id); return json(res, 502, { error: 'Could not send the email. Try later.' }); }
      return json(res, 200, { ok: true, to: c.value });
    }
    if (p === '/api/mailadd/check' && req.method === 'POST') {
      if (!u || !u.contact) return json(res, 400, { error: 'Ask for a code first' });
      if (limited('mailaddchk:' + ip, 300, 3600e3)) return json(res, 429, { error: 'Too many tries. Wait a little.' });
      const b = await body(req, 300); const rec = mailAddCodes.get(u.id);
      if (!rec) return json(res, 400, { error: 'Ask for a code first' });
      if (mailOf(u) && !rec.change) return json(res, 400, { error: 'Ask for a code first' });
      if (now() - rec.at > 600000) { mailAddCodes.delete(u.id); return json(res, 400, { error: 'The code expired. Send a new one.' }); }
      if (++rec.tries > 5) { mailAddCodes.delete(u.id); return json(res, 400, { error: 'Too many wrong tries. Send a new code.' }); }
      if (String(b.code || '').trim() !== rec.code) return json(res, 400, { error: 'Wrong code' });
      if (findByContact(rec.email)) { mailAddCodes.delete(u.id); return json(res, 400, { error: 'This email is already used by another account' }); }
      mailAddCodes.delete(u.id);
      if (rec.change) { const oldM = mailOf(u); mailTk.delete(u.id); mailChanged(u, oldM, rec.email, langOf(u) === 'ru').catch(() => {}); if (u.contact.kind === 'email') u.contact.value = rec.email; else u.mail = rec.email; u.verified = true; saveUsers(); return json(res, 200, { user: publicUser(u) }); }
      const was = !!u.verified; u.mail = rec.email; u.verified = true; confirmed(u, 'mail', mailKey(rec.email), was);
      return json(res, 200, { user: publicUser(u) });
    }
    if (p === '/api/pw/change' && req.method === 'POST') {
      if (!u || !u.pass) return json(res, 400, { error: 'This account has no password' });
      if (limited('pwc:' + u.id, 10, 3600e3)) return json(res, 429, { error: 'Too many tries. Wait a little.' });
      const b = await body(req, 500);
      if (!checkPass(String(b.old || ''), u.pass)) return json(res, 400, { error: 'Wrong current password' });
      const pw = String(b.password || ''); if (pw.length < 6 || pw.length > 100) return json(res, 400, { error: 'Password: at least 6 characters' });
      u.pass = hashPass(pw); saveUsers();
      return json(res, 200, { ok: true });
    }
    if ((p === '/api/rc/show' || p === '/api/rc/new') && req.method === 'POST') { // open the code again or make a new one: the password, or 6 digits from his own Telegram or email. rc/new also takes the ticket of rc/show (10 minutes)
      if (!u || !u.contact) return json(res, 400, { error: 'Register first' });
      if (limited('rcp:' + u.id, 60, 3600e3)) return json(res, 429, { error: 'Too many tries. Wait a little.' });
      const b = await body(req, 500), tk = p === '/api/rc/new' && b.ticket ? rcTickets.get('s' + b.ticket) : null;
      if (tk && tk.uid === u.id && now() - tk.at < 600000) rcTickets.delete('s' + b.ticket);
      else if (b.code) {
        const q = rcSelf.get(u.id); if (!q || now() - q.at > 600000) return json(res, 400, { error: 'The code expired. Send a new one.' });
        if (++q.tries > 5) { rcSelf.delete(u.id); return json(res, 400, { error: 'Too many wrong tries. Send a new code.' }); }
        if (String(b.code).trim() !== q.code) return json(res, 400, { error: 'Wrong code' });
        rcSelf.delete(u.id);
      } else {
        if (limited('rcw:' + u.id, 5, 600e3)) return json(res, 429, { error: 'Too many tries. Wait a little.' });
        if (!u.pass || !checkPass(String(b.password || ''), u.pass)) return json(res, 400, { error: 'Wrong current password' });
        hits.delete('rcw:' + u.id);
      }
      const old = p === '/api/rc/show' && u.rc ? rcDec(u.id, u.rc.e) : '';
      const recovery = old ? old.match(/.{4}/g).join('-') : rcMake(u, 'rc'), ticket = rid(24);
      for (const [k, v] of rcTickets) if (now() - v.at > 900000) rcTickets.delete(k);
      rcTickets.set('s' + ticket, { uid: u.id, at: now(), code: '' });
      return json(res, 200, { user: publicUser(u), recovery, ticket, fresh: !old });
    }
    if (p === '/api/bday' && req.method === 'POST') {
      if (!u || !u.contact) return json(res, 400, { error: 'Register first' });
      const b = await body(req, 200), d = Math.floor(+b.d), m = Math.floor(+b.m), mx = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
      if (!mx || !(d >= 1 && d <= mx)) return json(res, 400, { error: 'Bad date' });
      if (u.bd && u.bd.d === d && u.bd.m === m) return json(res, 200, { user: publicUser(u) });
      if (u.bd && now() - u.bd.at < 365 * 864e5) return json(res, 400, { error: 'You can change the date once a year' });
      u.bd = { d, m, at: now() }; saveUsers(); return json(res, 200, { user: publicUser(u) });
    }
    if (p === '/api/bday/seen' && req.method === 'POST') { if (u && u.bdn) { delete u.bdn; saveUsers(); } return json(res, 200, { ok: true }); }
    if (p === '/api/rc/send' && req.method === 'POST') { // a signed-in player without a password (or who forgot it): 6 digits to his own Telegram or email
      if (!u || !u.contact) return json(res, 400, { error: 'Register first' });
      const b = await body(req, 300), tgv = b.via === 'tg';
      if (tgv ? !(BOT_TOKEN && u.tg && u.tg.id) : !(mailOn() && mailOf(u) && u.verified)) return json(res, 400, { error: tgv ? 'Telegram codes are not available yet' : 'Email codes are not available yet' });
      { const w = limited('rcs:' + u.id, 4, 3600e3); if (w) return json(res, 429, { error: waitMsg(w) }); }
      const code = String(crypto.randomInt(100000, 1000000)), rl = langOf(u) === 'ru', t = '🔐 <b>XOKO GAMES — ' + (rl ? 'Код восстановления' : 'Recovery code') + '</b>\n\n' + whoOf(u, rl) + '\n\n🔐 ' + (rl ? 'Ваши 6 цифр:' : 'Your 6 digits:') + '\n<code>' + code + '</code>\n⏱ ' + (rl ? 'Действуют 10 минут, один раз\n\nВведите их в Профиле, и код восстановления откроется.\n\n🛡️ Никому их не говорите.' : 'Valid for 10 minutes · Single use\n\nType them in Profile, and the recovery code opens.\n\n🛡️ Never share them.') + '\n\n<b>XOKO Games</b> ♠️ ♥️ ♣️ ♦️';
      rcSelf.set(u.id, { code, at: now(), tries: 0 });
      try { if (tgv) await tgPic(u.tg.id, langOf(u) === 'ru' ? 'tg-rc-ru.png' : 'tg-rc-en.png', t, codeKb(code, langOf(u) === 'ru')); else await cMail('rc', u, code, mailOf(u), langOf(u) === 'ru'); }
      catch (e) { console.error('rc send', e.message); rcSelf.delete(u.id); return json(res, 502, { error: tgv ? 'Could not write in Telegram. Try later.' : 'Could not send the email. Try later.' }); }
      return json(res, 200, { ok: true, to: tgv ? 'Telegram' : maskMail(mailOf(u)) });
    }
    if (p.startsWith('/api/pr/') && req.method === 'POST') return prApi(p, req, res, ip, u);
    if (p === '/api/pw/code' && req.method === 'POST') { // phone or ID + code. The answer never says which one is wrong
      if (limited('rcchk:' + ip, 40, 3600e3)) return json(res, 429, { error: 'Too many tries. Wait a little.' });
      const b = await body(req, 400); const x = byWho(b);
      if (!x || !rcOk(x, b.code)) return json(res, 400, { error: 'Wrong number or recovery code' });
      for (const [k, v] of rcTickets) if (now() - v.at > 900000) rcTickets.delete(k);
      const ticket = rid(24); rcTickets.set(ticket, { uid: x.id, at: now(), code: rcClean(b.code) }); return json(res, 200, { ok: true, ticket });
    }
    if (p === '/api/pw/new' && req.method === 'POST') {
      if (limited('pwchk:' + ip, 300, 3600e3)) return json(res, 429, { error: 'Too many tries. Wait a little.' });
      const b = await body(req, 500), rec = rcTickets.get(String(b.ticket || '')), x = rec && db.users[rec.uid];
      if (!x || now() - rec.at > 900000 || !rcOk(x, rec.code)) return json(res, 400, { error: 'Enter the recovery code again' });
      const pw = String(b.password || ''); if (pw.length < 6 || pw.length > 100) return json(res, 400, { error: 'Password: at least 6 characters' });
      rcTickets.delete(String(b.ticket)); x.pass = hashPass(pw); delete x.rh; const recovery = rcMake(x, 'rc');
      endOthers(x.id); startSession(res, x); pwNotice(x); return json(res, 200, { user: publicUser(x), recovery });
    }
    if (p === '/api/pw/help' && req.method === 'POST') return json(res, 400, { error: 'Open the site again' });
    if (p === '/api/pw/opts' && req.method === 'POST') { // which ways can this account reset its password (only these are shown)
      if (limited('pwopt:' + ip, 120, 3600e3)) return json(res, 429, { error: 'Too many tries. Wait a little.' });
      const b = await body(req, 300); const x = byNumOrMail(b);
      if (!x) return json(res, 200, { mail: mailOn() ? '*' : '', tg: !!BOT_TOKEN }); // unknown ID: same answer as an account with both ways
      return json(res, 200, { mail: (mailOn() && mailOf(x)) ? maskMail(mailOf(x)) : '', tg: !!(BOT_TOKEN && x.tg && x.tg.id) });
    }
    if (p === '/api/pw/send' && req.method === 'POST') {
      const b = await body(req, 300); const x = byNumOrMail(b);
      if (b.via === 'tg') { // code goes to the player's own Telegram chat with the bot
        if (!BOT_TOKEN) return json(res, 503, { error: 'Telegram codes are not available yet' });
        if (limited('pwip:' + ip, 60, 3600e3)) return json(res, 429, { error: 'Too many codes. Try later.' });
        if (x && x.tg && x.tg.id && !limited('pw:' + x.id, 3, 3600e3)) {
          const code = String(crypto.randomInt(100000, 1000000));
          pwCodes.set(x.id, { code, at: now(), tries: 0 });
          if (!x.num) publicUser(x);
          const ru = (b.lang === 'ru' || b.lang === 'en') ? b.lang === 'ru' : x.tg.lang === 'ru';
          const text = ru ? '🔑 <b>XOKO GAMES: сброс пароля</b>\n🆔 ID игрока: <b>' + x.num + '</b>\n\nВаш код: <code>' + code + '</code>\nВведите его в игре, чтобы задать новый пароль. Код действует 10 минут.\n\nЕсли это были не вы, просто проигнорируйте сообщение: пароль не изменится.'
            : '🔑 <b>XOKO GAMES: password reset</b>\n🆔 Player ID: <b>' + x.num + '</b>\n\nYour code: <code>' + code + '</code>\nEnter it in the game to set a new password. It works for 10 minutes.\n\nIf this was not you, just ignore this message: your password stays the same.';
          try { const r = await tgOnce('sendMessage', { chat_id: x.tg.id, text, parse_mode: 'HTML' }, 10000); if (!r.ok) throw new Error(r.description || 'telegram refused'); }
          catch (e) { console.error('tg code failed:', e.message); pwCodes.delete(x.id); }
        }
        return json(res, 200, { ok: true }); // same answer for every ID
      }
      if (!mailOn()) return json(res, 503, { error: 'Email codes are not available yet' });
      if (limited('pwip:' + ip, 60, 3600e3)) return json(res, 429, { error: 'Too many codes. Try later.' });
      if (x && mailOf(x) && !limited('pw:' + x.id, 3, 3600e3)) {
        const code = String(crypto.randomInt(100000, 1000000));
        pwCodes.set(x.id, { code, at: now(), tries: 0, via: 'mail' });
        try { const ru = (b.lang === 'ru' || b.lang === 'en') ? b.lang === 'ru' : langOf(x) === 'ru', L = (e, r) => ru ? r : e; await sendMail(mailOf(x), 'XOKO: ' + code + ' — ' + L('your password code', 'код для нового пароля'), L('Your code: ', 'Ваш код: ') + code + '\n' + L('Valid for 10 minutes, single use.', 'Действует 10 минут, один раз.') + '\n\nhttps://xokogames.com/', { html: mailPage(L('Password reset', 'Сброс пароля'), mailHi(x, ru) + mailBox(L('Your code', 'Ваш код'), code, L('Valid for 10 minutes &middot; Single use', 'Действует 10 минут, один раз')) + mailSafe(L('Never share this code.', 'Никому не говорите код.'), L('If this was not you, do nothing: your password stays the same.', 'Если это были не вы, ничего не делайте: пароль не изменится.')) + mailBye(ru), ru) }); }
        catch (e) { console.error('mail failed:', e.message); pwCodes.delete(x.id); }
      }
      return json(res, 200, { ok: true }); // same answer for every ID: nobody can probe which IDs exist
    }
    if (p === '/api/pw/reset' && req.method === 'POST') {
      if (limited('pwchk:' + ip, 300, 3600e3)) return json(res, 429, { error: 'Too many tries. Wait a little.' });
      const b = await body(req, 500); const x = byNumOrMail(b); const rec = x && pwCodes.get(x.id);
      if (!rec || now() - rec.at > 600000) return json(res, 400, { error: 'The code expired. Send a new one.' });
      if (++rec.tries > 5) { pwCodes.delete(x.id); return json(res, 400, { error: 'Too many wrong tries. Send a new code.' }); }
      if (String(b.code || '').trim() !== rec.code) return json(res, 400, { error: 'Wrong code' });
      const pw = String(b.password || ''); if (pw.length < 6 || pw.length > 100) return json(res, 400, { error: 'Password: at least 6 characters' });
      pwCodes.delete(x.id); const was = !!x.verified; x.pass = hashPass(pw); x.verified = true; if (rec.via === 'mail') confirmed(x, 'mail', mailKey(mailOf(x)), was); else saveUsers();
      endOthers(x.id); startSession(res, x); pwNotice(x);
      return json(res, 200, { user: publicUser(x) });
    }
    if (p === '/api/email/check' && req.method === 'POST') {
      if (!u || !u.contact || u.contact.kind !== 'email') return json(res, 400, { error: 'Register with an email first' });
      if (limited('mailchk:' + ip, 300, 3600e3)) return json(res, 429, { error: 'Too many tries. Wait a little.' });
      const b = await body(req, 300); const rec = emailCodes.get(u.id);
      if (!rec || now() - rec.at > 600000) return json(res, 400, { error: 'The code expired. Send a new one.' });
      if (++rec.tries > 5) { emailCodes.delete(u.id); return json(res, 400, { error: 'Too many wrong tries. Send a new code.' }); }
      if (String(b.code || '').trim() !== rec.code) return json(res, 400, { error: 'Wrong code' });
      emailCodes.delete(u.id); const was = !!u.verified; u.verified = true; confirmed(u, 'mail', mailKey(u.contact.value), was);
      return json(res, 200, { user: publicUser(u) });
    }
    if (p === '/api/login' && req.method === 'POST') {
      const b = await body(req);
      if (limited('login:' + ip, 10, 600000)) return json(res, 429, { error: 'Too many tries. Wait 10 minutes.' });
      const num = b.num != null ? String(b.num).trim() : '';
      const c = num ? null : cleanContact(b.contact);
      const x = num ? byNum(num) : c && (findByContact(c.value) || oldPhone(c.value));
      if (!x || !x.pass || !checkPass(String(b.password || ''), x.pass)) return json(res, 401, { error: num ? 'Wrong ID or password' : 'Wrong email/phone or password' });
      if (c && c.kind === 'phone' && x.contact && x.contact.kind === 'phone' && x.contact.value !== c.value) { x.contact.value = c.value; saveUsers(); } // the wrong old number is corrected
      startSession(res, x);
      return json(res, 200, { user: publicUser(x), ...rcAuto(x) });
    }
    if (p === '/api/login-telegram' && req.method === 'POST') {
      const code = tgCode('login', u && !u.contact && !u.tg ? u.id : undefined);
      return json(res, 200, { code, telegram: `https://t.me/${BOT_NAME}?start=l_${code}` });
    }
    if (p === '/api/login-telegram/name' && req.method === 'POST') {
      const b = await body(req, 500); const x = tgCodes.get(String(b.code || ''));
      if (!x || x.kind !== 'login' || x.approvedUid) return json(res, 404, { error: 'Link expired. Try again.' });
      x.name = cleanName(b.name); return json(res, 200, { ok: true });
    }
    if (p === '/api/login-telegram/check' && req.method === 'POST') {
      const b = await body(req); const x = tgCodes.get(String(b.code || ''));
      if (!x || x.kind !== 'login') return json(res, 404, { error: 'Link expired. Try again.' });
      if (!x.approvedUid) return json(res, 200, { waiting: true });
      tgCodes.delete(String(b.code));
      const nu = db.users[x.approvedUid];
      startSession(res, nu);
      return json(res, 200, { user: publicUser(nu), ...rcAuto(nu) });
    }
    if (p === '/api/weblink' && req.method === 'POST') {
      const b = await body(req); const uid = webLinks.get(String(b.code || ''));
      if (!uid || !db.users[uid]) return json(res, 404, { error: 'This sign-in link is used or expired. Ask the bot for a new one with /code.' });
      webLinks.delete(String(b.code));
      startSession(res, db.users[uid]);
      return json(res, 200, { user: publicUser(db.users[uid]) });
    }
    if (p === '/api/login-code' && req.method === 'POST') {
      const b = await body(req); const d = String(b.code || '').replace(/\D/g, '');
      if (limited('lc:' + ip, 10, 600000)) return json(res, 429, { error: 'Too many tries. Wait 10 minutes.' });
      const x = digitCodes.get(d);
      if (!x || now() - x.at > 10 * 60000 || !db.users[x.uid]) return json(res, 401, { error: 'Wrong or expired code' });
      digitCodes.delete(d);
      if (b.name && now() - (db.users[x.uid].createdAt || 0) < 15 * 60000) { db.users[x.uid].name = cleanName(b.name) || db.users[x.uid].name; saveUsers(); }
      startSession(res, db.users[x.uid]);
      return json(res, 200, { user: publicUser(db.users[x.uid]), ...rcAuto(db.users[x.uid]) });
    }
    if (p === '/api/logout' && req.method === 'POST') { endSession(req, res); return json(res, 200, { ok: true }); }

    // --- tables ---
    if (!u) return json(res, 401, { error: 'Sign in first' });
    if (p === '/api/table' && req.method === 'POST') {
      if (mustRegister(u)) return json(res, 403, { error: 'register' });
      if (limited('table:' + u.id, 20, 3600e3)) return json(res, 429, { error: 'Too many tables. Wait a little.' });
      const code = code4();
      const t = G.newTable(code, u.id);
      t.seats[0] = { uid: u.id, name: u.name };
      tables.set(code, { t, chat: [], subs: new Set() });
      saveTables();
      return json(res, 200, { code });
    }
    const m0 = p.match(/^\/api\/table\/(\d{4,6})$/);
    if (m0) {
      const x = tables.get(m0[1]); if (!x) return json(res, 404, { error: `No table with code ${m0[1]}` });
      const no = noEntry(x, u); if (no) return json(res, 403, { error: no });
      const t = x.t; return json(res, 200, { ok: true, phase: t.phase, me: seatOf(t, u.id) >= 0 || t.host === u.id, full: t.seats.every(Boolean), round: Math.min(t.round || 1, 13), names: t.seats.map(s => s ? { n: s.name, bot: !!s.bot } : null), w: watchers(x).length, join: joinInfo(x, u) });
    }
    if (p === '/api/watch') return json(res, 200, { games: u.contact ? friendGames(u) : [] });
    const m = p.match(/^\/api\/table\/(\d{4,6})\/(stream|act|chat)$/);
    if (m) {
      const x = tables.get(m[1]);
      if (!x) return json(res, 404, { error: `No table with code ${m[1]}` });
      { const no = m[2] === 'stream' ? noEntry(x, u) : m[2] === 'chat' && seatOf(x.t, u.id) < 0 && !(online(x, u.id) && !playing(x.t)) ? (playing(x.t) ? 'Spectators write after the game' : 'Not allowed') : ''; if (no) return json(res, 403, { error: no }); }
      if (m[2] === 'stream') {
        res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store, no-transform', 'Content-Encoding': 'identity', 'X-Accel-Buffering': 'no', Connection: 'keep-alive' });
        res.write('retry: 2000\n\n');
        const sub = { res, uid: u.id };
        x.subs.add(sub);
        const seat = seatOf(x.t, u.id);
        if (seat >= 0 && x.t.seats[seat].away) { x.t.seats[seat].away = false; }
        for (const c of x.chat.slice(-50)) if (!c.to || c.to === u.id || c.u === u.id) send(res, 'chat', c);
        broadcast(x);
        const ping = setInterval(() => res.write('event: ping\ndata: 1\n\n'), 10000);
        req.on('close', () => { clearInterval(ping); x.subs.delete(sub); broadcast(x); });
        return;
      }
      const b = await body(req);
      if (m[2] === 'act') {
        if (mustRegister(u) && b.type !== 'leave' && b.type !== 'quit' && b.type !== 'close') return json(res, 403, { error: 'register' });
        if (limited('act:' + u.id, 30, 5000)) return json(res, 429, { error: 'Slow down' });
        const err = act(x, u, b);
        return err ? json(res, 400, { error: err }) : json(res, 200, { ok: true });
      }
      if (m[2] === 'chat') {
        const text = String(b.text || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 120);
        if (!text) return json(res, 400, { error: 'Empty message' });
        if (limited('chat:' + u.id, 6, 8000)) return json(res, 429, { error: 'Too many messages, wait a moment' });
        const to = b.to && x.t.seats.some(s => s && s.uid === b.to) ? String(b.to) : null; const sk = /^\[s:([a-z]+)\]$/.exec(text); const unit = CHAT_EMOJI.includes(text) ? EMOJI_COST : sk && CHAT_STICKERS.includes(sk[1]) ? STICKER_COST : 0; const nrec = to ? 1 : Math.max(1, x.t.seats.filter(s => s && s.uid !== u.id).length); const cost = unit * nrec; if (cost) { if ((u.coins || 0) < cost) return json(res, 402, { error: `Not enough coins: this costs ${cost} 🪙. Win games to earn coins.`, coins: u.coins || 0 }); u.coins -= cost; clog(u, -cost, 'c'); saveUsers(); }
        const c = { u: u.id, n: u.name, t: text, ts: now(), to }; if (seatOf(x.t, u.id) < 0) c.w = 1; // a watcher writes
        x.chat.push(c); if (x.chat.length > 200) x.chat.splice(0, x.chat.length - 200);
        for (const s of x.subs) if (!to || s.uid === to || s.uid === u.id) send(s.res, 'chat', c);
        saveTables();
        return json(res, 200, { ok: true, coins: u.coins || 0 });
      }
    }
    return json(res, 404, { error: 'Not found' });
  } catch (e) {
    console.error(e);
    if (!res.headersSent) json(res, 500, { error: 'Server error' });
  }
});
server.listen(PORT, '127.0.0.1', () => console.log(`TOOR server on port ${PORT}`));

// ---------- Telegram bot (long polling) ----------
async function tg(method, params) { if (tgCapture) { tgCaptured = { method, ...(params || {}) }; return { ok: true }; }
  const r = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(params || {}), signal: AbortSignal.timeout(method === 'getUpdates' ? 65000 : 20000) });
  return r.json();
}
const FB_OWNER = process.env.FEEDBACK_TG || '1895629970'; const fbLast = new Map(); const fbEsc = x => String(x).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])); function fbOk(key) { const t = Date.now(), a = (fbLast.get(key) || []).filter(x => t - x < 3600000); if (a.length && t - a[a.length - 1] < 15000) return false; if (a.length >= 8) return false; a.push(t); fbLast.set(key, a); if (fbLast.size > 5000) fbLast.delete(fbLast.keys().next().value); return true; } function fbInfo(u) { if (!u) return ''; const k = u.contact && u.contact.kind; const ic = k === 'phone' ? '📱 Phone' : k === 'email' ? '✉️ Email' : k === 'telegram' ? '✈️ Telegram' : '👤 Guest'; const ex = [u.mail ? 'email linked' : '', u.tg ? 'Telegram linked' : ''].filter(Boolean).join(', '); return ic + ' · ' + (u.verified ? 'confirmed' : 'not confirmed') + ' · ' + Math.max(0, Math.floor((now() - (u.createdAt || now())) / 864e5)) + ' days · 🪙 ' + (u.coins || 0) + (ex ? ' · ' + ex : ''); } const FB_MAIL = process.env.FEEDBACK_MAIL || 'support@xokogames.com';
function fbSend(src, who, text, info, extra) { extra = extra || {}; text = String(text || '').replace(/\s+\n/g, '\n').trim().slice(0, 1500); if (!text) return ''; const kind = extra.kind || '', contact = extra.contact || '', id = 'FB-' + crypto.randomInt(100000, 1000000); try { fs.appendFileSync(path.join(DATA, 'feedback.jsonl'), JSON.stringify({ t: new Date().toISOString(), id, src, who, info: info || undefined, kind: kind || undefined, contact: contact || undefined, text }) + '\n'); } catch (e) { }
  const c = fbCards[id] = { at: now(), kind, contact, who: who || '', whoH: extra.whoH || '', info: info || '', text, how: extra.how || '', uid: extra.uid || '', mail: extra.replyTo || '', lang: extra.lang || '', num: extra.num || '', tgid: extra.tgid || 0, src: extra.src || '' }; day('fb'); for (const k of Object.keys(fbCards).slice(0, -300)) delete fbCards[k]; saveJson('fbcards.json', fbCards); owner(fbCard(c, id), fbKb(c, id)).then(j => { if (j && j.ok && j.result) { c.m = j.result.message_id; c.ph = !!j.result.photo; saveJson('fbcards.json', fbCards); } });
  if (mailOn() && FB_MAIL) { const one = x => String(x || '').replace(/[\r\n]+/g, ' ').trim(); const ru = ownSet.lang === 'ru', L = (e, r) => ru ? r : e, kn = kind ? fbName(kind, ru) : L('Message', 'Сообщение'), inf = info ? cardTr(String(info).trim()) : '', ct = contact ? one(contact) : L('none', 'нет'), rep = extra.replyTo ? L('You can also just reply to this email: the player gets it at ' + one(extra.replyTo) + '.', 'Можно просто ответить на это письмо: игрок получит ответ на ' + one(extra.replyTo) + '.') : '';
    const bd = kn + ' · ' + id + '\n\n' + text + '\n\n' + L('Player: ', 'Игрок: ') + one(who) + (inf ? '\n' + inf : '') + '\n' + L('Reply by: ', 'Ответить: ') + ct + '\n' + (ru ? mosc().replace('(Moscow)', '(Москва)') : mosc()) + '\n\n' + L('Answer in Telegram: ', 'Ответить в Telegram: ') + OWN_BOT + (rep ? '\n' + rep : '');
    sendMail(FB_MAIL, L('XOKO feedback ', 'XOKO отзыв ') + id + ' · ' + kn.replace(/^[^A-Za-zА-Яа-я]+/, '') + ' · ' + one(who).slice(0, 60), bd, { replyTo: extra.replyTo, html: mailPage(L('Player Feedback', 'Отзыв игрока'), ownTop(kn, id) + '<div style="margin:16px 0;padding:14px 16px;background:#E4F3EA;border:1px solid #C9DCD1;border-radius:12px;word-break:break-word">' + mailEsc(text).replace(/\n/g, '<br>') + '</div>' + ownTab([ownRow(L('Player', 'Игрок'), one(who)), ownRow(L('Account', 'Аккаунт'), inf), ownRow(L('Reply by', 'Ответить'), ct), ownRow(L('Time', 'Время'), (ru ? mosc().replace('(Moscow)', '(Москва)') : mosc()))]) + mailBtn(OWN_BOT, L('Answer in Telegram', 'Ответить в Telegram')) + (rep ? '<div style="margin-top:14px;color:#50665C;font-size:14px">' + mailEsc(rep) + '</div>' : ''), ru, 1) }).catch(e => console.error('feedback mail', e.message)); } return id; } const fbPending = new Map();
// ---------- password reset (31 Dec 2026): 6 digits, 1 hour, 5 tries. Ways: Telegram bot, email, a messenger by hand, the saved recovery code ----------
const RS_MS = 3600e3, RS_TRY = 5, prTk = new Map(), rsLog = new Map(), prAsk = new Map();
const phoneOf = x => x && ((x.contact && x.contact.kind === 'phone' ? x.contact.value : '') || x.phone || '');
const prPhone = v => { const d = String(v || '').replace(/\D/g, ''); return d.length < 7 ? '' : '+' + d.slice(0, /^[17]/.test(d) ? 1 : 3) + ' ' + d.charAt(/^[17]/.test(d) ? 1 : 3) + '•• ••• •• ' + d.slice(-2); };
const prMail = e => { const [n, d] = String(e || '').split('@'); return d ? n.slice(0, 1) + '•••' + (n.length > 2 ? n.slice(-1) : '') + '@' + d : ''; }; // first and last letter, so the owner sees a typing mistake
const prNum = x => { if (!x.num) publicUser(x); return x.num; };
// who is this account: ID and only the contacts it has, masked
const whoOf = (x, ru) => { const ph = prPhone(phoneOf(x)), m = prMail(mailOf(x)); return '👤 ' + (ru ? 'ID игрока: ' : 'Player ID: ') + prNum(x) + (ph ? '\n📱 ' + ph : '') + (m ? '\n📧 ' + m : ''); };
const codeKb = (code, ru) => ({ inline_keyboard: [[{ text: ru ? '📋 Копировать код' : '📋 Copy the code', copy_text: { text: String(code) } }], [{ text: ru ? 'Открыть сайт' : 'Open the site', url: SITE }]] });
const mosc = t => new Date((t || now()) + 3 * 3600e3).toISOString().replace(/^(\d+)-(\d+)-(\d+)T(\d+:\d+).*/, '$3.$2.$1, $4') + ' (Moscow)', mosS = t => mosc(t).replace(' (Moscow)', '');
setInterval(() => { for (const [k, v] of prTk) if (now() - v.at > RS_MS) prTk.delete(k); for (const [k, a] of rsLog) if (now() - a[a.length - 1] > 864e5) rsLog.delete(k); for (const [k, v] of prAsk) if (now() - v.at > 1800e3) prAsk.delete(k); }, 600000);
function prTicket(x, why, via) { const t = rid(24); prTk.set(t, { uid: x.id, at: now(), why, via }); return t; }
function prRec(t, why) { const r = prTk.get(String(t || '')); return r && r.why === why && now() - r.at < (why === 'pass' ? 900000 : RS_MS) && db.users[r.uid] ? r : null; }
function prFind(b) {
  if (b.email) { const x = byNumOrMail({ email: b.email }); return x && x.contact ? x : null; }
  if (b.phone) { const c = cleanContact(b.phone); if (!c || c.kind !== 'phone') return null; const x = findByContact(c.value) || oldPhone(c.value); if (x) return x; const a = Object.values(db.users).filter(v => v.contact && v.phone === c.value); return a.length === 1 ? a[0] : null; }
  const x = b.num ? byNum(b.num) : null; return x && x.contact ? x : null;
}
function prWays(x) { const tgOk = !!(BOT_TOKEN && x.tg && x.tg.id), ph = phoneOf(x); return { tg: tgOk, share: !!(BOT_TOKEN && !tgOk && ph), mail: mailOn() ? prMail(mailOf(x)) : '', ph: prPhone(ph), rc: !!x.rc }; }
// a new code kills the old one. Only its fingerprint is saved, so it survives a restart of the server
function rsMake(x, via) { const code = String(crypto.randomInt(100000, 1000000)), k = rid(18); x.rs = { h: sha(x.id + ':rs:' + code), at: now(), n: 0, via, k: sha(k) }; saveUsers(); return { code, k }; }
function rsWait(x) { const a = (rsLog.get(x.id) || []).filter(t => now() - t < 864e5); if (a.length && now() - a[a.length - 1] < 55000) return 'Wait a minute'; const h = a.filter(t => now() - t < 3600e3); if (h.length >= 5) return waitMsg(h[h.length - 5] + 3600e3); if (a.length >= 15) return waitMsg(a[a.length - 15] + 864e5); a.push(now()); rsLog.set(x.id, a); return ''; }
const botPic = { digits: 'code', loginOkDigits: 'in', confirmed: 'ok', tgchgCode: 'tgchg', tgchgDone: 'tgok' }; // the important messages have the logo picture with their title
const rsUrl = k => SITE + '/#rc-' + k;
const tgPicIds = {};
async function tgPic(chat, f, text, kb, quiet, own) { // picture with text; without the picture if Telegram does not take it
  const base = { chat_id: chat, parse_mode: 'HTML', ...(quiet ? { disable_notification: true } : {}), ...(kb ? { reply_markup: kb } : {}) };
  if (!own && tgPicIds[f]) { const j = await tgRetry('sendPhoto', { ...base, photo: tgPicIds[f], caption: text }); if (j.ok) return j; if (j.error_code === 403) throw new Error(j.description || 'blocked'); delete tgPicIds[f]; }
  let buf = null; if (own) buf = own; else try { buf = fs.readFileSync(path.join(PUB, f)); } catch (e) { /* no picture */ }
  if (buf) for (const h of [TG_RELAY, 'https://api.telegram.org']) { try {
    const fd = new FormData(); fd.append('chat_id', String(chat)); fd.append('caption', text); fd.append('parse_mode', 'HTML'); if (quiet) fd.append('disable_notification', 'true'); if (kb) fd.append('reply_markup', JSON.stringify(kb)); fd.append('photo', new Blob([buf], { type: 'image/png' }), f);
    const r = await fetch(`${h}/bot${BOT_TOKEN}/sendPhoto`, { method: 'POST', body: fd, signal: AbortSignal.timeout(15000) }), j = await r.json();
    if (j.ok) { if (!own) try { tgPicIds[f] = j.result.photo[j.result.photo.length - 1].file_id; } catch (e) { /* keep sending the file */ } return j; }
    if (j.error_code === 403) throw Object.assign(new Error(j.description || 'blocked'), { stop: 1 });
  } catch (e) { if (e.stop) throw e; } }
  const j = await tgRetry('sendMessage', { ...base, text, disable_web_page_preview: true }); if (!j.ok) throw new Error(j.description || 'telegram refused'); return j;
}
function rsBotText(x, code, ru) {
  const n = fbEsc(x.name || '');
  return ru ? '🔑 <b>XOKO GAMES — Восстановление пароля</b>\n\n<b>Здравствуйте' + (n ? ', ' + n : '') + '!</b>\n' + whoOf(x, 1) + '\n\n🔐 Ваш код:\n<code>' + code + '</code>\n⏱ Действует 1 час, один раз\n\n🛡️ Никому не говорите код. Если вы его не просили, ничего не делайте: пароль останется прежним.\n\n<b>XOKO Games</b> ♠️ ♥️ ♣️ ♦️'
    : '🔑 <b>XOKO GAMES — Password recovery</b>\n\n<b>Hello' + (n ? ', ' + n : '') + '!</b>\n' + whoOf(x, 0) + '\n\n🔐 Your code:\n<code>' + code + '</code>\n⏱ Valid for 1 hour · Single use\n\n🛡️ Never share your code. If you did not ask for it, do nothing: your password stays the same.\n\n<b>XOKO Games</b> ♠️ ♥️ ♣️ ♦️';
}
async function rsBot(chat, x, via, ru) { const { code, k } = rsMake(x, via), u0 = x.rs; try { return await tgPic(chat, ru ? 'tg-reset-ru.png' : 'tg-reset-en.png', rsBotText(x, code, ru), { inline_keyboard: [[{ text: ru ? '📋 Копировать код' : '📋 Copy the code', copy_text: { text: code } }], [{ text: ru ? 'Ввести код на сайте' : 'Enter the code', url: rsUrl(k) }]] }); } catch (e) { if (x.rs === u0) { delete x.rs; saveUsers(); } throw e; } }
const MG = '#004526';
function mailPage(title, inner, ru, own) { // the owner's email design, V3 of 31 Dec
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light"></head><body style="margin:0;padding:0;background:#FCF8F2"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#FCF8F2" style="font-family:Inter,Arial,Helvetica,sans-serif;color:#143E2C;font-size:16px;line-height:1.45"><tr><td align="center" style="padding:20px 14px"><img src="https://xokogames.com/mail-logo.png" width="190" alt="XOKO GAMES" style="display:block;margin:0 auto 16px;border:0;font-size:24px;font-weight:700;color:' + MG + '">'
    + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#FFFEFA" style="max-width:560px;background:#FFFEFA;border:1px solid #C9DCD1;border-radius:20px;border-collapse:separate"><tr><td bgcolor="' + MG + '" style="background:' + MG + ';color:#ffffff;font-size:22px;font-weight:700;padding:16px 24px;border-radius:19px 19px 0 0">' + title + '</td></tr><tr><td align="left" style="padding:22px 24px">' + inner
    + (own ? '' : '<div style="margin-top:14px;font-weight:700;color:' + MG + '">' + (ru ? 'Поддержка XOKO Games' : 'XOKO Games Support') + ' &nbsp;&#9824;&#xFE0E; <span style="color:#D60024">&#9829;&#xFE0E;</span> &#9827;&#xFE0E; <span style="color:#D60024">&#9830;&#xFE0E;</span></div>') + '</td></tr><tr><td align="center" bgcolor="' + MG + '" style="background:' + MG + ';padding:14px;border-radius:0 0 19px 19px"><a href="https://xokogames.com" style="color:#ffffff;font-weight:700;text-decoration:none">xokogames.com</a></td></tr></table>'
    + (own ? '' : '<div style="color:#50665C;font-size:14px;margin:18px 0 8px">' + (ru ? 'Мы в сети' : 'Follow us') + '</div>' + MAIL_SOC.map(([n, u, i]) => '<a href="' + u + '" style="display:inline-block;margin:0 5px;text-decoration:none"><img src="https://xokogames.com/' + i + '" width="36" height="36" alt="' + n + '" style="border:0;border-radius:8px;font-size:11px;color:#50665C"></a>').join('')) + '</td></tr></table></body></html>';
}
const mailBtn = (h, t) => '<a href="' + h + '" style="display:block;background:' + MG + ';color:#ffffff;font-weight:700;text-align:center;text-decoration:none;border-radius:12px;padding:14px">' + t + '</a>';
const mailH = (t, m) => '<div style="font-size:18px;font-weight:700;color:' + MG + ';margin:' + (m || 0) + 'px 0 4px">' + t + '</div>';
const ownRow = (a, b) => b ? '<tr><td style="padding:10px 0;border-top:1px solid #DCE8E1"><div style="color:#50665C;font-size:14px">' + a + '</div><div style="font-weight:600;word-break:break-word">' + mailEsc(b).replace(/\n/g, '<br>') + '</div></td></tr>' : '';
const ownTab = rows => '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:16px;color:#143E2C;margin:0 0 18px">' + rows.join('') + '</table>';
const ownTop = (a, id) => '<div style="font-size:20px;font-weight:700;color:' + MG + '">' + a + '</div><div style="color:#50665C;font-size:15px;margin-top:4px">' + id + '</div>';
const OWN_BOT = 'https://t.me/xokogames_bot';
const mailSafe = (a, b) => '<div style="margin:18px 0;padding:14px 16px;background:#F5F1EA;border-radius:12px;font-size:15px"><b style="color:' + MG + '">' + a + '</b><br><span style="color:#50665C">' + b + '</span></div>';
const mailRow = (a, b) => '<tr><td width="34" valign="top" style="padding:5px 0;font-weight:700;color:' + MG + '">' + a + '.</td><td style="padding:5px 0">' + b + '</td></tr>';
const mailBox = (a, b, c) => '<div style="margin:18px 0 14px;padding:16px 12px;background:#E4F3EA;border:1px solid #C9DCD1;border-radius:14px;text-align:center"><div style="font-weight:700;color:' + MG + '">' + a + '</div><div style="font-size:42px;line-height:1.25;font-weight:700;letter-spacing:8px;padding-left:8px;color:' + MG + '">' + b + '</div><div style="color:#50665C;font-size:14px">' + c + '</div></div>';
const mailHi = (x, ru, to) => { const n = mailEsc(String(x.name || '').replace(/[\r\n]+/g, ' ').slice(0, 40)), ph = prPhone(phoneOf(x)), m = to || prMail(mailOf(x)); return '<div style="font-size:20px;font-weight:700;color:' + MG + '">' + (ru ? 'Здравствуйте' : 'Hello') + (n ? ', ' + n : '') + '!</div><div style="color:#50665C;font-size:15px;margin-top:6px">' + (ru ? 'ID игрока: ' : 'Player ID: ') + prNum(x) + (ph ? '<br>' + (ru ? 'Телефон: ' : 'Phone: ') + ph : '') + (m ? '<br>' + (ru ? 'Почта: ' : 'Email: ') + mailEsc(m) : '') + '</div>'; };
const mailBye = ru => '<div>' + (ru ? 'Спасибо, что вы с XOKO Games!' : 'Thank you for being part of the XOKO Games community!') + '</div><div style="font-weight:700;color:' + MG + ';margin-top:6px">' + (ru ? 'Удачи и приятной игры!' : 'Good luck and enjoy playing!') + '</div>';
const cMails = { // [title, title EN, subject, subject EN, steps, steps EN, safety, safety EN]
  ok: ['Подтверждение почты', 'Confirm your email', 'код подтверждения', 'your confirmation code', ['Вернитесь на сайт, окно для кода уже открыто.', 'Введите 6 цифр. Аккаунт будет подтверждён.'], ['Go back to the site, the window for the code is open.', 'Type the 6 digits. Your account will be confirmed.'], 'Если это были не вы, ничего не делайте.', 'If this was not you, do nothing.'],
  add: ['Добавить почту', 'Add your email', 'код, чтобы добавить почту', 'code to add your email', ['Вернитесь на сайт, окно для кода уже открыто.', 'Введите 6 цифр. Почта будет в вашем аккаунте.'], ['Go back to the site, the window for the code is open.', 'Type the 6 digits. This email will be in your account.'], 'Если это были не вы, ничего не делайте.', 'If this was not you, do nothing.'],
  chg: ['Смена почты', 'Change of email', 'код для смены почты', 'code to change your email', ['Вернитесь на сайт и введите 6 цифр.', 'Потом укажите новую почту.'], ['Go back to the site and type the 6 digits.', 'Then type your new email.'], 'Почту меняете не вы? Смените пароль в Профиле.', 'It is not you? Change your password in Profile.'],
  rc: ['Код восстановления', 'Recovery code', 'цифры для кода восстановления', 'digits for your recovery code', ['Вернитесь на сайт и введите 6 цифр.', 'Сайт покажет ваш код восстановления. Сохраните его.'], ['Go back to the site and type the 6 digits.', 'The site shows your recovery code. Save it.'], 'Если это были не вы, смените пароль в Профиле.', 'If this was not you, change your password in Profile.'] };
function cMail(k, x, code, to, ru) { const c = cMails[k], i = ru ? 0 : 1; return sendMail(to, 'XOKO: ' + code + ' — ' + c[2 + i], 'XOKO GAMES: ' + c[i] + '\n\n' + (ru ? 'Ваш код: ' : 'Your code: ') + code + '\n' + (ru ? 'Действует 10 минут, один раз.' : 'Valid for 10 minutes, single use.') + '\n\n' + c[4 + i].join('\n') + '\n\n' + c[6 + i] + '\n\nhttps://xokogames.com/', { html: mailPage(c[i], mailHi(x, ru, to) + mailBox(ru ? 'Ваш код' : 'Your code', code, ru ? 'Действует 10 минут, один раз' : 'Valid for 10 minutes &middot; Single use') + mailBtn(SITE, ru ? 'Открыть сайт' : 'Open the site') + mailH(ru ? 'Что дальше' : 'What next', 22) + '<table role="presentation" cellpadding="0" cellspacing="0" style="font-size:16px;color:#143E2C">' + c[4 + i].map((t, n) => mailRow(n + 1, t)).join('') + '</table>' + mailSafe(ru ? 'Никому не говорите код.' : 'Never share this code.', (ru ? 'Мы никогда его не спрашиваем. ' : 'We never ask for it. ') + c[6 + i]) + mailBye(ru), ru) }); }
function mailChanged(x, oldM, newM, ru) { return sendMail(oldM, ru ? 'XOKO: ваша почта изменена' : 'XOKO: your email was changed', ru ? 'Почта вашего аккаунта XOKO Games изменена. Если это были не вы, сразу напишите нам: support@xokogames.com' : 'The email of your XOKO Games account was changed. If this was not you, write to us at once: support@xokogames.com', { html: mailPage(ru ? 'Почта изменена' : 'Email changed', mailHi(x, ru, oldM) + '<p style="margin:16px 0 0">' + (ru ? 'К аккаунту подключена новая почта: ' : 'A new email is connected to the account: ') + '<b>' + mailEsc(prMail(newM)) + '</b></p><p style="margin:8px 0 18px">' + (ru ? 'На этот адрес письма больше не приходят.' : 'This address does not get our emails any more.') + '</p>' + mailBtn('mailto:support@xokogames.com?subject=XOKO%20ID%20' + prNum(x), ru ? 'Это не я, написать нам' : 'This was not me, write to us') + mailSafe(ru ? 'Это были вы? Ничего не делайте.' : 'Was it you? Do nothing.', ru ? 'Монеты, друзья и история остались в аккаунте.' : 'Your coins, friends and history stay in the account.'), ru) }); }
function rsMail(x, code, k, ru) {
  const n = mailEsc(String(x.name || '').replace(/[\r\n]+/g, ' ').slice(0, 40)), ph = prPhone(phoneOf(x)), h = rsUrl(k), row = (a, b) => '<tr><td width="34" valign="top" style="padding:5px 0;font-weight:700;color:' + MG + '">' + a + '.</td><td style="padding:5px 0">' + b + '</td></tr>';
  const html = mailPage(ru ? 'Восстановление пароля' : 'Password recovery', '<div style="font-size:20px;font-weight:700;color:' + MG + '">' + (ru ? 'Здравствуйте' : 'Hello') + (n ? ', ' + n : '') + '!</div><div style="color:#50665C;font-size:15px;margin-top:6px">' + (ru ? 'ID игрока: ' : 'Player ID: ') + prNum(x) + (ph ? '<br>' + (ru ? 'Телефон: ' : 'Phone: ') + ph : '') + '<br>' + (ru ? 'Почта: ' : 'Email: ') + mailEsc(prMail(mailOf(x))) + '</div>'
    + '<div style="margin:18px 0 14px;padding:16px 12px;background:#E4F3EA;border:1px solid #C9DCD1;border-radius:14px;text-align:center"><div style="font-weight:700;color:' + MG + '">' + (ru ? 'Ваш код' : 'Your password reset code') + '</div><div style="font-size:42px;line-height:1.25;font-weight:700;letter-spacing:8px;padding-left:8px;color:' + MG + '">' + code + '</div><div style="color:#50665C;font-size:14px">' + (ru ? 'Действует 1 час, один раз' : 'Valid for 1 hour &middot; Single use') + '</div></div>' + mailBtn(h, ru ? 'Ввести код на сайте' : 'Enter the code')
    + mailH(ru ? 'Как сменить пароль' : 'Reset your password', 22) + '<table role="presentation" cellpadding="0" cellspacing="0" style="font-size:16px;color:#143E2C">' + row(1, ru ? 'Нажмите кнопку выше и введите 6 цифр.' : 'Press the button above and type the 6 digits.') + row(2, ru ? 'Окно нового пароля откроется само. Введите пароль два раза и сохраните.' : 'The new password window opens by itself. Type the password two times and save.') + '</table><div style="font-size:14px;color:#50665C;margin-top:4px">' + (ru ? 'Кнопка не работает? Откройте xokogames.com &rarr; Войти &rarr; Забыли пароль? Введите почту и нажмите «У меня есть код».' : 'The button does not work? Open xokogames.com &rarr; Sign in &rarr; Forgot password? Type your email and press &ldquo;I have a code&rdquo;.') + '</div>'
    + '<div style="border-top:1px solid #C9DCD1;margin:20px 0 16px"></div>' + mailH(ru ? 'Защитите аккаунт' : 'Protect your account for the future') + '<div>' + (ru ? 'После смены пароля сайт покажет новый код восстановления. Нажмите «Сохранить» или «Копировать» и храните его в надёжном месте.' : 'After the new password, the site shows your new recovery code. Press Save or Copy and keep it in a safe place.') + '</div>'
    + mailSafe(ru ? 'Никому не говорите код.' : 'Keep your account safe.', ru ? 'Мы никогда его не спрашиваем. Если вы не меняли пароль, ничего не делайте: он останется прежним.' : 'Never share your codes with anyone. If you did not ask for this, do nothing: your password stays the same.')
    + '<div>' + (ru ? 'Спасибо, что вы с XOKO Games!' : 'Thank you for being part of the XOKO Games community!') + '</div><div style="font-weight:700;color:' + MG + ';margin-top:6px">' + (ru ? 'Удачи и приятной игры!' : 'Good luck and enjoy playing!') + '</div>', ru);
  const text = ru ? 'XOKO GAMES: восстановление пароля\n\nЗдравствуйте!\nID игрока: ' + prNum(x) + '\n\nВаш код: ' + code + '\nДействует 1 час, один раз.\n\nВвести код: ' + h + '\n\nНикому не говорите код. Если вы не меняли пароль, ничего не делайте.' : 'XOKO GAMES: password recovery\n\nHello!\nPlayer ID: ' + prNum(x) + '\n\nYour code: ' + code + '\nValid for 1 hour, single use.\n\nEnter the code: ' + h + '\n\nNever share your code. If you did not ask for this, do nothing.';
  return { subject: ru ? 'XOKO: ' + code + ' — код для нового пароля' : 'XOKO: ' + code + ' — your password reset code', text, html };
}
// ---------- cards for the owner in Telegram ----------
const rqApp = { wa: 'WhatsApp', vb: 'Viber', sg: 'Signal', bt: 'Botim', wc: 'WeChat', fm: 'Messenger (Facebook)', im: 'imo', lk: 'Link' };
// the owner's cards in his language: /cards ru, /cards en
const ownSet = readJson('owner.json', { lang: 'en' });
const cardRu = [['Gift coins:', 'Монет в подарок:'], ['Account Verification', 'Проверка аккаунта'], ['Player Feedback', 'Отзыв игрока'], ['Password Reset Request', 'Сброс пароля'], ['Birthday Gift', 'День рождения'], ['Player Code Request', 'Запрос кода игрока'], ['Security Alert', 'Безопасность'], ['Daily Summary', 'Итоги дня'],
  ['🆕 <b>New</b>', '🆕 <b>Новый</b>'], ['<b>Code created</b>', '<b>Код создан</b>'], ['<b>Password changed</b>', '<b>Пароль изменён</b>'], ['<b>Closed</b>', '<b>Закрыто</b>'], ['<b>Answered</b>', '<b>Есть ответ</b>'], ['<b>Done</b>', '<b>Готово</b>'], ['<b>Sent</b>', '<b>Отправлено</b>'], ['<b>Not sent</b>', '<b>Не отправлено</b>'], ['<b>Your answer</b>', '<b>Ваш ответ</b>'],
  ['Send the code only to this number.', 'Отправьте код только на этот номер.'], ['Find the player in Messenger by this number. If he is not there, do not send it to another profile: write in WhatsApp or SMS.', 'Найдите игрока в Messenger по этому номеру. Если его там нет, не отправляйте код в другой профиль: напишите в WhatsApp или SMS.'], ['Write in:', 'Написать в:'], ['Reply by:', 'Ответить:'], ['No contact left', 'Контакт не оставлен'], ['✅ Confirmed by: email', '✅ Способ: почта'], ['✅ Confirmed by: phone', '✅ Способ: телефон'], ['✅ Confirmed by:', '✅ Способ:'], ['✅ Confirmed', '✅ Подтверждён'], ['⚠️ Not confirmed', '⚠️ Не подтверждён'], [/ · (\d+) days left/, ' · осталось дней: $1'], ['✅ Account confirmed', '✅ Аккаунт подтверждён'], ['✅ New contact confirmed', '✅ Подтверждён новый контакт'], [' · registered by phone', ' · регистрация по телефону'], [' · registered by email', ' · регистрация по почте'], [' · registered by Telegram', ' · регистрация через Telegram'],
  [/No coins: ID (\d+) already got them for this (?:email|Telegram)/, 'Без монет: их уже получил ID $1'], ['No coins', 'Без монет'], [' coins', ' монет'], ['balance ', 'баланс '], ['(Moscow)', '(Москва)'], ['🌐 English', '🌐 Английский'], ['🌐 Russian', '🌐 Русский'], [/ · (\d+) days · /, ' · дней: $1 · '], ['💡 Idea', '💡 Идея'], ['🛠 Problem', '🛠 Проблема'], ['❓ Question', '❓ Вопрос'], ['💬 Message', '💬 Сообщение'], ['Guest, no account', 'Гость, без аккаунта'], ['👤 Guest', '👤 Гость'],
  ['Write it as a reply to this message.', 'Напишите его ответом на это сообщение.'], ['gets it by email.', 'получит его по почте.'], ['gets it in Telegram.', 'получит его в Telegram.'], ['gets your answer by email.', 'получит ваш ответ по почте.'], ['gets your answer in Telegram.', 'получит ваш ответ в Telegram.'], ['did not take it.', 'не принял сообщение.'], ['This player left no Telegram or email.', 'Игрок не оставил Telegram или почту.'], ['Contact:', 'Контакт:'], ['“This was not me”', '«Это не я»'], ['5 wrong codes for the password', '5 неверных кодов для пароля'], ['All devices are signed out. The new password and codes do not work any more. The player can now set his own password.', 'Все устройства вышли. Новый пароль и коды больше не работают. Теперь игрок задаст свой пароль.'], ['The code is dead now. Nothing to do. If it repeats, somebody tries to open this account.', 'Код больше не работает. Делать ничего не нужно. Если это повторяется, кто-то пробует открыть этот аккаунт.'],
  ['New players:', 'Новые игроки:'], ['Accounts confirmed:', 'Подтверждено аккаунтов:'], ['Games finished:', 'Сыграно партий:'], ['Birthdays:', 'Дни рождения:'], ['Feedback:', 'Отзывы:'], ['Not answered yet:', 'Ещё без ответа:'], ['Password requests open:', 'Открытые запросы пароля:'], ['The gift is already in the account.', 'Подарок уже в аккаунте.'],
  ['Create the code', 'Создать код'], ['New code', 'Новый код'], ['Close', 'Закрыть'], ['✉️ Reply', '✉️ Ответить'], ['✅ Done', '✅ Готово'], ['Open again', 'Открыть снова'], ['Open WhatsApp with this text', 'Открыть WhatsApp с этим текстом'], ['Open Signal', 'Открыть Signal']];
const cardTr = (t, all) => ownSet.lang !== 'ru' ? t : String(t).split(/(<i>[\s\S]*?<\/i>)/).map((p, i) => i % 2 && !all ? p : cardRu.reduce((x, [a, b]) => typeof a === 'string' ? x.split(a).join(b) : x.replace(a, b), p)).join('');
const kbTr = kb => kb.map(r => r.map(b => ({ ...b, text: cardTr(b.text, 1) })));
const cardPic = t => { for (const [k, v] of [['Account Verification', 'acc'], ['Player Feedback', 'fb'], ['Password Reset Request', 'pw'], ['Birthday Gift', 'bday'], ['Player Code Request', 'code'], ['Security Alert', 'alert'], ['Daily Summary', 'day']]) if (t.includes('XOKO GAMES — ' + k)) return 'tg-card-' + v + '-' + (ownSet.lang === 'ru' ? 'ru' : 'en') + '.png'; return ''; };
const owner = (text, kb, quiet, mk) => { const pic = cardPic(text), t = cardTr(text), m = kb ? { inline_keyboard: kbTr(kb) } : mk; return (pic && t.length < 1000 ? tgPic(FB_OWNER, pic, t, m, quiet) : tgRetry('sendMessage', { chat_id: FB_OWNER, parse_mode: 'HTML', disable_web_page_preview: true, text: t, ...(m ? { reply_markup: m } : {}), ...(quiet ? { disable_notification: true } : {}) })).catch(e => console.error('owner card', e.message)); };
const cardEdit = (mid, ph, text, kb) => { const t = cardTr(text), b = { chat_id: FB_OWNER, message_id: mid, parse_mode: 'HTML', reply_markup: { inline_keyboard: kbTr(kb) } }; return tgRetry(ph ? 'editMessageCaption' : 'editMessageText', ph ? { ...b, caption: t.slice(0, 1020) } : { ...b, text: t, disable_web_page_preview: true }).catch(e => console.error('card', e.message)); };
// counters for the evening summary
const dayN = readJson('day.json', { sent: '' }), day = (k, n) => { dayN[k] = (dayN[k] || 0) + (n || 1); saveJson('day.json', dayN); };
const mosD = () => new Date(now() + 3 * 3600e3);
function daySend() { const w = dayN.at || now() - 864e5, U = Object.values(db.users), reg = U.filter(x => x.contact && x.createdAt > w).length, op = Object.values(fbCards).filter(c => !c.done).length, rq = U.filter(x => x.rq && (x.rq.st === 'new' || x.rq.st === 'code') && now() - x.rq.at < 7 * 864e5).length, g = Math.round((dayN.games || 0));
  if (reg || g || dayN.conf || dayN.fb || dayN.coins || rq) owner('📊 <b>XOKO GAMES — Daily Summary</b>\n🕒 ' + mosc() + '\n\n👤 New players: <b>' + reg + '</b>\n🛡️ Accounts confirmed: <b>' + (dayN.conf || 0) + '</b>\n🃏 Games finished: <b>' + g + '</b>\n🪙 Gift coins: <b>' + (dayN.coins || 0) + '</b>\n🎁 Birthdays: <b>' + (dayN.bday || 0) + '</b>\n💬 Feedback: <b>' + (dayN.fb || 0) + '</b>\n\n📩 Not answered yet: <b>' + op + '</b>\n🔑 Password requests open: <b>' + rq + '</b>');
  for (const k of ['conf', 'games', 'coins', 'bday', 'fb']) delete dayN[k]; dayN.at = now(); }
function dayTick() { const d = mosD(), t = d.toISOString().slice(0, 10), h = d.getUTCHours(); if (!dayN.sent) { dayN.sent = h >= 21 ? t : 'new'; dayN.at = now(); saveJson('day.json', dayN); } if (h >= 21 && dayN.sent !== t) { dayN.sent = t; daySend(); saveJson('day.json', dayN); } if (h >= 10) for (const u of Object.values(db.users)) if (u.bd) bdCheck(u); }
setInterval(dayTick, 600000); setTimeout(dayTick, 20000);
// birthday: the gift is in the account, the player hears it in Telegram or by email
const langOf = u => u.lg || (u.tg && u.tg.lang) || 'ru';
// ---------- birthday card with the player's name: the owner's picture + letters, drawn here without extra programs ----------
const zlib = require('zlib'), NAME_F = {"w":16053,"h":129,"a":103,"m":{"A":[0,82],"B":[98,70],"C":[184,79],"D":[279,77],"E":[372,65],"F":[453,62],"G":[531,80],"H":[627,79],"I":[722,30],"J":[768,63],"K":[847,78],"L":[941,60],"M":[1017,100],"N":[1133,81],"O":[1230,82],"P":[1328,69],"Q":[1413,83],"R":[1512,70],"S":[1598,70],"T":[1684,72],"U":[1772,77],"V":[1865,82],"W":[1963,112],"X":[2091,81],"Y":[2188,80],"Z":[2284,72],"a":[2372,62],"b":[2450,68],"c":[2534,63],"d":[2613,68],"e":[2697,64],"f":[2777,43],"g":[2836,68],"h":[2920,67],"i":[3003,30],"j":[3049,30],"k":[3095,63],"l":[3174,30],"m":[3220,98],"n":[3334,67],"o":[3417,66],"p":[3499,68],"q":[3583,68],"r":[3667,45],"s":[3728,61],"t":[3805,40],"u":[3861,67],"v":[3944,65],"w":[4025,91],"x":[4132,63],"y":[4211,66],"z":[4293,62],"0":[4371,73],"1":[4460,47],"2":[4523,68],"3":[4607,70],"4":[4693,73],"5":[4782,69],"6":[4867,70],"7":[4953,62],"8":[5031,70],"9":[5117,70],"А":[5203,82],"Б":[5301,69],"В":[5386,70],"Г":[5472,62],"Д":[5550,94],"Е":[5660,65],"Ё":[5741,65],"Ж":[5822,118],"З":[5956,70],"И":[6042,81],"Й":[6139,81],"К":[6236,78],"Л":[6330,80],"М":[6426,100],"Н":[6542,79],"О":[6637,82],"П":[6735,79],"Р":[6830,69],"С":[6915,79],"Т":[7010,72],"У":[7098,76],"Ф":[7190,89],"Х":[7295,81],"Ц":[7392,83],"Ч":[7491,75],"Ш":[7582,106],"Щ":[7704,110],"Ъ":[7830,89],"Ы":[7935,99],"Ь":[8050,71],"Э":[8137,79],"Ю":[8232,112],"Я":[8360,70],"а":[8446,62],"б":[8524,65],"в":[8605,62],"г":[8683,49],"д":[8748,73],"е":[8837,64],"ё":[8917,64],"ж":[8997,94],"з":[9107,56],"и":[9179,67],"й":[9262,67],"к":[9345,64],"л":[9425,65],"м":[9506,88],"н":[9610,67],"о":[9693,66],"п":[9775,66],"р":[9857,68],"с":[9941,63],"т":[10020,56],"у":[10092,66],"ф":[10174,88],"х":[10278,63],"ц":[10357,72],"ч":[10445,65],"ш":[10526,93],"щ":[10635,96],"ъ":[10747,73],"ы":[10836,88],"ь":[10940,64],"э":[11020,63],"ю":[11099,93],"я":[11208,62],"І":[11286,30],"і":[11332,30],"Ї":[11378,30],"ї":[11424,30],"Є":[11470,79],"є":[11565,63],"Ґ":[11644,62],"ґ":[11722,50],"Ә":[11788,79],"ә":[11883,64],"Ғ":[11963,62],"ғ":[12041,49],"Қ":[12106,83],"қ":[12205,68],"Ң":[12289,83],"ң":[12388,71],"Ө":[12475,82],"ө":[12573,66],"Ұ":[12655,80],"ұ":[12751,65],"Ү":[12832,80],"ү":[12928,65],"Һ":[13009,75],"һ":[13100,67],"Ä":[13183,82],"Ö":[13281,82],"Ü":[13379,77],"ä":[13472,62],"ö":[13550,66],"ü":[13632,67],"ß":[13715,71],"Ç":[13802,79],"ç":[13897,63],"Ğ":[13976,80],"ğ":[14072,68],"İ":[14156,30],"ı":[14202,30],"Ş":[14248,70],"ş":[14334,61],"É":[14411,65],"é":[14492,64],"Á":[14572,82],"á":[14670,62],"Í":[14748,30],"í":[14794,30],"Ó":[14840,82],"ó":[14938,66],"Ú":[15020,77],"ú":[15113,67],"Ñ":[15196,81],"ñ":[15293,67],".":[15376,37],",":[15429,37],"-":[15482,50],"_":[15548,51],"'":[15615,38],"!":[15669,38],"(":[15723,41],")":[15780,41],"&":[15837,72],"+":[15925,73]," ":[16014,23]}}; let nameFont = null; const cardRaw = {};
function pngRaw(buf) { // 8 bit RGB, no interlace
  let p = 8, w = 0, h = 0; const id = []; while (p < buf.length) { const n = buf.readUInt32BE(p), t = buf.toString('latin1', p + 4, p + 8); if (t === 'IHDR') { w = buf.readUInt32BE(p + 8); h = buf.readUInt32BE(p + 12); if (buf[p + 16] !== 8 || buf[p + 17] !== 2 || buf[p + 20]) throw new Error('png type'); } if (t === 'IDAT') id.push(buf.subarray(p + 8, p + 8 + n)); p += 12 + n; }
  const z = zlib.inflateSync(Buffer.concat(id)), s = w * 3, o = Buffer.alloc(s * h);
  for (let y = 0; y < h; y++) { const f = z[y * (s + 1)], q = y * (s + 1) + 1, d = y * s; for (let x = 0; x < s; x++) { const a = x > 2 ? o[d + x - 3] : 0, b = y ? o[d - s + x] : 0, c = x > 2 && y ? o[d - s + x - 3] : 0; let v = 0; if (f === 1) v = a; else if (f === 2) v = b; else if (f === 3) v = (a + b) >> 1; else if (f === 4) { const e = a + b - c, pa = Math.abs(e - a), pb = Math.abs(e - b), pc = Math.abs(e - c); v = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; } o[d + x] = (z[q + x] + v) & 255; } }
  return { w, h, o };
}
const crcT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function pngChunk(t, d) { const b = Buffer.concat([Buffer.from(t, 'latin1'), d]); let c = 0xFFFFFFFF; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); const h = Buffer.alloc(4), e = Buffer.alloc(4); h.writeUInt32BE(d.length); e.writeUInt32BE((c ^ 0xFFFFFFFF) >>> 0); return Buffer.concat([h, b, e]); }
async function bdayPng(name, ru) {
  const f = 'tg-card-name-' + (ru ? 'ru' : 'en') + '.png', C = cardRaw[f] || (cardRaw[f] = pngRaw(fs.readFileSync(path.join(PUB, f)))), F = NAME_F; if (!nameFont) nameFont = zlib.inflateSync(fs.readFileSync(path.join(PUB, 'tg-name-font.bin')));
  const o = Buffer.from(C.o), T = [...String(name || '').normalize('NFC')].filter(c => F.m[c]).join('').trim().replace(/ +/g, ' '); if (!T) return null;
  const L = [...T], W = L.reduce((a, c) => a + F.m[c][1], 0) + 16, A = new Uint8Array(W * F.h); let x = 0;
  for (const c of L) { const [gx, gw] = F.m[c]; for (let y = 0; y < F.h; y++) for (let i = 0; i < gw + 16; i++) { const v = nameFont[y * F.w + gx + i]; if (v > A[y * W + x + i]) A[y * W + x + i] = v; } x += gw; }
  const mx = C.w * 0.66, k = Math.min(1, mx / W), w = Math.round(W * k), h = Math.round(F.h * k), cy = Math.round(C.h * 0.3935), x0 = Math.round((C.w - w) / 2), y0 = Math.round(cy - (F.a - F.a * 0.375) * k); // the middle of a capital letter stands on the line
  const put = (px, py, a, r, g, b) => { if (px < 0 || py < 0 || px >= C.w || py >= C.h) return; const i = (py * C.w + px) * 3; o[i] += (r - o[i]) * a; o[i + 1] += (g - o[i + 1]) * a; o[i + 2] += (b - o[i + 2]) * a; };
  for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { let s = 0, n = 0; const ya = Math.floor(y / k), yb = Math.min(F.h, Math.max(ya + 1, Math.ceil((y + 1) / k))), xa = Math.floor(i / k), xb = Math.min(W, Math.max(xa + 1, Math.ceil((i + 1) / k))); for (let q = ya; q < yb; q++) for (let j = xa; j < xb; j++) { s += A[q * W + j]; n++; } if (s) put(x0 + i, y0 + y, s / n / 255, 214, 0, 28); }
  const ln = Math.min(C.w * 0.14, (C.w * 0.66 - w) / 2 - 24); if (ln > 24) for (const d of [-1, 1]) for (let i = 0; i < ln; i++) for (const t of [0, 1]) put(Math.round(C.w / 2 + d * (w / 2 + 24 + i)), cy + t, 0.85, 0, 69, 38);
  const st = C.w * 3, z = Buffer.alloc((st + 1) * C.h); for (let y = 0; y < C.h; y++) { const d = y * (st + 1); z[d] = y ? 2 : 0; if (y) for (let i = 0; i < st; i++) z[d + 1 + i] = (o[y * st + i] - o[(y - 1) * st + i]) & 255; else o.copy(z, 1, 0, st); }
  const q = await new Promise((ok, no) => zlib.deflate(z, { level: 6 }, (e, r) => e ? no(e) : ok(r))), hd = Buffer.alloc(13); hd.writeUInt32BE(C.w, 0); hd.writeUInt32BE(C.h, 4); hd[8] = 8; hd[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), pngChunk('IHDR', hd), pngChunk('IDAT', q), pngChunk('IEND', Buffer.alloc(0))]);
}
function bdMail(u, ru) { const n = String(u.name || '').replace(/[\r\n]+/g, ' ').slice(0, 16), l = ru ? 'ru' : 'en', fs2 = Math.min(56, Math.round(400 / Math.max(1, n.length) / 0.62)), im = (f, h) => '<img src="https://xokogames.com/' + f + '" width="440" height="' + h + '" alt="' + (h < 200 ? (ru ? 'С днём рождения!' : 'Happy Birthday!') : (ru ? 'Желаем радости, улыбок и приятных сюрпризов! Ваша семья XOKO Games.' : 'Wishing you a day filled with joy, laughter and wonderful surprises. Your XOKO Games family.')) + '" style="display:block;width:100%;max-width:440px;height:auto;border:0;color:#004526;font-weight:700">';
  return mailPage(ru ? 'С днём рождения!' : 'Happy Birthday!', '<table role="presentation" align="center" cellpadding="0" cellspacing="0" bgcolor="#FCF5EB" style="width:100%;max-width:440px;margin:0 auto;background:#FCF5EB;border-radius:14px"><tr><td>' + im('bday-top-' + l + '.jpg', 190) + '</td></tr><tr><td align="center" height="54" style="height:54px;color:#D6001C;font-size:' + fs2 + 'px;line-height:54px;font-weight:800;white-space:nowrap">' + mailEsc(n) + '</td></tr><tr><td>' + im('bday-end-' + l + '.jpg', 306) + '</td></tr></table>'
    + '<div style="margin:18px 0 14px;padding:16px 12px;background:#E4F3EA;border:1px solid #C9DCD1;border-radius:14px;text-align:center"><div style="font-weight:700;color:' + MG + '">' + (ru ? 'Подарочные монеты уже на вашем балансе' : 'Your birthday gift is in your coin balance') + '</div><div style="font-size:42px;line-height:1.25;font-weight:700;color:' + MG + '">+' + BD_GIFT + '</div><div style="color:#50665C;font-size:14px">' + (ru ? 'Прекрасного вам дня!' : 'Enjoy your special day!') + '</div></div>' + mailBtn(SITE, ru ? 'Открыть XOKO Games' : 'Open XOKO Games'), ru); }
async function bdMsg(u) { const ru = langOf(u) === 'ru', n = fbEsc(u.name || ''); day('bday'); day('coins', BD_GIFT); const how = [];
  const t = '🎁 <b>XOKO GAMES — ' + (ru ? 'С днём рождения!' : 'Happy Birthday!') + '</b>\n\n<b>' + (ru ? 'С днём рождения, ' : 'Happy Birthday, ') + n + '!</b>\n' + (ru ? 'Подарочные монеты уже на вашем балансе.' : 'Your birthday gift is in your coin balance.') + '\n🪙 <b>+' + BD_GIFT + '</b> · ' + (u.coins || 0) + (ru ? ' монет' : ' coins') + '\n\n' + (ru ? 'Прекрасного вам дня!' : 'Enjoy your special day!') + '\n\n<b>XOKO Games</b> ♠️ ♥️ ♣️ ♦️';
  if (u.tg && u.tg.id && BOT_TOKEN) { let own = null; try { own = await bdayPng(u.name, ru); } catch (e) { console.error('birthday picture', e.message); } try { await tgPic(u.tg.id, ru ? 'tg-bday-ru.png' : 'tg-bday-en.png', t, playButton(ru ? 'ru' : 'en'), 0, own); how.push('Telegram'); } catch (e) { console.error('birthday', e.message); } }
  if (mailOn() && mailOf(u) && u.verified) { try { await sendMail(mailOf(u), (ru ? 'С днём рождения, ' : 'Happy Birthday, ') + String(u.name || '').replace(/[\r\n]+/g, ' ') + '!', t.replace(/<[^>]+>/g, ''), { html: bdMail(u, ru) }); how.push('email'); } catch (e) { console.error('birthday mail', e.message); } }
  owner('🎁 <b>XOKO GAMES — Birthday Gift</b>\n\n👤 <b>' + n + '</b> · ID ' + prNum(u) + '\n🪙 +' + BD_GIFT + ' coins · balance ' + (u.coins || 0) + '\n📩 ' + (how.join(', ') || 'site') + '\n🕒 ' + mosc() + '\n\nThe gift is already in the account.', null, 1); }
const daysOf = u => Math.max(0, Math.floor((now() - (u.createdAt || now())) / 864e5));
const stOf = u => u.verified ? '✅ Confirmed' : u.contact ? '⚠️ Not confirmed' + (guestDaysLeft(u) ? ' · ' + guestDaysLeft(u) + ' days left' : '') : '👤 Guest';
function rqCard(x) { const q = x.rq, st = { 'new': '🆕 <b>New</b>', code: '🔐 <b>Code created</b> · ' + mosS(q.t2), done: '✅ <b>Password changed</b> · ' + mosS(q.t2), x: '✖️ <b>Closed</b> · ' + mosS(q.t2) }[q.st];
  return '🔑 <b>XOKO GAMES — Password Reset Request</b>\n' + q.id + ' · ' + st + '\n\n👤 <b>' + fbEsc(x.name) + '</b> · ID ' + prNum(x) + '\n📩 Write in: <b>' + rqApp[q.via] + '</b>\n📱 ' + fbEsc(phoneOf(x)) + '\n' + stOf(x) + '\n🪙 ' + (x.coins || 0) + ' coins\n🕒 ' + mosc(q.at) + (q.st === 'new' || q.st === 'code' ? '\n\nSend the code only to this number.' + (q.via === 'fm' ? ' Find the player in Messenger by this number. If he is not there, do not send it to another profile: write in WhatsApp or SMS.' : '') : ''); }
const rqKb = q => q.st === 'new' ? [[{ text: '🔐 Create the code', callback_data: 'rq:c:' + q.id }, { text: '✖️ Close', callback_data: 'rq:x:' + q.id }]] : q.st === 'code' ? [[{ text: '🔐 New code', callback_data: 'rq:c:' + q.id }, { text: '✖️ Close', callback_data: 'rq:x:' + q.id }]] : [];
const rqEdit = x => x.rq && x.rq.m ? cardEdit(x.rq.m, x.rq.ph, rqCard(x), rqKb(x.rq)) : null; // the card shows the news by itself
function rqText(x, code, ru) { const id = String(prNum(x)), m = id.slice(0, 2) + '••', n = x.name || ''; // plain text: the owner sends it in WhatsApp, Viber …
  return ru ? '🔑 XOKO GAMES — Новый пароль\n\nЗдравствуйте' + (n ? ', ' + n : '') + '!\n\n🔐 Ваш код: ' + code + '\n⏱ Действует 1 час, один раз\n\n1. Откройте https://xokogames.com\n2. Войти → Забыли пароль? Введите телефон и нажмите «У меня есть код»\n3. Введите код и придумайте новый пароль\n\n👤 ID игрока: ' + m + '\n📱 ' + prPhone(phoneOf(x)) + (mailOf(x) ? '\n📧 ' + prMail(mailOf(x)) : '') + '\n\n🛡️ Никому не говорите код. Если вы его не просили, ничего не делайте.\n\nПоддержка XOKO Games ♠️ ♥️ ♣️ ♦️'
    : '🔑 XOKO GAMES — Password recovery\n\nHello' + (n ? ', ' + n : '') + '!\n\n🔐 Your code: ' + code + '\n⏱ Valid for 1 hour · Single use\n\n1. Open https://xokogames.com\n2. Sign in → Forgot password? Type your phone and press "I have a code"\n3. Type the code and create a new password\n\n👤 Player ID: ' + m + '\n📱 ' + prPhone(phoneOf(x)) + (mailOf(x) ? '\n📧 ' + prMail(mailOf(x)) : '') + '\n\n🛡️ Never share your code. If you did not ask for it, do nothing.\n\nXOKO Games Support ♠️ ♥️ ♣️ ♦️'; }
function rqCode(x) { const q = x.rq, { code } = rsMake(x, 'hand'), t = rqText(x, code, q.lang === 'ru'), d = phoneOf(x).replace(/\D/g, ''), b = q.via === 'wa' ? { text: 'Open WhatsApp with this text', url: 'https://wa.me/' + d + '?text=' + encodeURIComponent(t) } : q.via === 'sg' ? { text: 'Open Signal', url: 'https://signal.me/#p/+' + d } : null; q.st = 'code'; q.t2 = now(); saveUsers(); return { text: fbEsc(t), kb: b ? [[b]] : null }; }
// feedback cards: the last 300, so that Done works after a restart
const fbCards = readJson('fbcards.json', {});
const fbKind = new Map(), fbType = { idea: ['💡 Идея', '💡 Idea'], problem: ['🛠 Проблема', '🛠 Problem'], question: ['❓ Вопрос', '❓ Question'] }, fbName = (k, ru) => fbType[k] ? fbType[k][ru ? 0 : 1] : '';
const fbPick = (ru, on) => ({ inline_keyboard: [Object.keys(fbType).map(k => ({ text: on === k ? '✅ ' + fbName(k, ru).split(' ')[1] : fbName(k, ru), callback_data: 'ft:' + k + ':' + (ru ? 'ru' : 'en') }))] });
const fbHead = { idea: '💡 Idea', problem: '🛠 Problem', question: '❓ Question' };
function fbCard(c, id) { if (c.done) return (c.src === 'code' ? '🔑' : '💬') + ' <b>XOKO GAMES — ' + (c.src === 'code' ? 'Player Code Request' : 'Player Feedback') + '</b>\n' + id + ' · ✅ <b>' + (c.ans ? 'Answered' : 'Done') + '</b> · ' + mosS(c.done) + '\n\n' + (fbHead[c.kind] || '💬 Message') + ' · ' + fbEsc(c.who) + '\n<i>' + fbEsc(c.text.slice(0, 80)) + (c.text.length > 80 ? '…' : '') + '</i>'; return (c.src === 'code' ? '🔑' : '💬') + ' <b>XOKO GAMES — ' + (c.src === 'code' ? 'Player Code Request' : 'Player Feedback') + '</b>\n' + id + ' · 🆕 <b>New</b>\n\n<b>' + (fbHead[c.kind] || '💬 Message') + '</b>\n<i>' + fbEsc(c.text) + '</i>\n\n👤 ' + (c.whoH || fbEsc(c.who)) + (c.info ? '\n' + fbEsc(c.info) : '') + '\n🕒 ' + mosc(c.at) + '\n📩 ' + (c.contact ? 'Reply by: ' + fbEsc(c.contact) : 'No contact left'); }
function fbKb(c, id) { if (c.done) return [[{ text: '↩️ Open again', callback_data: 'fb:o:' + id }]]; const v = String(c.contact || ''), d = v.replace(/\D/g, ''), h = /^@\w{4,40}$/.test(v) ? 'https://t.me/' + v.slice(1) : !v.includes('@') && d.length > 8 ? 'https://wa.me/' + d + '?text=' + encodeURIComponent('XOKO GAMES · ' + id + '\n') : ''; return [[...(c.how === 'tg' || c.how === 'email' ? [{ text: '✉️ Reply', callback_data: 'fb:r:' + id }] : h ? [{ text: '✉️ Reply', url: h }] : []), { text: '✅ Done', callback_data: 'fb:d:' + id }]]; }
// the owner answers in the bot chat, the player gets it in Telegram or by email
async function fbAnswer(id, text) {
  const c = fbCards[id]; if (!c) return owner('❌ ' + id + ' is too old. Please write to the player yourself.'); const ru = c.lang === 'ru', q = c.text.slice(0, 200) + (c.text.length > 200 ? '…' : ''), x = c.uid && db.users[c.uid]; text = text.slice(0, 3000); let ok = false, to = '';
  try {
    const cid = c.tgid || (x && x.tg && x.tg.id); if (c.how === 'tg' && cid) { to = 'Telegram'; const msg = '💬 <b>XOKO GAMES — ' + (ru ? 'Наш ответ' : 'Our answer') + '</b>\n' + id + '\n\n' + (c.kind ? fbName(c.kind, ru) + '\n' : '') + '<i>' + fbEsc(q) + '</i>\n\n' + fbEsc(text) + '\n\n' + (ru ? 'Написать ещё раз: /feedback' : 'Write again: /feedback') + '\n\n<b>XOKO Games</b> ♠️ ♥️ ♣️ ♦️', j = msg.length < 1000 ? await tgPic(cid, ru ? 'tg-answer-ru.png' : 'tg-answer-en.png', msg) : await tgRetry('sendMessage', { chat_id: cid, parse_mode: 'HTML', disable_web_page_preview: true, text: msg }); ok = !!j.ok; }
    else if (c.how === 'email' && c.mail && mailOn()) { to = 'email'; await sendMail(c.mail, 'XOKO Games: ' + (ru ? 'ответ на ваше сообщение ' : 'answer to your message ') + id, 'XOKO GAMES\n\n' + q + '\n\n' + text, { replyTo: FB_MAIL, html: mailPage(ru ? 'Ответ на ваше сообщение' : 'Answer to your message', '<div style="color:#50665C;font-size:15px">' + id + (c.kind ? ' &middot; ' + fbName(c.kind, ru) : '') + '</div><div style="margin:12px 0 16px;padding:12px 16px;background:#F5F1EA;border-radius:12px;color:#50665C;font-size:15px">' + mailEsc(q).replace(/\n/g, '<br>') + '</div><div>' + mailEsc(text).replace(/\n/g, '<br>') + '</div><div style="margin-top:16px;color:#50665C;font-size:14px">' + (ru ? 'Чтобы ответить нам, просто ответьте на это письмо.' : 'To write back, just reply to this email.') + '</div>', ru) }); ok = true; }
  } catch (e) { console.error('answer', id, e.message); }
  if (!ok) return owner('❌ <b>Not sent</b> · ' + id + (to ? '\nThe ' + to + ' did not take it. ' : '\nThis player left no Telegram or email. ') + 'Contact: ' + fbEsc(c.contact || 'none'));
  try { fs.appendFileSync(path.join(DATA, 'feedback.jsonl'), JSON.stringify({ t: new Date().toISOString(), id, answer: text, to }) + '\n'); } catch (e) { /* log only */ }
  c.done = now(); c.ans = 1; saveJson('fbcards.json', fbCards); await owner('✅ <b>Sent</b> · ' + id + '\n' + fbEsc(c.who) + ' gets your answer ' + (to === 'email' ? 'by email.' : 'in Telegram.'));
  if (c.m) cardEdit(c.m, c.ph, fbCard(c, id), fbKb(c, id));
}
function okCard(u, how, kind, key, was, got) { // silent: nothing to do for the owner
  if (was && !got) return; const by = got || !key ? null : Object.values(db.users).find(v => v !== u && v.bx && v.bx[kind] === key);
  const reg = u.contact ? { phone: 'phone', email: 'email', telegram: 'Telegram' }[u.contact.kind] : '';
  owner('🛡️ <b>XOKO GAMES — Account Verification</b>\n✅ ' + (was ? 'New contact confirmed' : 'Account confirmed') + '\n\n👤 <b>' + fbEsc(u.name) + '</b> · ID ' + prNum(u) + (reg ? ' · registered by ' + reg : '') + '\n✅ Confirmed by: ' + how + '\n🪙 ' + (got ? '+' + got + ' coins · balance ' + (u.coins || 0) : by ? 'No coins: ID ' + prNum(by) + ' already got them for this ' + (kind === 'mail' ? 'email' : 'Telegram') : 'No coins · balance ' + (u.coins || 0)) + '\n🕒 ' + mosc(), null, 1);
}
function confirmed(u, kind, key, was) { const got = giveBonus(u, kind, key); if (!was) day('conf'); if (got) day('coins', got); saveUsers(); okCard(u, kind === 'mail' ? 'email, ' + prMail(mailOf(u)) : 'Telegram' + (u.tg && u.tg.username ? ' @' + u.tg.username : ''), kind, String(key || ''), was, got); return got; }
// ---------- games in the bot: a new game = one line here + its texts in texts.js ----------
const BOT_GAMES = [{ id: 'toor', ru: 'TOOR', en: 'TOOR', aRu: '4 игрока · 13 раундов · побеждает тот, у кого меньше всего очков', aEn: '4 players · 13 rounds · fewest points wins', url: SITE, full: ['/rules-ru.html', '/rules-en.html'], pdf: ['/TOOR-Rules-ru.pdf', '/TOOR-Rules-en.pdf'], rules: 'rules', ctl: 'controls', tips: ['strategy1', 'strategy2', 'strategy3', 'strategy4'] }];
const gBtn = { r: ['📖 Правила', '📖 Rules'], s: ['💡 Стратегия', '💡 Strategy'], c: ['🎮 Управление', '🎮 Controls'] }, gB = (g, k, l) => ({ text: gBtn[k][l === 'ru' ? 0 : 1], callback_data: 'gm:' + g.id + ':' + k + ':' + l });
const gL = lang => lang === 'ru' ? 'ru' : 'en', gBack = l => [{ text: l === 'ru' ? '⬅️ Все игры' : '⬅️ All games', callback_data: 'gm:list::' + l }];
function gamesMsg(k, l) { const ru = l === 'ru', h = { r: ['📖 <b>XOKO GAMES — Правила</b>', '📖 <b>XOKO GAMES — Rules</b>'], s: ['💡 <b>XOKO GAMES — Стратегия</b>', '💡 <b>XOKO GAMES — Strategy</b>'], c: ['🎮 <b>XOKO GAMES — Управление</b>', '🎮 <b>XOKO GAMES — Controls</b>'] }[k] || ['🃏 <b>XOKO GAMES — Игры</b>', '🃏 <b>XOKO GAMES — Games</b>']; const b = BOT_GAMES.map(g => ({ text: '🃏 ' + g[l], callback_data: 'gm:' + g.id + ':' + (k || '') + ':' + l })), rows = []; while (b.length) rows.push(b.splice(0, 2)); return { parse_mode: 'HTML', disable_web_page_preview: true, text: h[ru ? 0 : 1] + '\n\n' + (ru ? 'Выберите игру.' : 'Choose a game.') + '\n\n' + (ru ? 'Скоро новые игры: Дурак, Червы, Тысяча и другие.' : 'New games are coming soon: Durak, Hearts, Tysyacha and more.'), reply_markup: { inline_keyboard: rows } }; }
function gameMsg(g, l) { const ru = l === 'ru'; return { parse_mode: 'HTML', disable_web_page_preview: true, text: '🃏 <b>XOKO GAMES — ' + g[l] + '</b>\n\n' + (ru ? g.aRu : g.aEn) + '\n\n' + (ru ? 'Что открыть?' : 'What do you want to open?'), reply_markup: { inline_keyboard: [[gB(g, 'r', l), gB(g, 's', l)], [gB(g, 'c', l), { text: ru ? '▶️ Играть' : '▶️ Play', url: g.url }], gBack(l)] } }; }
function rulesMsg(g, l) { const i = l === 'ru' ? 0 : 1; return { parse_mode: 'HTML', disable_web_page_preview: true, text: T.t(l, g.rules), reply_markup: { inline_keyboard: [[{ text: T.t(l, 'playBtn'), url: g.url }], [{ text: T.t(l, 'rulesBtn'), url: SITE + g.full[i] }], [{ text: i ? '⬇ Download PDF' : '⬇ Скачать PDF', url: SITE + g.pdf[i] }], [gB(g, 's', l), gB(g, 'c', l)], gBack(l)] } }; }
const ctlMsg = (g, l) => ({ parse_mode: 'HTML', disable_web_page_preview: true, text: T.t(l, g.ctl), reply_markup: { inline_keyboard: [[{ text: T.t(l, 'playBtn'), url: g.url }], [gB(g, 'r', l), gB(g, 's', l)], gBack(l)] } });
async function tipsSend(chat, g, l) { for (let k = 0; k < g.tips.length; k++) { const last = k === g.tips.length - 1; await tgRetry('sendMessage', { chat_id: chat, parse_mode: 'HTML', disable_web_page_preview: true, text: T.t(l, g.tips[k]), ...(last ? { reply_markup: { inline_keyboard: [[{ text: T.t(l, 'playBtn'), url: g.url }], [gB(g, 'r', l), gB(g, 'c', l)], gBack(l)] } } : {}) }); if (!last) await tgSleep(800); } }
const gmLast = new Map();
async function gameTap(q, m) { // a press on a game button
  const chat = q.message.chat.id, mid = q.message.message_id, l = m[3], g = BOT_GAMES.find(x => x.id === m[1]), ok = () => tgRetry('answerCallbackQuery', { callback_query_id: q.id }).catch(() => {}); ok();
  const key = chat + ':' + q.data, t = gmLast.get(key) || 0; if (now() - t < 3000) return; gmLast.set(key, now()); if (gmLast.size > 3000) gmLast.delete(gmLast.keys().next().value); // a double press sends one answer
  if (g && m[2] === 'r') return tgRetry('sendMessage', { chat_id: chat, ...rulesMsg(g, l) });
  if (g && m[2] === 'c') return tgRetry('sendMessage', { chat_id: chat, ...ctlMsg(g, l) });
  if (g && m[2] === 's') return tipsSend(chat, g, l);
  const x = g ? gameMsg(g, l) : gamesMsg('', l), short = (q.message.text || '').length < 400; // a short menu changes in place, a long text stays
  return short ? tgRetry('editMessageText', { chat_id: chat, message_id: mid, ...x }) : tgRetry('sendMessage', { chat_id: chat, ...x });
}
async function onCallback(q) { // buttons under the owner's cards
  const say = (text, al) => tgRetry('answerCallbackQuery', { callback_query_id: q.id, ...(text ? { text } : {}), ...(al ? { show_alert: true } : {}) }).catch(() => {});
  const gm = /^gm:([a-z]+):([rsc]?):(ru|en)$/.exec(String(q.data || '')); if (gm && q.message) return gameTap(q, gm);
  const ft = /^ft:(idea|problem|question):(ru|en)$/.exec(String(q.data || ''));
  if (ft && q.from && q.message) { const chat = q.message.chat.id, ru = ft[2] === 'ru', ask = { idea: ['Напишите вашу идею следующим сообщением.', 'Write your idea in the next message.'], problem: ['Напишите, что случилось и на каком устройстве, следующим сообщением.', 'Write what happened and on which device in the next message.'], question: ['Напишите ваш вопрос следующим сообщением.', 'Write your question in the next message.'] }[ft[1]][ru ? 0 : 1]; fbPending.set(chat, Date.now()); fbKind.set(chat, ft[1]); say(); return tgRetry('editMessageText', { chat_id: chat, message_id: q.message.message_id, parse_mode: 'HTML', text: '💬 <b>XOKO GAMES — ' + (ru ? 'Обратная связь' : 'Feedback') + '</b>\n' + fbName(ft[1], ru) + '\n\n' + ask + (ru ? '\nОтвет придёт сюда.' : '\nThe answer comes here.'), reply_markup: fbPick(ru, ft[1]) }).catch(e => console.error('fb type', e.message)); }
  if (!q.from || String(q.from.id) !== String(FB_OWNER) || !q.message) return say();
  const m = /^(rq|fb):(\w):([\w-]{4,20})$/.exec(String(q.data || '')); if (!m) return say();
  const ph = !!q.message.photo, edit = (text, kb) => cardEdit(q.message.message_id, ph, text, kb);
  if (m[1] === 'fb') { const c = fbCards[m[3]]; if (!c) return say('This card is too old', 1); if (m[2] === 'r') { say(); return owner('✍️ <b>Your answer</b> · ' + m[3] + '\nWrite it as a reply to this message. ' + fbEsc(c.who) + ' gets it ' + (c.how === 'email' ? 'by email.' : 'in Telegram.'), null, 0, { force_reply: true, input_field_placeholder: 'Your answer' }); } c.m = q.message.message_id; c.ph = ph; if (m[2] === 'd') c.done = now(); else { delete c.done; delete c.ans; } saveJson('fbcards.json', fbCards); say(m[2] === 'd' ? 'Done' : 'Open again'); return edit(fbCard(c, m[3]), fbKb(c, m[3])); }
  const x = Object.values(db.users).find(v => v.rq && v.rq.id === m[3]); if (!x) return say('This request is too old', 1);
  if (m[2] === 'x') { if (x.rq.st === 'code' && x.rs && x.rs.via === 'hand') delete x.rs; x.rq.st = 'x'; x.rq.t2 = now(); saveUsers(); say('Closed'); return edit(rqCard(x), rqKb(x.rq)); }
  if (x.rq.st === 'done' || x.rq.st === 'x') { say('Already closed', 1); return edit(rqCard(x), rqKb(x.rq)); }
  x.rq.m = q.message.message_id; x.rq.ph = ph; if (!phoneOf(x)) return say('The player removed his phone number', 1);
  const c = rqCode(x); say('The code works for 1 hour from now'); await owner(c.text, c.kb); return edit(rqCard(x), rqKb(x.rq));
}
// "Share my number": Telegram itself confirms that the number belongs to this person
async function prContact(msg, lang) {
  const chat = msg.chat.id, ru = lang === 'ru', a = prAsk.get(chat), x = a && db.users[a.uid], off = { remove_keyboard: true };
  const out = (t, kb) => tgRetry('sendMessage', { chat_id: chat, parse_mode: 'HTML', text: '🔑 <b>XOKO GAMES — ' + (ru ? 'Восстановление пароля' : 'Password recovery') + '</b>\n\n' + t, reply_markup: kb || off }).catch(e => console.error('share', e.message));
  if (!x || now() - a.at > 1800e3) return out(ru ? '⏳ Время вышло. Откройте xokogames.com → Войти → Забыли пароль?' : '⏳ Time is over. Open xokogames.com → Sign in → Forgot password?');
  if (!msg.contact.user_id || !msg.from || msg.contact.user_id !== msg.from.id) return out(ru ? '❌ Нужен ваш собственный номер. Нажмите кнопку «Поделиться номером».' : '❌ It must be your own number. Press the “Share my number” button.', shareKb(ru));
  const d = String(msg.contact.phone_number || '').replace(/\D/g, ''), w = phoneOf(x).replace(/\D/g, '');
  if (!d || (d !== w && !(d.length === 11 && d[0] === '7' && d.slice(1) === w))) return out(ru ? '❌ Это не номер вашего аккаунта. Попробуйте другой способ на сайте.' : '❌ This is not the number of your account. Try another way on the site.');
  prAsk.delete(chat); const wait = rsWait(x); if (wait) return out(ru ? 'Слишком много кодов. Попробуйте позже.' : 'Too many codes. Try later.');
  await out(ru ? '✅ Номер верный.' : '✅ The number is right.'); await rsBot(chat, x, 'share', ru).catch(e => console.error('share code', e.message)); if (a.c) a.c.sent = 1;
}
const shareKb = ru => ({ keyboard: [[{ text: ru ? '📱 Поделиться номером' : '📱 Share my number', request_contact: true }]], resize_keyboard: true, one_time_keyboard: true });
function prShare(msg, c, lang) { const chat = msg.chat.id, x = db.users[c.uid], ru = lang === 'ru'; prAsk.set(chat, { uid: x.id, at: now(), c }); tgPic(chat, ru ? 'tg-reset-ru.png' : 'tg-reset-en.png', '🔑 <b>XOKO GAMES — ' + (ru ? 'Восстановление пароля</b>\n\nНажмите кнопку внизу. Telegram пришлёт нам ваш номер телефона, и мы сравним его с номером аккаунта.' : 'Password recovery</b>\n\nPress the button below. Telegram will send us your phone number, and we compare it with your account.'), shareKb(ru)).catch(e => console.error('share ask', e.message)); return null; }
async function prApi(p, req, res, ip, u) {
  const bad = (e, s) => json(res, s || 400, { error: e }), b = await body(req, 900), what = p.slice(8);
  if (what === 'who') { // who are you: the ways of this account, contacts are masked
    let x = null; if (b.me) { if (!u || !u.contact) return bad('Sign in first', 401); x = u; } else { if (limited('prwho:' + ip, 30, 600000)) return bad('Too many tries. Wait 10 minutes.', 429); x = prFind(b); }
    if (!x) return bad('No such account', 404); return json(res, 200, { t: prTicket(x, 'who'), ways: prWays(x) }); }
  if (what === 'open') { if (limited('propen:' + ip, 40, 600000)) return bad('Too many tries. Wait 10 minutes.', 429); const k = sha(String(b.k || '')), x = Object.values(db.users).find(v => v.rs && v.rs.k === k); if (!x || now() - x.rs.at > RS_MS) return bad('The code expired. Send a new one.'); return json(res, 200, { t: prTicket(x, 'who'), ways: prWays(x), via: x.rs.via }); }
  if (what === 'notme') { // "this was not me": everybody out, the new password and the codes stop working
    if (limited('prnot:' + ip, 20, 3600e3)) return bad('Too many tries. Wait a little.', 429); const k = sha(String(b.k || '')), x = Object.values(db.users).find(v => v.nm && v.nm.k === k); if (!x || now() - x.nm.at > 3 * 864e5) return bad('Link expired. Try again.');
    delete x.nm; delete x.pass; delete x.rc; delete x.rh; delete x.rs; saveUsers(); endOthers(x.id); owner('🚨 <b>XOKO GAMES — Security Alert</b>\n“This was not me”\n\n👤 <b>' + fbEsc(x.name) + '</b> · ID ' + prNum(x) + '\n' + stOf(x) + '\n🪙 ' + (x.coins || 0) + ' coins\n🕒 ' + mosc() + '\n\nAll devices are signed out. The new password and codes do not work any more. The player can now set his own password.'); return json(res, 200, { t: prTicket(x, 'who'), ways: prWays(x) }); }
  if (what === 'new') { const r = prRec(b.t, 'pass'), x = r && db.users[r.uid]; if (!x) return bad('Start again'); const pw = String(b.password || ''); if (pw.length < 6 || pw.length > 100) return bad('Password: at least 6 characters');
    prTk.delete(String(b.t)); const was = !!x.verified; x.pass = hashPass(pw); delete x.rh; delete x.rs; if (x.rq && x.rq.st !== 'x') { x.rq.st = 'done'; x.rq.t2 = now(); rqEdit(x); }
    if (r.via === 'mail' && mailOf(x)) { x.verified = true; confirmed(x, 'mail', mailKey(mailOf(x)), was); } else if (r.via === 'share' && !was) { x.verified = true; saveUsers(); okCard(x, 'phone, ' + prPhone(phoneOf(x)) + ' (Telegram)', '', '', false, 0); }
    const recovery = rcMake(x, 'rc'); endOthers(x.id); startSession(res, x); pwNotice(x); return json(res, 200, { user: publicUser(x), recovery }); }
  const r = prRec(b.t, 'who'), x = r && db.users[r.uid]; if (!x) return bad('Start again'); const ru = b.lang === 'ru';
  if (what === 'send') { const w = prWays(x), via = b.via === 'tg' ? 'tg' : 'mail'; if (!w[via]) return bad('Start again'); const e = rsWait(x); if (e) return bad(e, 429);
    if (via === 'tg') { try { await rsBot(x.tg.id, x, 'tg', ru); } catch (er) { console.error('reset tg', er.message); return bad('Telegram did not take the message', 502); } return json(res, 200, { ok: true }); }
    const { code, k } = rsMake(x, 'mail'), rs = x.rs, m = rsMail(x, code, k, ru); try { await sendMail(mailOf(x), m.subject, m.text, { html: m.html }); } catch (er) { console.error('reset mail', er.message); if (x.rs === rs) { delete x.rs; saveUsers(); } return bad('Could not send the email. Try later.', 502); } return json(res, 200, { ok: true }); }
  if (what === 'share') { if (!prWays(x).share) return bad('Start again'); const c = tgCode('share', x.id); r.c = c; return json(res, 200, { telegram: 'https://t.me/' + BOT_NAME + '?start=p_' + c }); }
  if (what === 'shared') { const c = r.c && tgCodes.get(r.c); return json(res, 200, { sent: !!(c && c.sent) }); }
  if (what === 'help') { if (!rqApp[b.via]) return bad('Choose a messenger'); if (!phoneOf(x)) return bad('Start again');
    const o = x.rq && (x.rq.st === 'new' || x.rq.st === 'code') && now() - x.rq.at < 864e5 ? x.rq : null; if (o && o.via === b.via) return json(res, 200, { ok: true, id: o.id, again: 1 });
    if (o && o.chg >= 3) return bad('Too many tries. Wait a little.', 429); x.rq = { id: o ? o.id : 'XR-' + crypto.randomInt(100000, 1000000), via: b.via, lang: ru ? 'ru' : 'en', at: now(), st: 'new', chg: o ? (o.chg || 0) + 1 : 0 }; saveUsers();
    { const q = x.rq; owner(rqCard(x), rqKb(q)).then(j => { if (j && j.ok && j.result) { q.m = j.result.message_id; q.ph = !!j.result.photo; saveUsers(); } }); } if (mailOn() && FB_MAIL) { const ru = ownSet.lang === 'ru', L = (e, r) => ru ? r : e, one = v => String(v || '').replace(/[\r\n]+/g, ' ').trim(), nm = one(x.name) + ' · ID ' + prNum(x), nt = L('Open the card in Telegram and press "Create the code". Send the code only to this phone number.', 'Откройте карточку в Telegram и нажмите «Создать код». Отправьте код только на этот номер.');
      sendMail(FB_MAIL, L('XOKO password request ', 'XOKO сброс пароля ') + x.rq.id + ' · ' + rqApp[b.via], L('Password request ', 'Сброс пароля ') + x.rq.id + '\n\n' + L('Player: ', 'Игрок: ') + nm + '\n' + L('Write in: ', 'Написать в: ') + rqApp[b.via] + '\n' + L('Phone: ', 'Телефон: ') + phoneOf(x) + '\n' + (ru ? mosc().replace('(Moscow)', '(Москва)') : mosc()) + '\n\n' + nt + '\n' + OWN_BOT, { html: mailPage(L('Password Reset Request', 'Сброс пароля'), ownTop(L('A player needs a code', 'Игроку нужен код'), x.rq.id) + '<div style="height:16px"></div>' + ownTab([ownRow(L('Player', 'Игрок'), nm), ownRow(L('Write in', 'Написать в'), rqApp[b.via]), ownRow(L('Phone', 'Телефон'), phoneOf(x)), ownRow(L('Time', 'Время'), (ru ? mosc().replace('(Moscow)', '(Москва)') : mosc()))]) + mailBtn(OWN_BOT, L('Open Telegram', 'Открыть Telegram')) + '<div style="margin-top:14px;color:#50665C;font-size:14px">' + mailEsc(nt) + '</div>', ru, 1) }).catch(e => console.error('request mail', e.message)); } return json(res, 200, { ok: true, id: x.rq.id }); }
  if (what === 'check') { if (limited('prchk:' + ip, 60, 600000)) return bad('Too many tries. Wait 10 minutes.', 429); const c = rcClean(b.code);
    if (c.length === 16) { if (limited('prrc:' + x.id, 20, 600000)) return bad('Too many tries. Wait 10 minutes.', 429); if (!rcOk(x, c)) return bad('Wrong number or recovery code'); return json(res, 200, { t: prTicket(x, 'pass', 'rc') }); }
    const s = x.rs; if (!s || now() - s.at > RS_MS) return bad('The code expired. Send a new one.'); if (s.n >= RS_TRY) return bad('Too many wrong tries. Send a new code.'); s.n++;
    if (sha(x.id + ':rs:' + c) !== s.h) { saveUsers(); const left = RS_TRY - s.n; if (!left) { owner('🚨 <b>XOKO GAMES — Security Alert</b>\n5 wrong codes for the password\n\n👤 <b>' + fbEsc(x.name) + '</b> · ID ' + prNum(x) + '\n' + stOf(x) + '\n🕒 ' + mosc() + '\n\nThe code is dead now. Nothing to do. If it repeats, somebody tries to open this account.'); const rt = !!(x.tg && x.tg.lang !== 'en'), t = 'XOKO GAMES\n\nКто-то 5 раз ввёл неверный код для вашего аккаунта. Этот код больше не работает. Если это были не вы, ничего не делайте: пароль прежний.\n\nSomebody typed a wrong code for your account 5 times. This code no longer works. If it was not you, do nothing: your password is the same.', th = rt ? '⚠️ <b>XOKO GAMES — 5 неверных кодов</b>\n\n' + whoOf(x, 1) + '\n\nКто-то 5 раз ввёл неверный код. Этот код больше не работает.\n\n🛡️ Это были не вы? Ничего не делайте: пароль прежний.\n\n<b>XOKO Games</b> ♠️ ♥️ ♣️ ♦️' : '⚠️ <b>XOKO GAMES — 5 wrong codes</b>\n\n' + whoOf(x, 0) + '\n\nSomebody typed a wrong code 5 times. This code no longer works.\n\n🛡️ Was it not you? Do nothing: your password is the same.\n\n<b>XOKO Games</b> ♠️ ♥️ ♣️ ♦️'; if (x.tg && x.tg.id && BOT_TOKEN) tgRetry('sendMessage', { chat_id: x.tg.id, parse_mode: 'HTML', text: th }).catch(() => {}); else if (mailOn() && mailOf(x) && x.verified) sendMail(mailOf(x), 'XOKO: неверный код / wrong code', t).catch(() => {}); return bad('Too many wrong tries. Send a new code.'); } return json(res, 400, { error: 'Wrong code', left }); }
    const via = s.via; delete x.rs; saveUsers(); return json(res, 200, { t: prTicket(x, 'pass', via) }); }
  return bad('Not found', 404);
}
const playButton = lang => ({ inline_keyboard: [[{ text: T.t(lang, 'playBtn'), url: SITE }]] });
const tgDocIds = {}; async function tgDoc(chat, f) { if (tgDocIds[f]) return tg('sendDocument', { chat_id: chat, document: tgDocIds[f] }); let buf; try { buf = fs.readFileSync(path.join(PUB, f)); } catch (e) { return null; } for (const base of [TG_RELAY, 'https://api.telegram.org']) { try { const fd = new FormData(); fd.append('chat_id', String(chat)); fd.append('document', new Blob([buf], { type: 'application/pdf' }), f); const r = await fetch(`${base}/bot${BOT_TOKEN}/sendDocument`, { method: 'POST', body: fd, signal: AbortSignal.timeout(30000) }); const j = await r.json(); if (j.ok) { tgDocIds[f] = j.result.document.file_id; return j; } } catch (e) { /* try the next way */ } } return null; } async function onMessage(msg) {
  const chat = msg.chat.id, from = msg.from || {}, lkU = Object.values(db.users).find(v => v.tg && v.tg.id === from.id), lang = (lkU && lkU.lg) || T.lang(from.language_code);
  const text = String(msg.text || '').trim();
  const [cmd, arg] = text.split(/\s+/);
  const ru = lang === 'ru', reply = (key, extra = {}) => botPic[key] && BOT_TOKEN && lang !== 'fa' ? (tgPic(chat, 'tg-' + botPic[key] + '-' + (ru ? 'ru' : 'en') + '.png', T.t(lang, key, extra), extra.code ? codeKb(extra.code, ru) : playButton(lang)).catch(e => console.error('bot', key, e.message)), null) : tg('sendMessage', { chat_id: chat, text: T.t(lang, key, extra), parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: extra.code ? codeKb(extra.code, ru) : (key === 'welcome' || key === 'help') ? { inline_keyboard: [[{ text: T.t(lang, 'playBtn'), url: SITE }], [{ text: T.t(lang, 'chanBtn'), url: 'https://t.me/xokogame' }]] } : playButton(lang) });
  const linked = () => Object.values(db.users).find(u => u.tg && u.tg.id === from.id);

  if (String(from.id) === String(FB_OWNER) && msg.reply_to_message && text && !text.startsWith('/')) { const q = /FB-\d{6}/.exec(String(msg.reply_to_message.text || msg.reply_to_message.caption || '')); if (q) { fbAnswer(q[0], text).catch(e => console.error('answer', e.message)); return null; } }
  if (cmd === '/cards' && String(from.id) === String(FB_OWNER)) { ownSet.lang = arg === 'ru' || arg === 'en' ? arg : ownSet.lang === 'ru' ? 'en' : 'ru'; saveJson('owner.json', ownSet); return tg('sendMessage', { chat_id: chat, parse_mode: 'HTML', text: ownSet.lang === 'ru' ? '💬 <b>XOKO GAMES — Язык карточек</b>\n\n✅ Русский. На английский: /cards en' : '💬 <b>XOKO GAMES — Card language</b>\n\n✅ English. For Russian: /cards ru' }); }
  if (msg.contact) { prContact(msg, lang).catch(e => console.error('share', e.message)); return null; }
  { const pd = fbPending.get(chat); if (pd && Date.now() - pd < 600000 && text && !text.startsWith('/')) { fbPending.delete(chat); let fid = ''; const lu = linked(); if (!fbOk('tg' + chat)) return tg('sendMessage', { chat_id: chat, text: T.t(lang, 'fbThanks', { id: fid ? (ru ? '\nНомер: ' : '\nNumber: ') + fid : '' }), parse_mode: 'HTML' }); fid = fbSend('bot', (from.first_name || '') + (from.username ? ' @' + from.username : '') + (lu ? ' · #' + (lu.num || '') : ''), text, fbInfo(lu), { how: 'tg', tgid: chat, contact: 'Telegram', lang, kind: fbKind.get(chat) || '' }); fbKind.delete(chat); return tg('sendMessage', { chat_id: chat, text: T.t(lang, 'fbThanks', { id: fid ? (ru ? '\nНомер: ' : '\nNumber: ') + fid : '' }), parse_mode: 'HTML', reply_markup: playButton(lang) }); } }
  if (cmd === '/feedback') { const rest = text.replace(/^\/feedback(@\w+)?\s*/i, ''); let fid = ''; if (rest) { const lu = linked(); if (fbOk('tg' + chat)) fid = fbSend('bot', (from.first_name || '') + (from.username ? ' @' + from.username : '') + (lu ? ' · #' + (lu.num || '') : ''), rest, fbInfo(lu), { how: 'tg', tgid: chat, contact: 'Telegram', lang, kind: fbKind.get(chat) || '' }); fbKind.delete(chat); return tg('sendMessage', { chat_id: chat, text: T.t(lang, 'fbThanks', { id: fid ? (ru ? '\nНомер: ' : '\nNumber: ') + fid : '' }), parse_mode: 'HTML', reply_markup: playButton(lang) }); } fbPending.set(chat, Date.now()); fbKind.delete(chat); return tg('sendMessage', { chat_id: chat, text: T.t(lang, 'fbAsk'), parse_mode: 'HTML', reply_markup: fbPick(ru) }); }
  if (cmd === '/start' && arg && arg.startsWith('c_')) {
    const x = tgCodes.get(arg.slice(2));
    if (!x || x.kind !== 'confirm' || !db.users[x.uid]) return reply('expired');
    const old = linked(); if (old && old.id !== x.uid) delete old.tg;
    const u = db.users[x.uid];
    const was = !!u.verified; u.tg = { id: from.id, username: from.username || '', lang }; u.verified = true; const got = confirmed(u, 'tg', 'tg' + from.id, was);
    tgCodes.delete(arg.slice(2));
    return reply('confirmed', { name: u.name, who: whoOf(u, ru), coins: '\n🪙 ' + (got ? '+' + got + ' · ' : '') + (u.coins || 0) + (ru ? ' монет' : ' coins') });
  }
  if (cmd === '/start' && arg && arg.startsWith('p_')) { const x = tgCodes.get(arg.slice(2)); if (!x || x.kind !== 'share' || !db.users[x.uid]) return reply('expired'); return prShare(msg, x, lang); }
  if (cmd === '/start' && arg && arg.startsWith('o_')) {
    const x = tgCodes.get(arg.slice(2)), u = x && x.kind === 'oldtg' && db.users[x.uid], rec = u && tgChg.get(u.id);
    if (!rec || !u.tg) return reply('expired');
    if (u.tg.id !== from.id) return reply('tgchgNotOld');
    return reply('tgchgCode', { num: u.num, who: whoOf(u, ru), code: rec.code });
  }
  if (cmd === '/start' && arg && arg.startsWith('n_')) {
    const x = tgCodes.get(arg.slice(2)), u = x && x.kind === 'newtg' && db.users[x.uid];
    if (!u || x.done) return reply('expired');
    if (from.id === x.old) { x.why = 'Same Telegram'; return reply('tgchgSame'); }
    if (linked()) { x.why = 'This Telegram is already used by another account'; return reply('tgchgUsed'); }
    const old = x.old, ol = u.tg && u.tg.lang;
    u.tg = { id: from.id, username: from.username || '', lang }; if (u.contact && u.contact.kind === 'telegram') u.contact.value = 'tg:' + from.id;
    u.verified = true; x.done = true; saveUsers();
    if (old) tgRetry('sendMessage', { chat_id: old, text: T.t(ol || 'ru', 'tgchgGone', { num: u.num }), parse_mode: 'HTML' }).catch(() => {});
    return reply('tgchgDone', { name: u.name, num: u.num, who: whoOf(u, ru) });
  }
  if (cmd === '/start' && arg && arg.startsWith('l_')) {
    const x = tgCodes.get(arg.slice(2));
    if (!x || x.kind !== 'login') return reply('expired');
    const u = linked() || tgAccount(from, x.uid, x.name);
    x.approvedUid = u.id;
    return reply('loginOkDigits', { name: u.name, who: whoOf(u, ru), code: digitCode(u.id) });
  }
  if (cmd === '/code') {
    const u = linked() || tgAccount(from);
    return reply('digits', { name: u.name, num: prNum(u), who: whoOf(u, ru), code: digitCode(u.id) });
  }
  if (cmd === '/password') {
    const u = linked();
    if (!u) return reply('pwnone');
    if (rsWait(u)) return reply('pwlimit');
    rsBot(chat, u, 'tg', lang === 'ru').catch(e => console.error('bot password', e.message)); return null;
  }
  if (cmd === '/rules' || cmd === '/strategy' || cmd === '/controls' || cmd === '/games') return tg('sendMessage', { chat_id: chat, ...gamesMsg(cmd === '/rules' ? 'r' : cmd === '/strategy' ? 's' : cmd === '/controls' ? 'c' : '', gL(lang)) });
  if (cmd === '/install') return reply('install');
  if (cmd === '/help') return reply('help');
  if (cmd === '/play') return reply('play');
  tgPic(chat, ru ? 'tg-hello-ru.png' : 'tg-hello-en.png', T.t(lang, 'welcome', { name: from.first_name || '' }), { inline_keyboard: [[{ text: T.t(lang, 'playBtn'), url: SITE }], [{ text: T.t(lang, 'chanBtn'), url: 'https://t.me/xokogame' }]] }).catch(e => console.error('welcome', e.message)); return null;
}
async function poll() {
  if (!BOT_TOKEN) { console.log('No TELEGRAM_TOKEN: bot is off'); return; }
  let offset = readJson('tg.json', { offset: 0 }).offset;
  for (;;) {
    try {
      const r = await tg('getUpdates', { offset, timeout: 50, allowed_updates: ['message', 'callback_query'] });
      if (r.ok) for (const up of r.result) {
        offset = up.update_id + 1; saveJson('tg.json', { offset });
        if (up.message) onMessage(up.message).catch(e => console.error('bot', e.message));
      } else { console.error('telegram', r.description); await new Promise(s => setTimeout(s, 5000)); }
    } catch (e) { console.error('telegram poll', e.message); await new Promise(s => setTimeout(s, 5000)); }
  }
}
/* Telegram: Russia often cuts this server's connections to Telegram. Webhook first (Telegram brings messages, we answer in the same reply), quick retries, polling only as fallback */ const TG_SECRET = crypto.createHash('sha256').update('toor-hook:' + BOT_TOKEN).digest('hex').slice(0, 32); const tgSleep = ms => new Promise(s => setTimeout(s, ms)); const TG_RELAY = process.env.TG_RELAY || 'https://72-56-118-192.sslip.io'; async function tgOnce(method, params, ms) { const opts = () => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(params || {}), signal: AbortSignal.timeout(ms) }); let r; try { r = await fetch(`${TG_RELAY}/bot${BOT_TOKEN}/${method}`, opts()); if (r.status === 403 || r.status >= 500) throw new Error('relay ' + r.status); } catch (e) { r = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, opts()); } return r.json(); } async function tgRetry(method, params) { let err; for (let k = 0; k < 6; k++) { try { return await tgOnce(method, params, 12000); } catch (e) { err = e; await tgSleep(1500 + k * 1000); } } throw err; } let tgCaptured = null, tgCapture = false; async function answerFor(msg) { tgCaptured = null; tgCapture = true; let pr; try { pr = onMessage(msg); } finally { tgCapture = false; } const a = tgCaptured; tgCaptured = null; await pr; return a; } const tgSeen = new Set(); function tgFirst(id) { if (tgSeen.has(id)) return false; tgSeen.add(id); if (tgSeen.size > 2000) tgSeen.delete(tgSeen.values().next().value); return true; } let hookOn = false, lastHookHit = 0; async function tgWebhook(req, res) { if (req.headers['x-telegram-bot-api-secret-token'] !== TG_SECRET) { res.writeHead(403); return res.end(); } let up; try { up = await body(req); } catch (e) { res.writeHead(400); return res.end(); } lastHookHit = now(); if (up && up.callback_query && tgFirst(up.update_id)) { onCallback(up.callback_query).catch(e => console.error('button', e.message)); res.writeHead(200); return res.end(); } if (!up || !up.message || !tgFirst(up.update_id)) { res.writeHead(200); return res.end(); } let a = null; try { a = await answerFor(up.message); } catch (e) { console.error('bot', e.message); } if (!a) { res.writeHead(200); return res.end(); } return json(res, 200, a); } async function pollOnce(offset) { const r = await tgOnce('getUpdates', { offset, timeout: 25, allowed_updates: ['message', 'callback_query'] }, 35000); if (!r.ok) throw new Error(r.description || 'getUpdates failed'); for (const up of r.result) { offset = up.update_id + 1; saveJson('tg.json', { offset }); if (up.callback_query && tgFirst(up.update_id)) onCallback(up.callback_query).catch(e => console.error('button', e.message)); if (up.message && tgFirst(up.update_id)) { const a = await answerFor(up.message).catch(e => { console.error('bot', e.message); return null; }); if (a) { const { method, ...params } = a; tgRetry(method, params).catch(e => console.error('bot send', e.message)); } } } return offset; } async function bot() { if (!BOT_TOKEN) { console.log('No TELEGRAM_TOKEN: bot is off'); return; } (async () => { const P = [['ru', 'Карточные игры с друзьями · xokogames.com', 'XOKO Games: карточные игры с семьёй и друзьями онлайн. Один аккаунт, много игр. Нажмите «Старт».'], ['en', 'Card games with friends · xokogames.com', 'XOKO Games: card games with family and friends online. One account, many games. Press Start.'], ['', 'XOKO Games · карточные игры · card games with friends', 'XOKO Games: карточные игры с друзьями онлайн. Card games with friends online. Нажмите «Старт» / Press Start.']]; for (const [lc, s, d] of P) { try { await tgRetry('setMyShortDescription', { short_description: s, language_code: lc }); await tgRetry('setMyDescription', { description: d, language_code: lc }); } catch (e) { console.log('telegram profile', e.message); } } try { const C = (a) => a.map(([command, description]) => ({ command, description })); await tgRetry('setMyCommands', { commands: C([['play', '▶️ Open XOKO Games'], ['games', '🃏 Rules, strategy, controls'], ['install', '📲 Add to your home screen'], ['code', '🔐 Sign-in code'], ['password', '🔑 New password'], ['feedback', '💬 Write to us'], ['help', '❓ Help']]) }); await tgRetry('setMyCommands', { language_code: 'ru', commands: C([['play', '▶️ Открыть XOKO Games'], ['games', '🃏 Правила, стратегия, управление'], ['install', '📲 Добавить на главный экран'], ['code', '🔐 Код для входа'], ['password', '🔑 Новый пароль'], ['feedback', '💬 Написать нам'], ['help', '❓ Помощь']]) }); } catch (e) { console.log('telegram commands', e.message); } console.log('telegram profile set'); })(); let offset = readJson('tg.json', { offset: 0 }).offset; let nextHookTry = 0, fails = 0; const useHook = process.env.TG_WEBHOOK === '1'; if (!useHook) { for (let k = 0; k < 40; k++) { try { const r = await tgOnce('deleteWebhook', {}, 12000); if (r.ok) { console.log('telegram polling mode'); break; } } catch (e) { } await tgSleep(2000); } } for (;;) { if (useHook && !hookOn && Date.now() >= nextHookTry) { try { const r = await tgOnce('setWebhook', { url: `${SITE}/tg/${TG_SECRET}`, secret_token: TG_SECRET, allowed_updates: ['message', 'callback_query'], max_connections: 20 }, 12000); if (r.ok) { hookOn = true; console.log('telegram webhook on'); } else nextHookTry = Date.now() + 600000; } catch (e) { nextHookTry = Date.now() + 60000; } } if (hookOn) { await tgSleep(600000); try { const r = await tgOnce('getWebhookInfo', {}, 12000); const i = r.ok ? r.result : null; if (i && i.pending_update_count > 0 && i.last_error_date && now() / 1000 - i.last_error_date < 900 && now() - lastHookHit > 900000) { await tgOnce('deleteWebhook', {}, 12000); hookOn = false; nextHookTry = Date.now() + 3600000; console.error('telegram webhook not reaching us:', i.last_error_message, '- back to polling'); } } catch (e) { } continue; } try { offset = await pollOnce(offset); fails = 0; } catch (e) { fails++; if (fails % 10 === 1) console.error('telegram poll', e.message); await tgSleep(1000); } } } bot();

async function botName() { if (!BOT_TOKEN) return; try { const a = await tgRetry('getMe'), n = a && a.ok && a.result && a.result.username; if (n && /^\w{4,40}$/.test(n) && n !== BOT_NAME) { console.log('bot name:', n); BOT_NAME = n; } } catch (e) { console.error('bot name', e.message); } }
setTimeout(botName, 500); setInterval(botName, 3600e3);

// guests who did not come back: the last visit is counted from the first start of this version
const isGuest = u => !u.contact && !u.tg && !u.verified && !u.phone && !u.pass && !mailOf(u);
function cleanGuests() {
  try {
    const t = now(), seated = new Set(); let mark = 0; for (const x of tables.values()) for (const s of x.t.seats) if (s && s.uid) seated.add(s.uid);
    for (const u of Object.values(db.users)) if (!u.sn) { u.sn = t; mark++; }
    const out = Object.values(db.users).filter(u => isGuest(u) && t - u.sn > GUEST_KEEP_DAYS * 864e5 && !seated.has(u.id) && !isOnline(u.id));
    if (out.length) {
      backupNow(); const ids = new Set(out.map(u => u.id));
      for (const u of out) { if (u.num && !oldNums.includes(u.num)) oldNums.push(u.num); delete db.users[u.id]; }
      for (const u of Object.values(db.users)) if (u.fr) for (const k of ['f', 'i', 'o', 'b']) if (Array.isArray(u.fr[k])) u.fr[k] = u.fr[k].filter(id => !ids.has(id));
      for (const [k, s] of Object.entries(db.sessions)) if (ids.has(s.uid)) delete db.sessions[k];
      for (const id of ids) { seenAt.delete(id); invites.delete(id); gifts.delete(id); }
      for (const f of fs.readdirSync(AVDIR)) if (ids.has(f.split('_')[0])) fs.rmSync(path.join(AVDIR, f), { force: true });
      saveJson('old-ids.json', oldNums); saveSessions(); console.log('old guests deleted:', out.length);
    }
    if (out.length || mark) saveUsers(); return out.length;
  } catch (e) { console.error('clean guests', e.message); return 0; }
}
setTimeout(cleanGuests, 60000); setInterval(cleanGuests, 12 * 3600e3);

// clean old sessions of deleted users, old tables
setInterval(() => {
  for (const [k, s] of Object.entries(db.sessions)) if (!db.users[s.uid]) delete db.sessions[k];
  for (const [c, x] of tables) if (!x.subs.size && now() - x.t.ts > 3 * 864e5) tables.delete(c);
}, 3600e3);
process.on('SIGTERM', () => { saveTables(); setTimeout(() => process.exit(0), 600); });
