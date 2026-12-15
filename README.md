# Car Service CRM — Объединение Frontend (React) и Backend (Express + MongoDB)

Этот репозиторий — общий монорепозиторий дипломного проекта **Car Service CRM**, в котором начат процесс объединения двух частей:
- **`react/`** — клиентское приложение автосервиса (React 19, TypeScript, Vite, Redux Toolkit, Tailwind CSS v4);
- **`server/`** — серверное приложение и база данных (Node.js, Express 5, Mongoose / MongoDB, JWT, Docker).

> Подробная документация по серверным задачам, схемам Mongoose, курсорам, агрегациям и тестам самого бэкенда сохранена отдельно в [`server/README.md`](./server/README.md).  
> Данный корневой `README.md` описывает **архитектуру объединения двух проектов**, **реализованные на текущий момент способы взаимодействия** и запуск всей связки с нуля через Docker.

---

## 🔄 Что объединено и какие способы реализованы на данный момент

На текущем этапе выполнена базовая стыковка сущности **Пользователя (`User`)**, авторизации и сетевой инфраструктуры между React и Express + MongoDB:

### 1. Два способа сетевой связки `React ↔ Express`
Чтобы проект одинаково работал при локальной разработке, внутри Docker и при будущем коммерческом деплое, настроены оба механизма:
- **Vite Dev Proxy (`react/vite.config.js`):** маршруты `/auth`, `/users`, `/api`, `/db`, `/theme` автоматически проксируются на бэкенд (`http://localhost:3000` локально или `http://server:3000` внутри Docker-сети через `VITE_PROXY_TARGET`).
- **Серверный CORS (`server/src/app.mjs` + `CORS_ORIGIN` в `.env`):** поддержка кросс-доменных запросов с `Access-Control-Allow-Credentials: true` для передачи защищённых cookies при раздельном размещении фронтенда и бэкенда.

### 2. Два способа регистрации и входа (`Email` / `Телефон +380`)
- В формах входа (`LoginForm.tsx`) и двухшаговой регистрации (`RegisterForm.tsx`) реализован переключатель **`Email` / `Телефон`**.
- Поддержан и валидируется украинский формат номера телефона **`+380XXXXXXXXX`** (как на клиенте, так и на сервере).
- Пароли хешируются через **`bcryptjs`**, а пользователь сохраняется в коллекцию `users` в **MongoDB** со структурой фронтенда (`firstName`, `lastName`, `name`, `login`, `email`, `phone`, `authMethod`, `role: 'client' | 'worker' | 'admin'`, `cars[]`).

### 3. Авторизация через JWT в `httpOnly` cookie и защита профиля
- Для связки с React выбран механизм **JWT (`/auth/*`)**: токен выдаётся сервером в `httpOnly` cookie (`token`), недоступной для чтения из JS (защита от XSS), и отправляется клиентом через `fetch(..., { credentials: 'include' })` (`react/src/api/authApi.ts`).
- **Восстановление сессии:** при загрузке `App.tsx` запрашивает `GET /auth/me` и синхронизирует Redux-состояние (`authSlice.tsx`) с реальным пользователем из MongoDB.
- **Правило обновления контактов (`PATCH /auth/me`):** в личном кабинете (`ClientProfilePage.tsx`) пользователь может изменить имя и **дополнить недостающий контакт** (например, добавить телефон `+380`, если регистрировался по `Email`, или добавить `Email`, если регистрировался по телефону), но **основной логин и первичный идентификатор регистрации (`authMethod`) защищены от изменения** и на клиенте, и на сервере.

### 4. Статус остальных модулей CRM (текущий этап интеграции)
| Модуль | Статус интеграции | Как работает сейчас |
|---|---|---|
| Регистрация / Вход (`Email` и `+380`) | **Подключено к MongoDB** | Реальные запросы `POST /auth/register`, `POST /auth/login`, `POST /auth/logout` + `httpOnly` JWT |
| Сессия и Профиль клиента (`/client-ob/profile`) | **Подключено к MongoDB** | `GET /auth/me`, `PATCH /auth/me` (обновление имени и доп. контакта, защита основного логина) |
| Серверная аналитика и статьи (`/db/*`, `/articles/*`) | **Подключено к MongoDB** | Mongoose CRUD, курсоры (NDJSON stream) и агрегации на стороне `server/` |
| Каталог, Запись на СТО, История, Кошелёк | **UI + Redux-моки (в плане)** | Клиентский прототип на Redux Toolkit; на сервере стоят `404`-заглушки `/api/catalog`, `/api/bookings`, `/api/history` |
| Кабинет сотрудника (`/worker-ob/*`) | **UI + Redux-моки (в плане)** | Визуальный прототип календаря, склада и заявок на дозакупку; на сервере заглушка `/api/worker` |

---

## 📁 Структура объединённого проекта

```text
.
├── docker-compose.yml     # Поднимает с нуля всю связку: mongo + server + react
├── .gitignore             # Общий .gitignore монорепозитория
├── README.md              # Описание объединения проектов и запуска с нуля
├── react/                 # Frontend (React 19, TypeScript, Vite, Redux Toolkit, Tailwind v4)
│   ├── Dockerfile         # Контейнер фронтенда (порт 5173)
│   ├── vite.config.js     # Прокси запросов на Express-сервер
│   └── src/
│       ├── api/authApi.ts # HTTP-клиент авторизации и профиля (fetch + credentials)
│       ├── components/    # Страницы public (Login/Register), client, worker
│       └── store/         # Redux slices (authSlice синхронизирован с сервером)
└── server/                # Backend (Node.js, Express 5, Mongoose, JWT, Passport)
    ├── Dockerfile         # Контейнер бэкенда (порт 3000)
    ├── server.mjs         # Подключение к MongoDB и старт сервера
    ├── src/               # Модели Mongoose, контроллеры, роуты и мидлвары
    ├── tests/             # Интеграционные тесты сервера (Vitest + Supertest)
    └── README.md          # Документация серверной части и прошлых этапов
```

---

## 🐳 Запуск всего проекта с нуля через Docker (на любом компьютере)

Требуются только **Docker** и **Docker Compose** — локальный Node.js или внешняя база MongoDB Atlas не нужны.

1. **Склонируйте репозиторий и перейдите в папку проекта:**
   ```bash
   git clone https://github.com/zoom-JW/server_JwtPassport.git
   cd server_JwtPassport
   ```

2. **Соберите и запустите все 3 контейнера из корня:**
   ```bash
   docker compose up --build
   ```
   *(или `docker-compose up --build`)*

   Порядок старта контейнеров:
   - **`mongo`** — поднимает базу MongoDB с томом `mongo_data` и ждёт прохождения `healthcheck`;
   - **`server`** (`http://localhost:3000`) — стартует после готовности `mongo` и подключается к `mongodb://mongo:27017/car_crm`;
   - **`react`** (`http://localhost:5173`) — запускает фронтенд с hot-reload (`volumes`) и проксированием запросов в `http://server:3000`.

3. **Откройте в браузере:**
   - Фронтенд CRM: `http://localhost:5173` (`/register`, `/login`, `/client-ob`, `/client-ob/profile`, `/worker-ob`)
   - Проверка БД и API сервера: `http://localhost:3000/db`, `http://localhost:3000/db/users`, `http://localhost:3000/auth/me`

4. **Остановка контейнеров:**
   ```bash
   docker compose down
   ```

---

## 💻 Альтернативный локальный запуск без Docker

1. **Сервер (`server/`):** настройте `server/.env` (`DB_URI`, `JWT_SECRET`, `SESSION_SECRET`, `CORS_ORIGIN=http://localhost:5173`), затем:
   ```bash
   cd server
   npm install
   npm run dev
   ```
2. **Фронтенд (`react/`):**
   ```bash
   cd react
   npm install
   npm run dev
   ```
3. **Тесты сервера:**
   ```bash
   cd server
   npm test
   ```
