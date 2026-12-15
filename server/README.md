# Express-сервер (MVC): Повна послідовна реалізація ДЗ 61.1 — ДЗ 68.1

Цей репозиторій об'єднує **8 послідовних домашніх завдань** на базі **Node.js**, **Express.js**, **PUG / EJS**, **Cookies & JWT**, **Passport.js & Express Session**, **MongoDB Atlas / Mongoose** та **Docker / Docker Compose**. Кожне наступне завдання розширює попереднє, зберігаючи архітектуру **MVC** та працездатність усіх маршрутів.

---

## 📥 Завантаження, встановлення та запуск (для ДЗ 68.1 і локально)

### 1. Завантаження проєкту з GitHub
```bash
git clone <URL-вашого-репозиторію>
cd express-jwt
```

### 2. Налаштування змінних середовища (`.env`)
Створіть файл `.env` у корені проєкту (для локального запуску з MongoDB Atlas; у Docker Compose база підіймається автоматично через `MONGODB_URI`):

```env
PORT=3000
NODE_ENV=development
JWT_SECRET=super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=1h
SESSION_SECRET=super-secret-session-key-change-in-production
DB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<dbname>?retryWrites=true&w=majority
```

### 3. Запуск через Docker Compose (ДЗ 68.1 — рекомендований спосіб)
Вимоги: встановлені **Docker** та **Docker Compose**.

```bash
docker compose up --build
# або для старішої версії CLI:
docker-compose up --build
```

Що відбувається при запуску:
1. Підіймається контейнер **`mongo`** (офіційний образ `mongo`, порт `27017`, том `mongo_data:/data/db`).
2. Збирається і запускається контейнер **`app`** із `Dockerfile` (`node:lts`, `WORKDIR /app`, `EXPOSE 3000`), який чекає старту `mongo` (`depends_on`) і підключається до нього через `MONGODB_URI=mongodb://mongo:27017/express_jwt`.
3. Завдяки `volumes` (`.:/app` та `/app/node_modules`) і команді `npm run dev` (`nodemon server.mjs`) будь-яке збереження коду на хості автоматично перезапускає сервер і перепідключає базу без перебудови контейнера.

Перевірка запущених контейнерів:
```bash
docker compose ps
```
Після старту відкрийте у браузері:
- `http://localhost:3000/` — кореневий маршрут;
- `http://localhost:3000/users` — список користувачів (PUG + MongoDB);
- `http://localhost:3000/articles` — список статей (EJS + MongoDB);
- `http://localhost:3000/auth/login` — вхід / реєстрація (JWT);
- `http://localhost:3000/passport/login` — вхід / реєстрація (Passport.js);
- `http://localhost:3000/db` — стан бази даних і колекцій.

### 4. Локальний запуск без Docker
Вимоги: **Node.js v18+**, **npm** або **Yarn**.
```bash
npm install      # або yarn
npm run dev      # режим розробки з nodemon
# або
npm start        # звичайний запуск (node server.mjs)
```

---

## 📚 Послідовний опис реалізації кожного завдання

### Завдання 1 — ДЗ 61.1: Мідлвари, сесії, валідація, обробка помилок (MVC)
**Мета:** розширити Express-сервер проміжними обробниками для логування, сесій, аутентифікації, валідації даних, прав доступу та глобальної обробки помилок на порту `3000`.

- **Де реалізовано:**
  - `server.mjs` та `src/app.mjs` — точка входу, порт `3000`, MVC-структура;
  - `src/middlewares/loggerMid.mjs` — логування (`timestamp`, `method`, `originalUrl`) і лічильник `req.session.views`;
  - `src/middlewares/validation.mjs` — валідація тіл запитів (`validateUser`, `validateArticle`) та ID;
  - `src/middlewares/articleAccessMid.mjs` — перевірка ролі доступу (`admin`, `editor`, `author`) з `403 Forbidden`;
  - `src/middlewares/errorMid.mjs` — глобальні `notFoundHandler` (`404`) та `errorHandler` (`500`).
- **Як працює та куди переходити:**
  - `GET /` — записує лог у консоль, збільшує лічильник сесії та повертає текстову відповідь (`Get root route (session views: ...)`).
  - Усі неіснуючі URL повертають `404 Route not found`, а помилки передаються через `next(err)` у `errorHandler`.

---

### Завдання 2 — ДЗ 62.1: Шаблонізатори PUG та EJS + CSS-стилі
**Мета:** підключити два шаблонізатори (**PUG** для користувачів, **EJS** для статей) та оформити інтерфейс через статичний CSS.

- **Де реалізовано:**
  - `src/app.mjs` — `app.engine('pug', pug.__express)`, `app.engine('ejs', ejs.__express)`, `app.set('views', ...)`;
  - `src/views/users/indexUser.pug`, `src/views/users/indexUserId.pug` — PUG-шаблони списку та картки користувача;
  - `src/views/articles/indexArticle.ejs`, `src/views/articles/indexArticleId.ejs` — EJS-шаблони списку та повної статті;
  - `src/public/style.css` — стилі для навігації (`.navbar`), контейнера (`.container`), карток (`.card`) та кнопок (`.btn`).
- **Як працює та куди переходити:**
  - Перейдіть на `GET http://localhost:3000/users` — відкриється PUG-сторінка зі списком користувачів; кнопка «Подробнее» веде на `GET /users/:userId`.
  - У шапці сайту посилання «Статьи» веде на `GET http://localhost:3000/articles` (EJS); кнопка «Читать далее» веде на `GET /articles/:articleId`.

---

### Завдання 3 — ДЗ 63.1: Статика (`favicon.ico`), Cookies (тема) та JWT (`httpOnly`)
**Мета:** роздавати `favicon.ico` в усіх шаблонах PUG/EJS, зберігати тему оформлення через `cookie-parser` та реалізувати JWT-авторизацію з токеном у `httpOnly` cookie.

- **Де реалізовано:**
  - **Favicon і статика:** `src/public/favicon.ico`, `express.static(path.join(__dirname, 'public'))` у `src/app.mjs`, тег `<link rel="icon" href="/favicon.ico">` додано в **усі** PUG і EJS шаблони (`src/views/users/*`, `src/views/articles/*`, `src/views/auth/*`, `src/views/passport/*`).
  - **Cookies (тема):** `cookieParser()` + `src/middlewares/themeMid.mjs` читають cookie `theme` (`light` / `dark`) і передають `res.locals.theme` у всі шаблони (`data-theme`); `src/controllers/themeController.mjs` і `src/routes/themeRouter.mjs` зберігають тему в cookie.
  - **JWT:** `src/routes/authRouter.mjs`, `src/controllers/authController.mjs`, `src/middlewares/jwtAuthMid.mjs` (`verifyJwtCookie`), `src/views/auth/{login,register}.pug`.
- **Як працює та куди переходити:**
  - У шапці будь-якої сторінки натисніть **Light** або **Dark** (`GET /theme/light` або `GET /theme/dark`) — тема зберігається в cookie `theme` і діє на всьому сайті.
  - Перейдіть на `GET /auth/register` або `GET /auth/login` (посилання «Вход» / «Регистрация» у навігації): після відправки форми генерується JWT (`jsonwebtoken`) і зберігається в cookie `token` з `httpOnly: true`.
  - Захищений маршрут `GET /auth/me` (а також `POST`/`PUT`/`DELETE` на `/users` і `/articles`) перевіряється мідлваром `verifyJwtCookie`.

---

### Завдання 4 — ДЗ 64.1: Passport.js (`LocalStrategy`), `express-session` та `/protected`
**Мета:** реалізувати альтернативну сесійну авторизацію через **Passport.js** (`email` + пароль) зі збереженням сесії в `express-session` (`httpOnly`, `secure`) та захистити маршрут `/protected`.

- **Де реалізовано:**
  - `src/config/passport/passportConfig.mjs` — `LocalStrategy` (`usernameField: 'email'`, `passwordField: 'password'`), перевірка паролів через `bcryptjs`, `serializeUser` / `deserializeUser`;
  - `src/app.mjs` — `express-session` (`httpOnly: true`, `secure: isProduction`, `sameSite: 'lax'`), `passport.initialize()`, `passport.session()`;
  - `src/routes/passport/passportRouter.mjs`, `src/controllers/passport/passportController.mjs`, `src/views/passport/{login,register,protected}.pug`;
  - `src/routes/passport/protectedRouter.mjs` + `src/middlewares/Passport/protectedMid.mjs` (`ensurePassportAuthenticated` перевіряє `req.isAuthenticated()`).
- **Як працює та куди переходити:**
  - Перейдіть на `GET /passport/register` або `GET /passport/login`.
  - Після успішної реєстрації/входу запускається сесія (`connect.sid`) і відбувається перехід на `GET /protected`.
  - Якщо відкрити `GET /protected` без активної сесії — браузер перенаправляється на `/passport/login`, а API-клієнт отримує `401 Unauthorized`. Вихід через `POST /passport/logout` знищує сесію.

---

### Завдання 5 — ДЗ 65.1: Інтеграція MongoDB Atlas (Mongoose) та читання даних
**Мета:** підключити Express-сервер до MongoDB через Mongoose і реалізувати читання даних із бази для відображення на сторінці.

- **Де реалізовано:**
  - `src/config/db/dbconfig.mjs` — читає рядок підключення з `process.env.MONGODB_URI || process.env.DB_URI`;
  - `src/config/db/dbconnection.mjs` — `connectDB()` через `mongoose.connect(uri)`;
  - `server.mjs` — спочатку викликає `await connectDB()`, потім запускає `app.listen(PORT)`;
  - `src/models/userModel.mjs` — Mongoose-схема `User` (`name`, `age`, `email`, `password`, `role`) і методи `userModel`;
  - `src/controllers/usersController.mjs`, `src/controllers/authController.mjs`, `src/config/passport/passportConfig.mjs` — працюють із користувачами в MongoDB;
  - `src/routes/dbRouter.mjs` + `src/controllers/dbController.mjs` — маршрути перегляду вмісту БД.
- **Як працює та куди переходити:**
  - `GET /users` та `GET /users/:userId` читають користувачів із MongoDB і відображають їх на PUG-сторінках (при створенні/реєстрації новий користувач одразу з'являється на `/users` і зберігається в БД).
  - `GET /db`, `GET /db/users`, `GET /db/articles` повертають JSON зі статусом підключення, списком колекцій та даними з MongoDB.

---

### Завдання 6 — ДЗ 66.1: Розширений CRUD у MongoDB (`articles`)
**Мета:** реалізувати операції `insertOne`, `insertMany`, `updateOne`, `updateMany`, `replaceOne`, `deleteOne`, `deleteMany`, а також `find` із проєкцією (`projection`).

- **Де реалізовано:**
  - `src/models/articleModel.mjs` — Mongoose-схема `Article` та методи роботи з колекцією (`Article.collection.*`): `findWithProjection`, `insertOne`, `insertMany`, `updateOne`, `updateMany`, `replaceOne`, `deleteOne`, `deleteMany`;
  - `src/controllers/articleController.mjs`, `src/routes/articlesRouter.mjs`, `src/middlewares/validation.mjs`.
- **Маршрути та приклади запитів (з JWT + роллю `admin`/`editor`/`author` для запису):**
  - `GET /articles/projection?category=news&fields=title,category&excludeId=true` → `find` + `projection` (`200 OK`).
  - `POST /articles` → `insertOne` (`201 Created`, повертає `insertedId` та `article`).
  - `POST /articles/many` → `insertMany` (тіло `{ "articles": [...] }`, повертає `insertedCount`, `insertedIds`).
  - `PATCH /articles/:articleId` / `PUT /articles/:articleId` → `updateOne` (`matchedCount`, `modifiedCount`, `article`).
  - `PATCH /articles/many` → `updateMany` (тіло `{ "filter": {...}, "update": {...} }`).
  - `PUT /articles/:articleId/replace` → `replaceOne` (повна заміна документа).
  - `DELETE /articles/:articleId` → `deleteOne` (`deletedCount: 1`).
  - `DELETE /articles/many` → `deleteMany` (тіло `{ "filter": {...} }`).

---

### Завдання 7 — ДЗ 67.1: Курсори та агрегаційні запити (`stream` і `stats`)
**Мета:** оптимізувати перебір великих колекцій за допомогою MongoDB-курсорів (без завантаження всього списку в масив) та зібрати статистику через `aggregate`.

- **Де реалізовано:**
  - `src/utils/streamCursor.mjs` — `streamCursorAsNdjson(res, cursor, transform)`: перебирає документи через `for await (const doc of cursor)`, одразу пише кожен документ у відповідь у форматі **NDJSON** (`application/x-ndjson`) і закриває курсор у `finally { await cursor.close(); }`;
  - `src/models/articleModel.mjs`, `src/models/userModel.mjs` — методи `getCursor(...)` (`collection.find(...).batchSize(...)`) та `getStats()` (`collection.aggregate([...])`);
  - `src/routes/articlesRouter.mjs` (`GET /articles/stream`, `GET /articles/stats` — зареєстровані до `/:articleId`);
  - `src/routes/dbRouter.mjs` (`GET /db/users/stream`, `GET /db/stats`).
- **Як тестувати:**
  ```bash
  # Потокове читання через курсор (NDJSON, без .toArray())
  curl -i "http://localhost:3000/articles/stream?batchSize=25"
  curl -i "http://localhost:3000/db/users/stream?role=user"

  # Агрегаційна статистика ($facet, $group, $avg, $min, $max, $sum, $addToSet, $sort)
  curl -s http://localhost:3000/articles/stats
  curl -s http://localhost:3000/db/stats
  ```

---

### Завдання 8 — ДЗ 68.1: Docker та Docker Compose
**Мета:** контейнеризувати Express-додаток (`Dockerfile` на `node:lts`) та запустити його разом із контейнером MongoDB (`mongo`) через `docker-compose.yml` із підтримкою гарячого оновлення коду через `volumes`.

- **Де реалізовано:**
  - `Dockerfile`: образ `node:lts`, `WORKDIR /app`, копіювання `package*.json`, `npm install`, копіювання проєкту, `EXPOSE 3000`, `CMD ["node", "server.mjs"]`.
  - `.dockerignore`: виключає `node_modules`, `.git`, `.env`, логи та кеш.
  - `docker-compose.yml`:
    - сервіс `app`: `build: .`, порт `3000:3000`, `MONGODB_URI=mongodb://mongo:27017/express_jwt`, `volumes` (`.:/app` і `/app/node_modules`), `command: npm run dev`, `depends_on: [mongo]`;
    - сервіс `mongo`: образ `mongo`, порт `27017:27017`, том `mongo_data:/data/db`.
- **Підтвердження роботи:**
  - `docker compose up --build` запускає обидва контейнери (`app-1` і `mongo-1`);
  - у логах `app-1` запускається `nodemon server.mjs`, підключається до бази та слухає порт `3000`;
  - при збереженні змін у коді `nodemon` автоматично перезавантажує сервер і повторно підключається до MongoDB без рестарту контейнера, а створені через API/форми користувачі зберігаються в базі та відображаються на `http://localhost:3000/users`.

---

## 🔄 Рефакторинг на Mongoose, безпека (RBAC) та тестування

### 1. Схеми Mongoose (типи даних, валідація та індексація)
Усі звернення до бази даних виконуються через моделі **Mongoose** (`User`, `Article`) без прямих викликів `collection.*`:

- **`User`** (`src/models/userModel.mjs`):
  - `name`: `String`, `required`, `trim`, `minlength: 1`, `maxlength: 100`
  - `age`: `Number`, `default: 18`, `min: 1`, `max: 150`
  - `email`: `String`, `required`, `unique: true`, `lowercase`, `trim`, перевірка формату
  - `password`: `String` (обов'язковий `bcrypt`-хеш)
  - `role`: `String`, `enum: ['user', 'admin', 'editor', 'author']`, `default: 'user'`
  - **Індекси**: `email` (унікальний), `{ role: 1 }`
- **`Article`** (`src/models/articleModel.mjs`):
  - `title`: `String`, `required`, `trim`, `minlength: 1`, `maxlength: 200`
  - `content`: `String`, `required`, `trim`, `minlength: 1`
  - `authorId`: `Mixed`, `required`
  - `category`: `String`, `default: 'general'`, `trim`, `minlength: 1`, `maxlength: 60`
  - `published`: `Boolean`, `default: true` (строга boolean-валідація)
  - **Індекси**: `{ category: 1, published: 1 }`, `{ authorId: 1 }`, `{ createdAt: -1 }`

### 2. Безпека та розмежування прав (RBAC)
- `checkArticleAccess` (`src/middlewares/articleAccessMid.mjs`) визначає роль **лише** з довіреного контексту (`req.user?.role ?? req.session?.role`) без довіри до заголовка `x-user-role`.
- `usersRouter.mjs` + `userAccessMid.mjs`:
  - `POST /users` доступний лише для `admin`;
  - `PUT /users/:userId` і `DELETE /users/:userId` доступні лише для `admin` або власника облікового запису (`req.user.id === userId`), а зміна `role` — лише для `admin`.
- Усі способи створення користувачів (`/auth/register`, `/passport/register`, `POST /users`) хешують пароль через `bcryptjs`, а перевірка пароля виконується виключно через `bcrypt.compare`.
- У `NODE_ENV=production` обов'язково вимагаються `JWT_SECRET` та `SESSION_SECRET`, а для JWT-cookie вмикається `secure: true`.
- У `src/utils/streamCursor.mjs` реалізовано обробку **backpressure** (`drain`), а в `src/middlewares/errorMid.mjs` — перевірку `res.headersSent`.

### 3. Docker та інтеграційні тести (`Vitest` + `Supertest`)
- `Dockerfile` використовує `npm ci` для відтворюваного встановлення залежностей.
- `docker-compose.yml` містить `healthcheck` для `mongo` (`condition: service_healthy`) і прив'язку порту `127.0.0.1:27017:27017`.
- Тести знаходяться в папці `tests/` (`tests/auth-and-rbac.test.mjs`, `tests/articles-and-streaming.test.mjs`).

Запуск тестів:
```bash
npm test
```
