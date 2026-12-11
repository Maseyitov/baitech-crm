# BaiTech CRM

React 19 + TypeScript + Vite, Tailwind 4, TanStack Query/Table, React Router, Zustand, React Hook Form + Zod.

## Запуск

```bash
cp .env.example .env
npm install
npm run dev
```

По умолчанию `/api` проксируется на `https://crm.baitech.kg`. Для локального бэкенда укажите в `.env` `API_PROXY_TARGET=http://localhost:8000`.

Скрипты: `dev`, `build`, `lint`, `test`, `format`.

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
