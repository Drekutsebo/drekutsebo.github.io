# FPV Competition — Cloudflare D1 edition

Полноценный MVP для соревнований FPV: React + TypeScript, Cloudflare Worker и Cloudflare D1.
Отдельный приватный GitHub-репозиторий с `data.json` больше не нужен.

## Архитектура
- `frontend/` — React 19 + TypeScript + Vite.
- `worker/` — Cloudflare Worker API.
- `worker/migrations/0001_init.sql` — схема D1 и начальные вопросы.
- `shared/` — общие типы.

## Требования
- Node.js 20.19+ или 22.12+
- аккаунт Cloudflare
- GitHub-репозиторий для публикации frontend (можно GitHub Pages)
- Cloudflare D1 database

## 1. Создать D1
Из каталога `worker`:
```bash
npm install
npx wrangler login
npx wrangler d1 create fpv-competition
```
Скопируйте `database_id` из вывода команды в `worker/wrangler.toml` вместо `REPLACE_WITH_DATABASE_ID`.

Применить миграцию локально:
```bash
npx wrangler d1 migrations apply fpv-competition --local
```
Применить на Cloudflare:
```bash
npx wrangler d1 migrations apply fpv-competition --remote
```

## 2. Секреты Worker
Из `worker/`:
```bash
npx wrangler secret put VOLUNTEER_PASSWORD
npx wrangler secret put JWT_SECRET
```
`JWT_SECRET` — длинная случайная строка (минимум 32 символа). Не помещайте секреты в frontend, Git или `.env` фронтенда.

## 3. Запуск Worker
```bash
npm run dev
```
Локальный API будет доступен на `http://localhost:8787`.

Публикация:
```bash
npm run deploy
```
После публикации скопируйте URL Worker, например `https://fpv-competition-api.<account>.workers.dev`.

## 4. Frontend
В `frontend/.env` укажите:
```env
VITE_API_URL=http://localhost:8787
```
Для production — URL опубликованного Worker.
Затем:
```bash
cd frontend
npm install
npm run dev
```
Сборка:
```bash
npm run build
```

## 5. Первичная загрузка участников
Войдите как волонтёр с паролем из `VOLUNTEER_PASSWORD`. На странице «Участники» можно загрузить CSV.
Формат CSV:
```csv
fullName,group
Иванов Иван Иванович,ИС-21
Петров Пётр Сергеевич,ИС-22
```
CSV загружается через защищённый API. Повторный импорт обновляет группу для совпадающего ФИО, не создавая дубль.

## Функциональность
- Публичный общий рейтинг.
- Волонтёрская авторизация с подписанным токеном.
- Отметка посещаемости.
- Импорт участников из CSV.
- Тест: 10 вопросов, 5 минут, одна попытка. Таймер и проверка срока — на сервере.
- Ввод ворот симулятора и реальных полётов.
- Рейтинг: сумма теста + симулятор + реальные полёты.
- Сортировка: сумма, затем тест, затем реальные полёты, затем ФИО.

## Важные замечания перед соревнованиями
1. Смените пароль волонтёров на длинный и уникальный.
2. Проверьте Worker URL и CORS. По умолчанию разрешены `localhost` и GitHub Pages origins; при необходимости задайте `ALLOWED_ORIGIN`.
3. D1 хранит данные централизованно, но настройте регулярный экспорт/backup базы через Cloudflare.
4. Сейчас у волонтёров общий пароль. Для более строгого аудита позже можно добавить персональные учётные записи.
5. Импорт CSV не удаляет отсутствующих в файле участников.
6. Тестовые вопросы и ответы вносятся через миграцию SQL. Правильные ответы не выдаются браузеру.

## API кратко
- `GET /api/health`
- `GET /api/participants`
- `GET /api/questions`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/attendance`
- `POST /api/tests/start`
- `POST /api/tests/submit`
- `POST /api/scores/simulator`
- `POST /api/scores/flights`
- `GET /api/leaderboard`
- `POST /api/admin/participants/import`
