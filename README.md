# BaiTech CRM

React 19 + TypeScript + Vite, Tailwind 4, TanStack Query/Table, React Router, Zustand, React Hook Form + Zod.

## Запуск

```bash
cp .env.example .env
npm install
npm run dev
```

По умолчанию `/api` проксируется на `http://localhost:8000` (меняется в `API_PROXY_TARGET`).

Скрипты: `dev`, `build`, `lint`, `test`, `format`.

## Структура (Feature-Sliced Design)

```
src/
  app/        провайдеры, роутер, глобальные стили
  pages/      страницы (login, clients, not-found)
  widgets/    крупные блоки UI (app-layout, clients-table)
  features/   пользовательские сценарии (auth)
  entities/   бизнес-сущности (client, session)
  shared/     api, ui-кит, утилиты
```

Слой может импортировать только из слоёв ниже. Каждый слайс наружу отдаёт только `index.ts`.

## Ветки

- `main` — стабильная версия
- `dev` — интеграция
- `daniel` — рабочая ветка
