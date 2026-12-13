# TOOR

Online card game for 4 players (toorgame.ru, Telegram @toor_game_bot).

- `server.js` – game server: web page, accounts, tables, live updates, chat, Telegram bot
- `game.js` – all game rules (cards are dealt and checked only here)
- `texts.js` – Telegram bot texts (English, Russian, Dari)
- `public/` – the game page and icons
- `install.sh` – installs everything on an Ubuntu server
- `test/` – rule tests (`node test/rules.test.js`)

Secrets (the Telegram token) live only in `.env` on the server, never in this repository.
Player data lives in `data/` on the server.

Updating: change files here on GitHub. The server takes the new version within 2 minutes;
players get the new page before their next game.
