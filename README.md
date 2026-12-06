# Нумерология богатства

- `site/` — готовый сайт (статичные файлы), это и заливается на сервер.
- `deploy.sh` — ставит сайт на VPS под nginx, не трогая другие сайты.
- `source/` — исходники. Пересборка: `cd source && npm i && npm run build` → папка `dist/`.
  Формулы расчётов лежат отдельно в `source/src/calc.js`.

Деплой: `sudo bash deploy.sh` (порт 8080) или `sudo DOMAIN=твой.домен bash deploy.sh`.
