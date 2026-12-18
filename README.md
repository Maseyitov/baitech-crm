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
