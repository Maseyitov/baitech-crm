# BaiTech CRM

React 19 + TypeScript + Vite, Tailwind 4, TanStack Query/Table, React Router, Zustand, React Hook Form + Zod.

## Запуск

```bash
cp .env.example .env
npm install
npm run dev
```

Сайт открывается на **http://localhost:3000** (порт закреплён: если он занят, Vite не стартует,
а не уходит на другой порт — иначе бэкенд ответил бы ошибкой CORS).

По умолчанию `/api` проксируется на `https://crm.baitech.kg`. Для локального бэкенда укажите в `.env` `API_PROXY_TARGET=http://localhost:8000`.
С прокси браузер ходит только на `localhost:3000`, поэтому CORS не нужен. Если же указать в `.env`
прямой адрес (`VITE_API_URL=http://localhost:8000/api`), бэкенд должен разрешать origin `http://localhost:3000`.

Скрипты: `dev`, `build`, `lint`, `test`, `format`, `check` (типы + линтер + тесты одной командой).

## Проверка перед отправкой

```bash
npm ci
npm run check   # TypeScript, ESLint, тесты — всё должно пройти без ошибок
npm run build   # готовая сборка в папке dist/
```

## Безопасность во фронтенде

- Токен (`Authorization: Bearer`) уходит только на адрес API, на чужие адреса — никогда.
- Файлы открываются во вкладке только для безопасных типов (PDF, картинки, текст); HTML, SVG
  и прочее скачивается, чтобы скрипт внутри файла не выполнился от имени сайта.
- Выход или истёкшая сессия очищают все загруженные данные; вход и выход синхронизируются
  между вкладками. После входа пользователь возвращается на страницу, которую открывал
  (только внутренние адреса сайта).
- Права проверяет бэкенд; фронтенд прячет кнопки и показывает «Нет доступа», если прав нет.
- Ошибки сервера и обрыв связи всегда видны пользователю — пустой список не выдаётся за «ничего нет».
- `npm audit` — 0 уязвимостей. Пользовательский текст нигде не вставляется как HTML.

## Vercel

`vercel.json` уже настроен: запросы `/api/...` Vercel пересылает на `https://crm.baitech.kg/api/...`
(CORS не нужен, переменную `VITE_API_URL` задавать не надо), любые адреса страниц отдают
`index.html` (обновление страницы не даёт 404), плюс те же защитные заголовки, что и для nginx.

## Сборка для бэкенда

`npm run build` кладёт готовый сайт в `dist/`: `index.html` и папку `assets/` (JS, CSS, шрифты, картинки).
Адрес API и путь сайта берутся из `.env.production`:

| Переменная     | По умолчанию | Что значит                                                                                                                                                                                 |
| -------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `VITE_API_URL` | `/api`       | Адрес API. `/api` — тот же домен, что и сайт: запросы идут на `/api/v1/...`. Если фронт на другом домене — полный адрес, например `https://crm.baitech.kg/api` (тогда на бэке нужен CORS). |
| `VITE_BASE`    | `/`          | Путь сайта на сервере. Если сайт открывается не с корня, например `/app/`, укажите `VITE_BASE=/app/`.                                                                                      |

Никаких `localhost` в сборке нет: при сборке используется только `.env.production`
(локальный `.env` для разработки в репозиторий не попадает).

Что нужно настроить на сервере:

1. Отдать файлы из `dist/` как статику; файлы в `dist/assets/` можно кэшировать надолго (в именах есть хэш).
2. Все адреса, кроме `/api/...` и статики, отдавать `index.html` — маршруты сайта (`/projects/5`, `/finance`) обрабатывает сам фронт.
   Пример для nginx:
   ```nginx
   location /api/ { proxy_pass http://127.0.0.1:8000; }
   location /assets/ { root /srv/baitech-front; expires 1y; }
   location / { root /srv/baitech-front; try_files $uri /index.html; }
   ```
   Защитные заголовки (проверены на всех страницах — сайт с ними работает без ошибок):
   ```nginx
   add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'sha256-wOzABW3alq8iSFZ3z0gZDy9pupsXqnVq06JaDRiV72U='; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; frame-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'" always;
   add_header X-Content-Type-Options "nosniff" always;
   add_header Referrer-Policy "same-origin" always;
   add_header X-Frame-Options "DENY" always;
   ```
   `sha256-…` — отпечаток небольшого скрипта темы в `index.html`. Если этот скрипт поменяют,
   отпечаток нужно пересчитать (браузер сам напишет новый в консоли). `connect-src 'self'`
   подходит, когда API на том же адресе (`/api`); если API на другом домене — добавьте его туда.
3. Вход — по JWT: `POST /api/v1/auth/login/`, токен в заголовке `Authorization: Bearer …`.
   Выбранный язык уходит в заголовке `Accept-Language` (`ru` или `ky`).

## Структура (Feature-Sliced Design)

```
src/
  app/        провайдеры, роутер, глобальные стили
  pages/      страницы (login, dashboard, profile, section, not-found)
  widgets/    крупные блоки UI (app-layout: меню и верхняя панель)
  features/   пользовательские сценарии (auth, profile-edit, password-change)
  entities/   бизнес-сущности (session, meta)
  shared/     api, ui-кит, конфиг разделов, логотипы
```

Слой может импортировать только из слоёв ниже. Каждый слайс наружу отдаёт только `index.ts`.

## Оформление

Фирменные цвета, шрифты (Golos Text, Montserrat) и отступы заданы в `src/app/styles/index.css` (блок `@theme`).
Пункты меню повторяют разделы API и лежат в `src/shared/config/sections.ts`.

## Ветки

- `main` — стабильная версия
- `dev` — интеграция
- `daniel` — рабочая ветка
