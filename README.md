# 04-react-query

Застосунок пошуку фільмів за ключовим словом на основі [TMDB API](https://developer.themoviedb.org/docs).
Домашнє завдання №4 з курсу «React та клієнтська SPA-архітектура»: рефакторинг отримання даних на TanStack Query і пагінація результатів.

## Можливості

- пошук фільмів за назвою (форма на Form Actions, сповіщення про порожній запит);
- серверний стан через TanStack Query (кешування сторінок, попередня сторінка лишається на екрані під час завантаження наступної);
- пагінація результатів через React Paginate (показується, якщо сторінок більше однієї);
- галерея карток із постерами;
- індикатор завантаження і повідомлення про помилку HTTP;
- модальне вікно з деталями фільму (закриття хрестиком, клавішею Escape і кліком по фону, блокування прокручування сторінки).

## Технології

React 19, TypeScript, Vite, TanStack Query, React Paginate, axios, React Hot Toast, CSS-модулі, modern-normalize, Prettier, Vitest і Testing Library.

## Запуск

1. Отримайте токен доступу TMDB (API Read Access Token) у налаштуваннях акаунта на themoviedb.org.
2. Створіть файл `.env` за зразком `.env.example`:

   ```
   VITE_TMDB_TOKEN=ваш_токен
   ```

3. Встановіть залежності й запустіть:

   ```bash
   npm install
   npm run dev
   ```

## Скрипти

| Команда          | Дія                      |
| ---------------- | ------------------------ |
| `npm run dev`    | сервер розробки          |
| `npm run build`  | перевірка типів і збірка |
| `npm test`       | тести                    |
| `npm run format` | форматування Prettier    |
| `npm run lint`   | лінтер                   |

## Деплой

На Vercel змінну `VITE_TMDB_TOKEN` потрібно додати в Settings → Environment Variables.
