#!/usr/bin/env bash
# Деплой калькулятора нумерологии на VPS.
# Запуск (из папки с распакованным архивом):  sudo bash deploy.sh
# Порт по умолчанию 8080, свой можно задать:  sudo PORT=8090 bash deploy.sh
# С доменом (сайт на 80 порту + HTTPS):       sudo DOMAIN=numerology.example.ru bash deploy.sh
set -euo pipefail

PORT="${PORT:-8080}"
DOMAIN="${DOMAIN:-}"
WEBROOT=/var/www/numerology
CONF=/etc/nginx/sites-available/numerology
HERE="$(cd "$(dirname "$0")" && pwd)"

[ "$(id -u)" -eq 0 ] || { echo "Запусти через sudo"; exit 1; }
[ -f "$HERE/site/index.html" ] || { echo "Не найдена папка site/ рядом со скриптом"; exit 1; }

if ! command -v nginx >/dev/null; then
  echo "nginx не установлен. Пришли Claude вывод команды:"
  echo "  sudo ss -tlnp | grep -E ':80|:443'"
  echo "— посмотрим, чем занят веб, и выберем, как подключить сайт, чтобы не задеть радар и диплом."
  exit 1
fi

if [ -z "$DOMAIN" ] && ss -tln | awk '{print $4}' | grep -qE "[:.]$PORT\$" && [ ! -f "$CONF" ]; then
  echo "Порт $PORT уже занят кем-то другим. Запусти с другим: sudo PORT=8090 bash deploy.sh"
  exit 1
fi

echo "→ Копирую файлы в $WEBROOT"
mkdir -p "$WEBROOT"
rm -rf "${WEBROOT:?}"/*
cp -r "$HERE/site/." "$WEBROOT/"
chown -R www-data:www-data "$WEBROOT" 2>/dev/null || true

if [ -n "$DOMAIN" ]; then LISTEN="listen 80;"; NAME="server_name $DOMAIN;"
else LISTEN="listen $PORT;"; NAME="server_name _;"; fi

echo "→ Пишу конфиг nginx ($CONF)"
cat > "$CONF" <<EOF
server {
    $LISTEN
    $NAME
    root $WEBROOT;
    index index.html;

    location / { try_files \$uri \$uri/ /index.html; }

    # Файлы со «слепком» в имени не меняются — кэшируем надолго
    location /assets/ { expires 1y; add_header Cache-Control "public, immutable"; }
    location = /index.html { add_header Cache-Control "no-cache"; }

    gzip on;
    gzip_types text/css application/javascript image/svg+xml;
}
EOF
ln -sf "$CONF" /etc/nginx/sites-enabled/numerology

echo "→ Проверяю конфиг и перезагружаю nginx (остальные сайты не трогаются)"
nginx -t
systemctl reload nginx

if [ -z "$DOMAIN" ] && command -v ufw >/dev/null && ufw status | grep -q "Status: active"; then
  echo "→ Открываю порт $PORT в ufw"
  ufw allow "$PORT"/tcp >/dev/null
fi

IP="$(curl -s4 --max-time 5 https://ifconfig.me || hostname -I | awk '{print $1}')"
if [ -n "$DOMAIN" ]; then
  echo
  echo "Готово: http://$DOMAIN"
  echo "Для HTTPS:  sudo apt install -y certbot python3-certbot-nginx && sudo certbot --nginx -d $DOMAIN"
else
  echo
  echo "Готово: http://$IP:$PORT"
fi
