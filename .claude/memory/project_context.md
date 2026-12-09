---
name: project_context
description: Текущий контекст проекта CYBERIA — стек, архитектура, состояние
metadata:
  type: project
---

# CYBERIA Project Context

## Stack
- **Vite 5** + **TypeScript 5** + **Node 26"
- **Vitest** (unit), **Playwright** (E2E, visual, a11y)
- **ESLint 9** + **Prettier 3** + **Husky 9** + **lint-staged**
- Без фреймворков — кастомная реактивная DOM-библиотека (src/utils/dom.ts)

## Архитектура
src/
├── main.ts              # Entry point
├── app.ts               # Главный компонент (AppComponent)
├── utils/dom.ts         # Компонентная система + event binding
├── components/
│   ├── Button.ts        # Кнопки (primary/secondary/ghost/danger, sm/md/lg)
│   ├── Input.ts         # Инпуты с валидацией
│   ├── Card.ts          # Карточки
│   ├── Modal.ts         # Модалки с анимациями
│   └── Toast.ts         # Уведомления (success/error/info/warning)
├── services/
│   ├── api.ts           # Мок-API (localStorage + delay)
│   └── store.ts         # Реактивный store с подписками
└── styles/main.css      # CSS custom properties (dark theme default)

## Функциональность todo-приложения
- Счётчик (+/-) с персистентностью
- Имя пользователя -> приветствие
- Todos: создать (через модалку), отметить, удалить
- Переключение темы (dark/light)
- Toasts при действиях
- Всё сохраняется в localStorage

## Тесты
| Тип | Команда | Файлы |
|-----|---------|-------|
| Unit | npm test | tests/unit/app.test.ts |
| E2E | npm run test:e2e | tests/e2e/app.e2e.test.ts |
| Visual | npm run test:visual | tests/visual/visual.test.ts |
| A11y | npm run test:a11y | tests/integration/accessibility.test.ts |

## CI/CD
- GitHub Actions: .github/workflows/ci.yml
  - Lint + Typecheck
  - Unit tests (с coverage)
  - E2E tests (Playwright)
  - Visual regression tests
  - Accessibility tests
- Pre-commit hooks: husky + lint-staged
- .gitignore настроен

## Конфигурация
- .claude/launch.json — vite-dev (порт 8081), vite-preview
- playwright.config.ts — webServer запускает npm run dev
- vitest.config.ts — jsdom, алиас @ -> ./src, coverage thresholds 80%
- .claude/settings.json — разрешены все MCP инструменты (REA, Browser, Terminal, Sessions)

## Открытые вопросы / идеи
- Нет git-репозитория — нужно git init (после установки Git)
- Нет CI/CD — workflow готов, ждёт push в GitHub
- Нет деплоя — можно Vercel / Netlify / Docker
- Можно добавить: drag-and-drop todos, фильтры, due dates, категории
- Компоненты внедряют стили в конструкторе — можно вынести в CSS модули
