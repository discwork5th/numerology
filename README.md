# Нумерология богатства

Калькулятор «Код Миллионера» и «Код Богатства» по ФИО и дате рождения.

- `site/` — готовый сайт (статичные файлы), его раздаёт контейнер.
- `source/` — исходники (React + Vite). Формулы расчётов — `source/src/calc.js`.
  Пересборка: `cd source && npm i && npm run build`, затем содержимое `dist/` → `site/`.
- `docker-compose.yml` + `Caddyfile` — контейнер с Caddy, который раздаёт `site/`.

## Деплой на сервере

Контейнер подключён к общей докер-сети `web`. Снаружи сайт доступен через Caddy
проекта диплома: правило лежит в `/root/diploma-plm/deploy/sites/numerology.caddy`
(живёт только на сервере).

Первый запуск:

    git clone https://github.com/discwork5th/numerology.git
    cd numerology && docker compose up -d

Обновление: `git pull` — и всё. Если менялся `docker-compose.yml`, ещё `docker compose up -d`.
