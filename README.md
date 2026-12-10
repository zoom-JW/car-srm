# Express-сервер: 2 завдання в одному проєкті (Статика + Cookies + JWT та Passport.js + Сесії)

У цьому проєкті на базі **Node.js** та **Express.js** (ES Modules, `.mjs`, архітектура **MVC**) реалізовано **одразу 2 домашніх завдання**:

1. **Завдання 1 (ДЗ 63.1)** — робота зі статичними файлами (`favicon.ico`, `style.css`), збереження налаштувань теми у cookies (`cookie-parser`) та авторизація користувачів через **JWT** у `httpOnly` cookies.
2. **Завдання 2 (Passport.js + Express Session)** — локальна авторизація користувачів через **Passport.js** (`passport-local`, `email` + пароль з хешуванням `bcryptjs`), збереження стану авторизації в **express-session** (`httpOnly` та `secure` у cookies) і захист маршруту `/protected`.

---

## 🧭 Де яке завдання знаходиться в проєкті

### Завдання 1: Статичні файли, Cookies (тема) та JWT
- **Статичні файли та `favicon.ico`**:
  - `src/public/favicon.ico` — іконка сайту;
  - `src/public/style.css` — спільні стилі для PUG/EJS-сторінок, світлої/темної тем і форм входу/реєстрації;
  - `src/app.mjs` — підключення `express.static(path.join(__dirname, 'public'))`;
  - `<link rel="icon" href="/favicon.ico">` підключено в **усіх** PUG і EJS шаблонах (`src/views/users/*`, `src/views/articles/*`, `src/views/auth/*`, `src/views/passport/*`).
- **Cookies і тема оформлення (`light` / `dark`)**:
  - `src/app.mjs` — підключення `cookieParser()` та глобального `themeMid`;
  - `src/middlewares/themeMid.mjs` — читання cookie `theme` через `req.cookies` та передача `res.locals.theme` у шаблони;
  - `src/controllers/themeController.mjs` — валідація та запис cookie `theme`;
  - `src/routes/themeRouter.mjs` — маршрути `/theme`, `/theme/:mode`.
- **JWT-авторизація (`httpOnly` cookie)**:
  - `src/routes/authRouter.mjs` — маршрути `/auth/register`, `/auth/login`, `/auth/me`, `/auth/logout`;
  - `src/controllers/authController.mjs` — генерація JWT (`jsonwebtoken`), збереження токена у cookie `token` з `httpOnly: true`;
  - `src/middlewares/jwtAuthMid.mjs` — мідлвар `verifyJwtCookie`, який перевіряє JWT на захищених маршрутах (`/auth/me`, а також `POST`/`PUT`/`DELETE` у `src/routes/usersRouter.mjs` та `src/routes/articlesRouter.mjs`);
  - `src/views/auth/login.pug`, `src/views/auth/register.pug` — PUG-шаблони JWT-авторизації.

### Завдання 2: Passport.js, `express-session` та захищений маршрут `/protected`
- **Конфігурація Passport.js (`LocalStrategy`)**:
  - `src/config/passportConfig.mjs` — налаштування `LocalStrategy` (`usernameField: 'email'`, `passwordField: 'password'`), перевірка пароля (включно з `bcryptjs`), `passport.serializeUser`, `passport.deserializeUser` і функція `registerPassportUser`.
- **Налаштування сесій (`express-session`)**:
  - `src/app.mjs` — підключення `session(...)` з налаштуваннями cookie (`httpOnly: true`, `secure: isProduction` — вмикається у production/HTTPS та автоматично працює на `localhost` у dev, `sameSite: 'lax'`), а також `passport.initialize()` та `passport.session()`.
- **Маршрути та контролер Passport (реєстрація, вхід, вихід, `/protected`)**:
  - `src/routes/passport/passportRouter.mjs` — маршрути `/passport/register`, `/passport/login`, `/passport/logout`;
  - `src/routes/passport/protectedRouter.mjs` — захищений маршрут `/protected`;
  - `src/controllers/passport/passportController.mjs` — обробники сторінок і POST-запитів для реєстрації, входу (`passport.authenticate('local')` + `req.login`), виходу (`req.logout` + `req.session.destroy`) та сторінки `/protected`;
  - `src/middlewares/Passport/protectedMid.mjs` — мідлвар `ensurePassportAuthenticated`, що перевіряє активну сесію (`req.isAuthenticated()`) перед доступом до `/protected`;
  - `src/views/passport/login.pug`, `src/views/passport/register.pug`, `src/views/passport/protected.pug` — PUG-шаблони для Passport-авторизації та захищеної сторінки.

---

## 📁 Повна структура проєкту (MVC)

- `server.mjs` — точка входу: запускає HTTP-сервер на порту `3000` (або `process.env.PORT`) та експортує `{ server, app }`.
- `src/app.mjs` — конфігурація Express: `cookieParser()`, `themeMid`, шаблонізатори `pug` та `ejs`, статика `src/public/`, парсери JSON/URL-encoded, `express-session`, `passport`, маршрутизатори та глобальні обробники `404` / `500`.
- `src/config/passportConfig.mjs` — стратегія Passport Local та серіалізація користувача в сесію.
- `src/data/data.mjs` — порт `PORT` і тестові колекції `users` та `articles`.
- `src/models/` — шар моделей (`baseModel.mjs`, `userModel.mjs`, `articleModel.mjs`).
- `src/views/` — HTML-шаблони:
  - `auth/login.pug`, `auth/register.pug` — сторінки входу/реєстрації (JWT);
  - `passport/login.pug`, `passport/register.pug`, `passport/protected.pug` — сторінки входу/реєстрації та захищена сторінка (Passport);
  - `users/indexUser.pug`, `users/indexUserId.pug` — PUG-шаблони користувачів;
  - `articles/indexArticle.ejs`, `articles/indexArticleId.ejs` — EJS-шаблони статей.
- `src/public/` — статичні ресурси (`favicon.ico`, `style.css`).
- `src/controllers/` — контролери:
  - `rootController.mjs`, `themeController.mjs`, `authController.mjs`, `usersController.mjs`, `articleController.mjs`;
  - `passport/passportController.mjs`.
- `src/routes/` — маршрутизатори:
  - `rootRouter.mjs`, `themeRouter.mjs`, `authRouter.mjs`, `usersRouter.mjs`, `articlesRouter.mjs`;
  - `passport/passportRouter.mjs`, `passport/protectedRouter.mjs`.
- `src/middlewares/` — проміжні обробники:
  - `themeMid.mjs`, `jwtAuthMid.mjs`, `loggerMid.mjs`, `validation.mjs`, `articleAccessMid.mjs`, `errorMid.mjs`;
  - `Passport/protectedMid.mjs`.

---

## 🚀 Встановлення та запуск

### 1. Вимоги
- **Node.js** (рекомендовано v18+)
- **npm** або **Yarn**

### 2. Встановлення залежностей

```bash
npm install
```
або через Yarn:
```bash
yarn
```

### 3. Змінні середовища (опціонально)
- `PORT` — порт сервера (за замовчуванням `3000`).
- `JWT_SECRET` — секретний ключ для підпису JWT (за замовчуванням `'dev-secret-change-me'`).
- `SESSION_SECRET` — секретний ключ для `express-session` (за замовчуванням `'dev-session-secret-change-me'`).
- `NODE_ENV=production` — вмикає `trust proxy` та `cookie.secure: true` для сесійних cookies по HTTPS.

### 4. Запуск сервера

Режим розробки (з `nodemon`):
```bash
npm run dev
```

Звичайний запуск:
```bash
npm start
```
Сервер буде доступний за адресою: `http://localhost:3000`

### Тестові облікові записи (`src/data/data.mjs`)
- `john@example.com` / пароль: `123` (роль: `admin`)
- `jane@example.com` / пароль: `1234` (роль: `user`)
- `bob@example.com` / пароль: `12345` (роль: `user`)

---

## 🛣️ Опис усіх маршрутів

### 1. Статика та корінь
- **`GET /favicon.ico`** — повертає іконку сайту.
- **`GET /style.css`** — повертає CSS-стилі.
- **`GET /`** (`loggerMid.mjs`, `rootController.mjs`) — збільшує лічильник `req.session.views` і повертає `200 OK` (`text/plain`).

### 2. Тема оформлення та Cookies (`/theme`) — Завдання 1
- **`GET /theme/:mode`** (`light` або `dark`) — зберігає вибрану тему у cookie `theme` (`cookie-parser`). Для браузера виконує редирект назад, для API повертає JSON `{ "theme": "..." }`. При невалідному значенні — `400 Bad Request`.
- **`GET /theme?theme=dark`** / **`POST /theme`** — альтернативні способи встановлення теми.

### 3. JWT-авторизація (`/auth`) — Завдання 1
Токен зберігається в cookie `token` з налаштуванням `httpOnly: true`.
- **`GET /auth/register`** — HTML-форма реєстрації (`src/views/auth/register.pug`).
- **`POST /auth/register`** — реєструє користувача, генерує JWT, записує `httpOnly` cookie `token` (`201` JSON або редирект на `/auth/me`).
- **`GET /auth/login`** — HTML-форма входу (`src/views/auth/login.pug`).
- **`POST /auth/login`** — перевіряє `email` і `password`, генерує JWT, записує `httpOnly` cookie `token` (`200` JSON або редирект на `/auth/me`; `401` при невірних даних).
- **`GET /auth/me`** — захищено `verifyJwtCookie`; повертає `req.user` та поточну тему (`200` JSON) або `401` (чи редирект на `/auth/login`).
- **`GET /auth/logout`**, **`POST /auth/logout`** — очищає cookie `token`.

### 4. Passport.js та захищений маршрут (`/passport`, `/protected`) — Завдання 2
Стан авторизації зберігається у `express-session` (cookie `connect.sid` з `httpOnly: true` та `secure: isProduction`).
- **`GET /passport/register`** — HTML-форма реєстрації (`src/views/passport/register.pug`).
- **`POST /passport/register`** — хешує пароль через `bcryptjs`, створює користувача, авторизує його в сесії через `req.login(...)` (`201` JSON або редирект на `/protected`).
- **`GET /passport/login`** — HTML-форма входу (`src/views/passport/login.pug`).
- **`POST /passport/login`** — виконує локальну стратегію `passport.authenticate('local')` за `email` і паролем, створює сесію (`200` JSON або редирект на `/protected`; `401` при помилці).
- **`GET /passport/logout`**, **`POST /passport/logout`** — викликає `req.logout()`, знищує сесію (`req.session.destroy()`) та очищає cookie `connect.sid`.
- **`GET /protected`** — захищено мідлваром `ensurePassportAuthenticated` (`req.isAuthenticated()`). Якщо сесія валідна — рендерить `src/views/passport/protected.pug` (або повертає JSON `{ message, user, theme }`); без сесії — повертає `401 Unauthorized` (або редирект на `/passport/login` для браузера).

### 5. Користувачі (`/users`, `/users/:userId`) — PUG + JWT
- **`GET /users`**, **`GET /users/:userId`** — рендерять PUG-шаблони зі списком і деталями користувача.
- **`POST /users`**, **`PUT /users/:userId`**, **`DELETE /users/:userId`** — захищені `verifyJwtCookie` і мідлварами валідації (`401` без JWT).

### 6. Статті (`/articles`, `/articles/:articleId`) — EJS + JWT + RBAC
- **`GET /articles`**, **`GET /articles/:articleId`** — рендерять EJS-шаблони зі списком і деталями статті.
- **`POST /articles`**, **`PUT /articles/:articleId`**, **`DELETE /articles/:articleId`** — захищені `verifyJwtCookie` (`401` без JWT) та `checkArticleAccess` (`403` без ролі `admin`/`editor`/`author`).

### 7. Обробка помилок
- `notFoundHandler` повертає `404 Not Found` (`text/plain`).
- `errorHandler` повертає `500 Internal Server Error` (або статус помилки, `text/plain`).

---

## 🧪 Приклади перевірки через `curl`

```bash
# --- Завдання 1: Статика, тема та JWT ---
curl -i http://localhost:3000/favicon.ico
curl -i -c jwt_cookies.txt http://localhost:3000/theme/dark

curl -i -c jwt_cookies.txt -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"123"}'

curl -i -b jwt_cookies.txt http://localhost:3000/auth/me

# --- Завдання 2: Passport.js + express-session + /protected ---
# Реєстрація через Passport (створює сесію connect.sid)
curl -i -c passport_cookies.txt -X POST http://localhost:3000/passport/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Oleg","age":28,"email":"oleg@example.com","password":"mypassword"}'

# Доступ до захищеного маршруту /protected із сесійною cookie
curl -i -b passport_cookies.txt http://localhost:3000/protected

# Вихід із сесії та повторна перевірка (очікується 401)
curl -i -b passport_cookies.txt -c passport_cookies.txt -X POST http://localhost:3000/passport/logout
curl -i -b passport_cookies.txt http://localhost:3000/protected
```
