# Підключення заявок: адмін-панель + Telegram-бот

Сайт стоїть на GitHub Pages (там немає сервера), тому заявки приймає безкоштовний сервер Cloudflare Worker.
Він зберігає заявки для адмін-панелі і одразу шле їх у ваш Telegram. Токен бота лежить тільки на сервері, у коді сайту його немає.

## 1. Створіть Telegram-бота
1. У Telegram відкрийте @BotFather → /newbot → задайте назву → отримайте **токен** (BOT_TOKEN).
2. Напишіть вашому новому боту будь-яке повідомлення (наприклад «привіт»).
3. Дізнайтесь свій **chat id**: відкрийте в браузері `https://api.telegram.org/bot<ВАШ_ТОКЕН>/getUpdates` і знайдіть `"chat":{"id": ЧИСЛО` (це CHAT_ID).

## 2. Створіть Worker
1. Зареєструйтесь на cloudflare.com → Workers & Pages → Create → Worker → Deploy.
2. Натисніть Edit code, вставте весь вміст файлу `worker/worker.js`, Deploy.
3. Storage & Databases → KV → Create namespace (назва, наприклад, `veltrix-leads`).
4. У Worker: Settings → Bindings → Add → KV namespace → змінна **LEADS** → ваш namespace.
5. Settings → Variables and Secrets → додайте секрети:
   - `BOT_TOKEN`: токен бота
   - `CHAT_ID`: ваш chat id
   - `ADMIN_TOKEN`: придумайте надійний пароль, це і буде пароль входу в адмін-панель
6. (Необов'язково) змінна `ALLOWED_ORIGIN` = адреса вашого сайту, наприклад `https://ваш-нік.github.io`.
7. Скопіюйте адресу Worker, схожу на `https://назва.ваш.workers.dev`.

## 3. Підключіть до сайту
У файлі `assets/app.js` вставте адресу в `LEADS_API:'...'` і завантажте файл на GitHub.

Готово: заявки з вікна «Замовити консультацію», зі сторінки «Консультація» і з калькулятора (з типом, сторінками, функціями, термінами, сумою й бюджетом) приходять у Telegram і в адмін-панель. Пароль входу в адмінку = ADMIN_TOKEN.
