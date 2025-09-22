# Кіноагенти (Node)

Цей проєкт містить переписаний TypeScript варіант робочого процесу кіноагентів. Він координує кількох спеціалізованих агентів OpenAI для отримання розкладу місцевого кінотеатру, пошуку оглядів на TMDB та надсилання нотаток у Telegram.

## Необхідні умови
- Node.js 20 або новіша версія (код використовує вбудований Fetch API, доступний у Node 20+).
- npm 9+ (постачається з сучасними версіями Node).

## Встановлення
1. Встановіть залежності:
   ```bash
   npm install
   ```
2. Створіть файл `.env` у корені проєкту (див. наступний розділ із переліком змінних).

## Змінні середовища
Застосунок використовує `dotenv`, щоб завантажити секрети з `.env`.

```bash
OPENAI_API_KEY=sk-...
TMDB_BEARER_TOKEN=...
# за бажанням можна задати TMDB_API_TOKEN замість TMDB_BEARER_TOKEN
TELEGRAM_BOT_TOKEN=...
TELEGRAM_CHAT_ID=...
```

### Як отримати bearer-токен TMDB (`TMDB_BEARER_TOKEN`)
1. Увійдіть (або створіть акаунт) на [themoviedb.org](https://www.themoviedb.org/).
2. Перейдіть на сторінку [налаштувань API TMDB](https://www.themoviedb.org/settings/api).
3. Подайте заявку на ключ розробника, заповнивши контактні та проєктні дані.
4. Після схвалення знайдіть **API Read Access Token (v4 auth)** на цій же сторінці.
5. Скопіюйте цей довготривалий токен v4 і додайте його до `.env` як `TMDB_BEARER_TOKEN` (або `TMDB_API_TOKEN`).
   - Джерело: [посібник TMDB Getting Started](https://developer.themoviedb.org/reference/intro/getting-started).

### Як отримати токен бота Telegram (`TELEGRAM_BOT_TOKEN`)
1. Відкрийте Telegram і почніть чат із [@BotFather](https://t.me/botfather).
2. Надішліть `/start` (якщо потрібно), потім `/newbot` і дайте відповіді на запитання про назву та унікальне ім’я користувача бота.
3. BotFather надішле HTTP API токен — збережіть його в безпечному місці та додайте до `.env` як `TELEGRAM_BOT_TOKEN`.
   - Джерело: [вступ до Telegram Bot](https://core.telegram.org/bots#3-how-do-i-create-a-bot).

### Як знайти свій chat id у Telegram (`TELEGRAM_CHAT_ID`)
1. Відкрийте приватний чат із щойно створеним ботом і надішліть тестове повідомлення.
2. Викличте метод `getUpdates`, використовуючи токен бота (замініть `<token>` на реальний токен):
   ```bash
   curl "https://api.telegram.org/bot<token>/getUpdates"
   ```
3. У JSON-відповіді знайдіть об’єкт `chat` в останньому оновленні та скопіюйте числовий `id`. Використайте це значення як `TELEGRAM_CHAT_ID`.

## Запуск робочого процесу агентів
1. Переконайтеся, що `.env` заповнений потрібними значеннями.
2. Запустіть інтерактивний CLI:
   ```bash
   npm start
   ```
3. Дотримуйтеся підказок у терміналі. Щоб завершити сесію, введіть `exit`, `quit` або `q`.

## Корисні скрипти
- `npm run check` – перевірка типів TypeScript без генерації JS.
- `npm run build` – компіляція JavaScript у каталог `dist` за допомогою `tsc`.
