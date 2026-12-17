'use strict';
// Telegram bot texts in English, Russian and Dari.
// Dari texts are a first draft: a native speaker should check them.
const SITE = process.env.SITE_URL || 'https://toorgame.ru';

const L = {
  en: {
    playBtn: '▶️ Play TOOR',
    signInBtn: '🔑 Sign in to TOOR',
    welcome: 'Hi {name}! 🃏 <b>TOOR</b> is a card game for 4 players.\n\nTap <b>Play TOOR</b> to open the game.\n\n/rules – how to play\n/install – add TOOR to your home screen\n/code – sign in on a new phone\n/help – help',
    play: '🃏 Open the game: ' + SITE,
    confirmed: '✅ Done, {name}! Your TOOR account is confirmed. Go back to the game and play.',
    expired: '⏳ This link has expired. Open the game and try again.',
    noAccount: 'No TOOR account is linked to this Telegram yet. Open the game, register, and confirm with Telegram.',
    digits: '🔐 {name}, your Player Code is <b>{num}</b>.\nSign-in code: <b>{code}</b>\nType it in the game: Profile → Player Code. It works once, for 10 minutes. Do not share it.',
    loginOkDigits: '✅ {name}, you are signed in. Go back to the game.\nIf the game did not open by itself, type this code there: <b>{code}</b> (10 minutes, once).',
    loginOk: '✅ {name}, you are signed in. Go back to the game.',
    codeLink: '{name}, tap the button to sign in to TOOR on this phone. The link works once, for 15 minutes.',
    help: 'Questions or problems? Write to the game owner in this chat, or ask at the table.\n\n/rules – how to play\n/install – home screen\n/code – sign-in link',
    install: '<b>Add TOOR to your home screen</b>\n\n<b>iPhone (Safari)</b>\n1. Open ' + SITE + ' in Safari on your iPhone.\n2. Tap the <b>menu</b> icon (≡ or ⋯) at the bottom of the screen.\n3. Choose <i>Share</i> (square with an arrow).\n4. Tap <i>Show more</i>.\n5. Tap <i>Add to Home Screen</i>.\n6. Tap <i>Add</i>, then open TOOR from the new icon.\n\n<b>Android (Chrome)</b>\n1. Open ' + SITE + ' in Google Chrome on your phone.\n2. Tap the <b>⋮</b> menu (three dots) in the top right corner.\n3. Scroll the menu a little if needed.\n4. Tap <i>Install app</i> (or <i>Add to Home screen</i>).\n5. Tap <i>Install</i> (or <i>Add</i>) to confirm.\n6. Open TOOR from the new icon. It works like an app.',
    rules: ['<b>TOOR rules</b>', '4 players, each alone, 13 cards each. Turns go to the right. 13 rounds. Fewest points wins.', '', '<b>Points:</b> each ♥ 1 · 10♦ 3 · J♣ 5 · Q♠ 9 (30 per round).', '', '<b>Q♠ swap (every round):</b> if Q♠ is your only spade, it goes to the player with the most spades (tie: the first of them to the right). That player gives you any card back.', '', '<b>Who starts:</b> round 1 – the 2♣ holder, with any card. Later rounds – the player to the right of whoever took the most points in the previous round (tie: right of the one who took Q♠). After a big win – the player to the right of the winner.', '', '<b>Play:</b> follow the first suit if you can, else play any card. The highest card of the first suit takes the trick.', '', '<b>First trick of every round, when clubs are led:</b>', '• J♣ is blocked while you have other clubs. The first player may lead J♣.', '• No clubs: you may play ♥, 10♦ or Q♠ only if all your cards have points.', 'When another suit is led: no limits.', '', '<b>End of round:</b>', '• Exactly 1 point goes to the Q♠ taker, and your round counts as zero.', '• Big win: one player has all 30 points – −30 for them, +30 for the others. One opponent with 2 or more points stops it.', '• Zero rounds in a row: 3 = −10, 6 = −20, 9 = −30, 12 = −40.', '', '<b>Draw:</b> if the final scores are two pairs (like 45 · 45 · 150 · 150), there is no winner: 2 gold and 2 silver cups.', '', 'Full rules with examples: see the PDF below.'].join(String.fromCharCode(10)), rulesBtn: '📄 Full rules', rulesOld: '<b>TOOR rules</b>\n4 players, each alone, 13 cards each. Turns go to the right. Fewest points after 13 rounds wins. If the scores end as two pairs (like 45 · 45 · 150 · 150), it is a draw: 2 gold, 2 silver.\n\n<b>Points:</b> each ♥ 1 · 10♦ 3 · J♣ 5 · Q♠ 9 (30 per round).\n\n<b>Start:</b> if Q♠ is your only spade, it goes to the player with most spades, who gives you any card back. Round 1: the 2♣ holder starts and can play any card. Later: the player to the right of whoever took the most points in the previous round starts (tie: right of the one who took Q♠).\n\n<b>Play:</b> follow the first suit if you can, else any card. Highest card of the first suit takes the trick. First trick started with clubs: J♣ is blocked while you have other clubs (the first player may lead J♣).\n\n<b>End of round:</b> exactly 1 point goes to the Q♠ taker. All 30 points = big win: −30 for you, +30 for others. 3 zero rounds in a row = −10 (6 = −20, 9 = −30).'
  },
  ru: {
    playBtn: '▶️ Играть в TOOR',
    signInBtn: '🔑 Войти в TOOR',
    welcome: 'Привет, {name}! 🃏 <b>TOOR</b> — карточная игра для 4 игроков.\n\nНажмите <b>Играть в TOOR</b>, чтобы открыть игру.\n\n/rules – правила\n/install – добавить TOOR на главный экран\n/code – вход на новом телефоне\n/help – помощь',
    play: '🃏 Открыть игру: ' + SITE,
    confirmed: '✅ Готово, {name}! Ваш аккаунт TOOR подтверждён. Вернитесь в игру и играйте.',
    expired: '⏳ Ссылка устарела. Откройте игру и попробуйте ещё раз.',
    noAccount: 'К этому Telegram ещё не привязан аккаунт TOOR. Откройте игру, зарегистрируйтесь и подтвердите через Telegram.',
    digits: '🔐 {name}, ваш код игрока <b>{num}</b>.\nКод для входа: <b>{code}</b>\nВведите его в игре: Профиль → Код игрока. Работает один раз, 10 минут. Никому не сообщайте.',
    loginOkDigits: '✅ {name}, вы вошли. Вернитесь в игру.\nЕсли вход не произошёл сам, введите в игре этот код: <b>{code}</b> (10 минут, один раз).',
    loginOk: '✅ {name}, вы вошли. Вернитесь в игру.',
    codeLink: '{name}, нажмите кнопку, чтобы войти в TOOR на этом телефоне. Ссылка работает один раз, 15 минут.',
    help: 'Вопросы или проблемы? Напишите владельцу игры в этом чате или спросите за столом.\n\n/rules – правила\n/install – главный экран\n/code – ссылка для входа',
    install: '<b>Добавить TOOR на главный экран</b>\n\n<b>iPhone (Safari)</b>\n1. Откройте ' + SITE + ' в Safari на iPhone.\n2. Нажмите значок <b>меню</b> (≡ или ⋯) внизу экрана.\n3. Выберите <i>«Поделиться»</i> (квадрат со стрелкой).\n4. Нажмите <i>«Показать больше»</i>.\n5. Нажмите <i>«На экран “Домой”»</i>.\n6. Нажмите <i>«Добавить»</i> и открывайте TOOR с новой иконки.\n\n<b>Android (Chrome)</b>\n1. Откройте ' + SITE + ' в Google Chrome на телефоне.\n2. Нажмите меню <b>⋮</b> (три точки) в правом верхнем углу.\n3. При необходимости прокрутите меню вниз.\n4. Нажмите <i>«Установить приложение»</i> (или <i>«Добавить на главный экран»</i>).\n5. Подтвердите: <i>«Установить»</i> (или <i>«Добавить»</i>).\n6. Открывайте TOOR с новой иконки. Работает как приложение.',
    rules: ['<b>Правила TOOR</b>', '4 игрока, каждый за себя, по 13 карт. Ход идёт вправо. 13 раундов. Побеждает тот, у кого меньше всего очков.', '', '<b>Очки:</b> каждая ♥ 1 · 10♦ 3 · J♣ 5 · Q♠ 9 (30 за раунд).', '', '<b>Обмен Q♠ (каждый раунд):</b> если Q♠ — ваша единственная пика, она уходит игроку с наибольшим числом пик (при равенстве — первому из них справа). Он отдаёт вам любую карту.', '', '<b>Кто начинает:</b> раунд 1 — тот, у кого 2♣, любой картой. Дальше — игрок справа от того, кто набрал больше всего очков в прошлом раунде (при равенстве — справа от взявшего Q♠). После большой победы — игрок справа от победителя.', '', '<b>Игра:</b> ходите в масть первой карты, если можете, иначе любой картой. Старшая карта первой масти берёт взятку.', '', '<b>Первая взятка каждого раунда, если зашли с треф:</b>', '• J♣ закрыт, пока у вас есть другие трефы. Первый игрок может начать с J♣.', '• Нет треф: ♥, 10♦ или Q♠ можно, только если все ваши карты с очками.', 'Зашли с другой масти: ограничений нет.', '', '<b>Конец раунда:</b>', '• Ровно 1 очко уходит тому, кто взял Q♠, а ваш раунд считается нулевым.', '• Большая победа: у одного игрока все 30 очков — ему −30, остальным +30. Если у соперника 2 очка или больше, большой победы нет.', '• Нулевые раунды подряд: 3 = −10, 6 = −20, 9 = −30, 12 = −40.', '', '<b>Ничья:</b> если итоговые очки разделились на две пары (например 45 · 45 · 150 · 150), победителя нет: 2 золотых и 2 серебряных кубка.', '', 'Полные правила с примерами — в PDF ниже.'].join(String.fromCharCode(10)), rulesBtn: '📄 Полные правила', rulesOld: '<b>Правила TOOR</b>\n4 игрока, каждый за себя, по 13 карт. Ход идёт вправо. Побеждает тот, у кого меньше всего очков после 13 раундов. Если очки разделились на две пары (например 45 · 45 · 150 · 150), это ничья: 2 золота, 2 серебра.\n\n<b>Очки:</b> каждая ♥ 1 · 10♦ 3 · J♣ 5 · Q♠ 9 (30 за раунд).\n\n<b>Начало:</b> если Q♠ — ваша единственная пика, она уходит игроку с наибольшим числом пик, а он отдаёт вам любую карту. Раунд 1: начинает тот, у кого 2♣, любой картой. Дальше начинает игрок справа от того, кто набрал больше всего очков в прошлом раунде (при равенстве — справа от взявшего Q♠).\n\n<b>Игра:</b> ходите в масть первой карты, если можете, иначе любой картой. Старшая карта первой масти берёт взятку. В первой взятке с треф J♣ закрыт, пока есть другие трефы (первый игрок может начать с J♣).\n\n<b>Конец раунда:</b> ровно 1 очко уходит тому, кто взял Q♠. Все 30 очков — большая победа: −30 вам, +30 остальным. 3 нулевых раунда подряд = −10 (6 = −20, 9 = −30).'
  },
  fa: {
    playBtn: '▶️ بازی TOOR',
    signInBtn: '🔑 ورود به TOOR',
    welcome: 'سلام {name}! 🃏 <b>TOOR</b> یک بازی ورق برای ۴ نفر است.\n\nبرای باز کردن بازی، <b>بازی TOOR</b> را بزنید.\n\n/rules – قوانین بازی\n/install – افزودن به صفحه اصلی\n/code – ورود با گوشی جدید\n/help – کمک',
    play: '🃏 باز کردن بازی: ' + SITE,
    confirmed: '✅ تمام شد، {name}! حساب TOOR شما تأیید شد. به بازی برگردید.',
    expired: '⏳ این لینک منقضی شده است. بازی را باز کنید و دوباره امتحان کنید.',
    noAccount: 'هنوز هیچ حساب TOOR به این تلگرام وصل نیست. بازی را باز کنید، ثبت نام کنید و با تلگرام تأیید کنید.',
    digits: '🔐 {name}، کد شما <b>#{num}</b>.\nکد ورود: <b>{code}</b>\nآن را در بازی وارد کنید: پروفایل ← کد. یک بار و ۱۰ دقیقه کار می‌کند.',
    loginOkDigits: '✅ {name}، شما وارد شدید. به بازی برگردید.\nاگر خودکار وارد نشدید، این کد را در بازی وارد کنید: <b>{code}</b>',
    loginOk: '✅ {name}، شما وارد شدید. به بازی برگردید.',
    codeLink: '{name}، برای ورود به TOOR در این گوشی دکمه را بزنید. لینک یک بار و برای ۱۵ دقیقه کار می‌کند.',
    help: 'سؤال یا مشکل دارید؟ در همین چت به صاحب بازی بنویسید یا سر میز بپرسید.\n\n/rules – قوانین\n/install – صفحه اصلی\n/code – لینک ورود',
    install: '<b>افزودن TOOR به صفحه اصلی</b>\n\n<b>آیفون:</b> ' + SITE + ' را در Safari باز کنید ← دکمه اشتراک ← <i>Add to Home Screen</i> ← Add.\n\n<b>اندروید:</b> ' + SITE + ' را در Chrome باز کنید ← منوی ⋮ ← <i>Add to Home screen</i>.',
    rules: '<b>قوانین TOOR</b>\n۴ بازیکن، هر کس برای خودش، هر نفر ۱۳ ورق. نوبت به سمت راست می‌رود. کسی که بعد از ۱۳ دور کمترین امتیاز را دارد برنده است.\n\n<b>امتیاز:</b> هر ♥ ۱ · 10♦ ۳ · J♣ ۵ · Q♠ ۹ (۳۰ در هر دور).\n\n<b>بازی:</b> اگر می‌توانید از خال ورق اول بازی کنید، وگرنه هر ورقی. بزرگترین ورق خال اول دست را می‌برد.\n\n<b>پایان دور:</b> همه ۳۰ امتیاز = برد بزرگ: ۳۰− برای شما، ۳۰+ برای دیگران. سه دور پشت سر هم صفر = ۱۰−.'
  }
};

function lang(code) {
  code = String(code || '').toLowerCase();
  if (code.startsWith('ru') || code.startsWith('uk') || code.startsWith('be') || code.startsWith('kk') || code.startsWith('tg') || code.startsWith('az') || code.startsWith('uz') || code.startsWith('ky')) return 'ru';
  if (code.startsWith('fa') || code.startsWith('prs') || code.startsWith('ps')) return 'fa';
  return 'en';
}
function t(l, key, vars = {}) {
  const s = (L[l] && L[l][key]) || L.en[key] || key;
  return s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? '').replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c])));
}
module.exports = { lang, t };
