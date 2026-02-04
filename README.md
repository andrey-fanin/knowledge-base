# Knowledge Base

Интерактивное приложение для управления базой знаний с визуальным представлением тем и связей между ними.

## Технологии

- React 19
- TypeScript
- Vite
- CSS

## Функциональность

- Создание и управление темами
- Добавление знаний к темам
- Визуальное представление связей между темами
- Редактирование содержимого знаний
- Автоматическое сохранение состояния в localStorage

## Установка и запуск

```bash
# Установка зависимостей
npm install

# Запуск в режиме разработки
npm run dev

# Сборка для продакшена
npm run build

# Просмотр собранного проекта
npm run preview

# Деплой на GitHub Pages
npm run deploy
```

## Деплой на GitHub Pages

Проект настроен для деплоя на GitHub Pages через ветку `gh-pages`.

### Первоначальная настройка:

1. Создайте репозиторий на GitHub
2. Добавьте remote:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/knowledge-base.git
   ```
3. Запушьте обе ветки:
   ```bash
   git push -u origin master
   git push -u origin gh-pages
   ```
4. В настройках репозитория GitHub (Settings → Pages) выберите источник: `Deploy from a branch` → `gh-pages` → `/ (root)`

### Обновление деплоя:

После внесения изменений в код, выполните:
```bash
npm run deploy
git push origin gh-pages
```

Это автоматически соберет проект и обновит ветку `gh-pages`.

## Структура проекта

```
src/
  ├── components/     # React компоненты
  │   ├── Canvas/     # Холст для визуализации
  │   ├── EditorPanel/# Панель редактирования
  │   └── Toolbar/    # Панель инструментов
  ├── domain/         # Бизнес-логика
  │   ├── types.ts    # Типы данных
  │   ├── reducers.ts # Редьюсеры для управления состоянием
  │   └── storage.ts  # Работа с localStorage
  └── App.tsx         # Главный компонент
```
