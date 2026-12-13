#!/usr/bin/env bash
# TOOR install script for Ubuntu. Run as root:
#   curl -fsSL https://raw.githubusercontent.com/<you>/toor/main/install.sh | bash -s https://github.com/<you>/toor
set -euo pipefail

REPO="${1:-}"
DOMAIN="${DOMAIN:-toorgame.ru}"
BOT="${BOT:-toor_game_bot}"
DIR=/opt/toor

if [ -z "$REPO" ]; then echo "Give the GitHub address: bash -s https://github.com/<you>/toor"; exit 1; fi
if [ "$(id -u)" != "0" ]; then echo "Run as root"; exit 1; fi

echo "== 1/6 Installing programs (Node.js, Git, Caddy) =="
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y nodejs git caddy ufw curl
node -v

echo "== 2/6 Downloading the game =="
id toor >/dev/null 2>&1 || useradd --system --home "$DIR" --shell /usr/sbin/nologin toor
if [ -d "$DIR/.git" ]; then git -C "$DIR" pull --ff-only; else git clone "$REPO" "$DIR"; fi
mkdir -p "$DIR/data"

echo "== 3/6 Telegram bot token =="
if [ ! -f "$DIR/.env" ]; then
  echo "Paste the token of @$BOT (from @BotFather) and press Enter."
  echo "(Nothing shows while you paste. That is normal.)"
  read -rs TOKEN < /dev/tty
  echo
  cat > "$DIR/.env" <<ENV
TELEGRAM_TOKEN=$TOKEN
TELEGRAM_BOT=$BOT
SITE_URL=https://$DOMAIN
PORT=3000
ENV
  chmod 600 "$DIR/.env"
fi
chown -R toor:toor "$DIR"

echo "== 4/6 Starting the game server =="
cat > /etc/systemd/system/toor.service <<UNIT
[Unit]
Description=TOOR game server
After=network-online.target
[Service]
User=toor
WorkingDirectory=$DIR
ExecStart=/usr/bin/node $DIR/server.js
Restart=always
RestartSec=2
[Install]
WantedBy=multi-user.target
UNIT

# Automatic updates: every 2 minutes, take the newest version from GitHub.
cat > /usr/local/bin/toor-update <<'UPD'
#!/usr/bin/env bash
cd /opt/toor || exit 0
git config --global --add safe.directory /opt/toor >/dev/null 2>&1 || true
git fetch -q origin main || exit 0
if [ "$(git rev-parse HEAD)" != "$(git rev-parse origin/main)" ]; then
  git reset -q --hard origin/main
  chown -R toor:toor /opt/toor
  systemctl restart toor
  echo "$(date) updated to $(git rev-parse --short HEAD)" >> /var/log/toor-update.log
fi
UPD
chmod +x /usr/local/bin/toor-update
cat > /etc/systemd/system/toor-update.service <<UNIT
[Unit]
Description=TOOR auto update
[Service]
Type=oneshot
ExecStart=/usr/local/bin/toor-update
UNIT
cat > /etc/systemd/system/toor-update.timer <<UNIT
[Unit]
Description=TOOR auto update every 2 minutes
[Timer]
OnBootSec=1min
OnUnitActiveSec=2min
[Install]
WantedBy=timers.target
UNIT

systemctl daemon-reload
systemctl enable --now toor toor-update.timer

echo "== 5/6 Secure web address (https) =="
cat > /etc/caddy/Caddyfile <<CADDY
$DOMAIN, www.$DOMAIN {
  encode gzip
  reverse_proxy 127.0.0.1:3000
}
CADDY
systemctl restart caddy

echo "== 6/6 Firewall =="
ufw allow 22/tcp >/dev/null
ufw allow 80/tcp >/dev/null
ufw allow 443/tcp >/dev/null
ufw --force enable >/dev/null

sleep 3
if systemctl is-active --quiet toor; then
  echo
  echo "DONE. TOOR is running: https://$DOMAIN"
  echo "Updates from GitHub install by themselves every 2 minutes."
else
  echo "The game server did not start. Show this to Claude:"
  journalctl -u toor -n 30 --no-pager
fi
