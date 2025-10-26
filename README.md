# Express.js Server з Passport.js Authentication та MongoDB Atlas

## 🚀 Опис проекту

Цей проект представляє собой повнофункціональний Express.js сервер з інтегрованою системою автентифікації та авторизації на базі Passport.js та інтеграцією з MongoDB Atlas. Включає middleware для логування, валідації даних, управління сесіями та роль-базованого доступу.

## ✨ Ключові функції

### 🔐 Автентифікація та безпека
- **Passport.js Authentication** - Повна система автентифікації
- **Role-based Access Control** - Ролі користувачів (user/admin)
- **Protected Routes** - Захищені маршрути з middleware
- **Express Sessions** - Управління сесіями користувачів

### 🍃 База даних та API
- **MongoDB Atlas Integration** - Хмарна база даних з Mongoose ODM
- **CRUD Operations** - Повний набір операцій з даними
- **Joi Validation** - Валідація форм та API запитів

### 🚀 **НОВА ФУНКЦІОНАЛЬНІСТЬ v2.0** - Cursor & Aggregation API
- **🔄 Cursor-Based Pagination** - Ефективна пагінація для великих датасетів
- **📊 Advanced Analytics** - Комплексні агрегаційні запити та статистика
- **🌊 Real-time Streaming** - Server-Sent Events для обробки даних у реальному часі
- **📈 User Engagement Analysis** - Cross-collection аналіз активності користувачів

### 🎨 Інтерфейс та UX  
- **EJS Templates** - Responsive веб-інтерфейс
- **Admin Panel** - Управління користувачами та контентом
- **Colored Logging** - Детальне логування з chalk
- **Interactive Testing** - Веб-інтерфейс для тестування streaming API

## 🛠️ Встановлення та запуск

### 1. Встановлення залежностей

```bash
npm install
```

або

```bash
yarn
```

_yarn повинен бути встановлений глобально:_

```bash
npm i -g yarn
```

### 2. Запуск сервера

```bash
npm start
```

або для розробки з автоперезавантаженням:

```bash
npm run dev
```

Сервер запускається на порту 3000 з красивим кольоровим логуванням.

### 3. Демонстрація функцій

```bash
npm run demo
```

Запускає демонстраційні приклади з кольоровим виводом результатів валідації.

## 🔐 Система автентифікації

### 1. Middleware логування (`logRequests`)
- **Призначення**: Логування всіх вхідних HTTP-запитів
- **Застосовується до**: Всіх маршрутів глобально
- **Функціонал**: Записує у консоль час, метод та URL кожного запиту

### 2. Middleware автентифікації (`basicAuth`)
- **Призначення**: Перевірка базової автентифікації
- **Застосовується до**: Всіх маршрутів `/users` та `/users/:userId`
### 🔑 Демо облікові записи

Для тестування системи доступні наступні облікові записи:

#### Користувач:
- **Email**: `oleksandr.ivanov@example.com`
- **Пароль**: `Password123`
- **Роль**: `user`

#### Адміністратор:
- **Email**: `olena.petrenko@example.com`  
- **Пароль**: `Admin123`
- **Роль**: `admin`

#### Додатковий користувач:
- **Email**: `mykhaylo.sydorenko@example.com`
- **Пароль**: `MykhailoPass1`
- **Роль**: `user`

### 🌐 Доступні маршрути

#### Автентифікація:
- `GET /login` - Сторінка входу
- `POST /login` - Обробка входу
- `GET /register` - Сторінка реєстрації  
- `POST /register` - Обробка реєстрації
- `POST /logout` - Вихід з системи

#### Захищені маршрути:
- `GET /protected` - Особиста сторінка користувача
- `GET /users` - Список користувачів (потребує автентифікації)
- `GET /users/:id` - Профіль користувача (потребує автентифікації)
- `GET /articles` - Список статей (потребує автентифікації)
- `GET /articles/:id` - Перегляд статті (потребує автентифікації)

#### Адміністративні маршрути:
- `GET /admin` - Головна панель адміністратора
- `GET /admin/users` - Управління користувачами
- `GET /admin/articles` - Управління статтями
- `GET /admin/users/:id/edit` - Редагування користувача
- `POST /admin/users/:id` - Оновлення користувача
- `POST /admin/users/:id/delete` - Видалення користувача

#### Демо маршрути (без автентифікації):
- `GET /` - Головна сторінка
- `GET /demo/users` - Демо користувачі
- `GET /demo/articles` - Демо статті

#### MongoDB View маршрути:
- `GET /mongodb/seed` - Заповнення MongoDB тестовими даними
- `GET /mongodb/published-articles` - Опубліковані статті з MongoDB (без автентифікації)
- `GET /mongodb/users` - Користувачі з MongoDB Atlas (потребує автентифікації)
- `GET /mongodb/users/:id` - Конкретний користувач з MongoDB (потребує автентифікації)
- `GET /mongodb/articles` - Статті з MongoDB Atlas (потребує автентифікації)
- `GET /mongodb/articles/:id` - Конкретна стаття з MongoDB (потребує автентифікації)

## 🛡️ MongoDB CRUD API Operations (ЗАХИЩЕНО)

**⚠️ УВАГА:** Усі MongoDB CRUD API endpoints захищені автентифікацією та авторизацією!

### 👤 **Users API** (потребує автентифікації):

#### Базові операції (ensureAuthenticated):
- `POST /api/mongo/users/insertOne` - Створити користувача 🔐
- `GET /api/mongo/users/find` - Знайти користувачів 🔐  
- `PUT /api/mongo/users/:id/updateOne` - Оновити користувача 🔐

#### Адміністративні операції (ensureAdmin):
- `POST /api/mongo/users/insertMany` - Створити багато користувачів 👑
- `PUT /api/mongo/users/updateMany` - Масове оновлення 👑
- `PUT /api/mongo/users/:id/replaceOne` - Повна заміна користувача 👑
- `DELETE /api/mongo/users/:id/deleteOne` - Видалити користувача 👑
- `DELETE /api/mongo/users/deleteMany` - Масове видалення 👑

### 📰 **Articles API** (потребує автентифікації):

#### Базові операції (ensureAuthenticated):
- `POST /api/mongo/articles/insertOne` - Створити статтю 🔐
- `GET /api/mongo/articles/find` - Знайти статті 🔐
- `PUT /api/mongo/articles/:id/updateOne` - Оновити статтю 🔐

#### Адміністративні операції (ensureAdmin):  
- `POST /api/mongo/articles/insertMany` - Створити багато статей 👑
- `PUT /api/mongo/articles/updateMany` - Масове оновлення 👑
- `PUT /api/mongo/articles/:id/replaceOne` - Повна заміна статті 👑
- `DELETE /api/mongo/articles/:id/deleteOne` - Видалити статтю 👑
- `DELETE /api/mongo/articles/deleteMany` - Масове видалення 👑

### 🚀 **Cursor & Aggregation API** (НОВА ФУНКЦІОНАЛЬНІСТЬ):

#### Cursor Operations (ensureAuthenticated):
- `GET /api/mongo/users/cursor` - Cursor пагінація користувачів 🔐
- `GET /api/mongo/articles/cursor` - Cursor пагінація статей 🔐

#### Streaming Operations (ensureAdmin):
- `GET /api/mongo/users/stream` - Real-time потік користувачів 👑

#### Analytics Operations:
- `GET /api/mongo/users/stats` - Статистика користувачів 🔐
- `GET /api/mongo/articles/stats` - Статистика статей 🔐  
- `GET /api/mongo/analytics/user-engagement` - Аналіз активності 👑

**Легенда:**
- 🔐 `ensureAuthenticated` - Потрібна автентифікація
- 👑 `ensureAdmin` - Потрібні права адміністратора

## 🛡️ Middleware системи

### 1. **🔐 Passport.js Authentication**
- **Призначення**: Повна система автентифікації користувачів
- **Стратегія**: Local Strategy з email/password
- **Функціонал**: 
  - Хешування паролів з bcrypt
  - Серіалізація/десеріалізація користувачів
  - Управління сесіями через express-session
  - Flash повідомлення для помилок/успіхів

### 2. **👮 Authorization Middleware**
- **`ensureAuthenticated`**: Перевіряє чи користувач увійшов в систему
- **`ensureAdmin`**: Перевіряє чи користувач має роль 'admin'
- **Застосовується до**: Захищених та адміністративних маршрутів

### 3. **🎯 Joi Validation Middleware (`validateRequest`)**
- **Призначення**: Комплексна валідація вхідних даних
- **Застосовується до**: Всіх маршрутів з вхідними даними
- **Функціональність**:
  - **Валідація форм автентифікації**: Email, пароль, ім'я користувача
  - **Валідація профілю**: Вік, телефон, роль, налаштування
  - **Валідація контенту**: Статті, категорії, теги, статус публікації
  - **Валідація API**: Headers, параметри, query strings
  - **Підтримка української мови**: Повідомлення про помилки українською

#### Валідаційні схеми автентифікації:
- **login**: Email (обов'язково) + пароль (мін. 1 символ)
- **register**: Ім'я (2-50 символів, кирилиця), email, пароль (мін. 6 символів)

#### Валідаційні схеми користувачів:
- **name**: 2-50 символів, літери та пробіли, підтримка кирилиці
- **email**: Валідна email-адреса (обов'язково)
- **age**: Ціле число від 18 до 120 (опціонально)
- **role**: 'user', 'admin', 'moderator' (за замовчуванням 'user')
- **phone**: Міжнародний формат телефону (опціонально)

#### Валідаційні схеми статей:
- **title**: 5-200 символів (обов'язково)
- **content**: 10-10000 символів (обов'язково)  
- **category**: 'технології', 'бази даних', 'backend' тощо
- **tags**: Масив унікальних тегів (макс. 10)
- **status**: 'draft', 'published', 'archived'
- **featured**: Булеве значення

### 4. **📝 Session Management**
- **Призначення**: Управління сесіями користувачів
- **Технологія**: express-session з httpOnly cookies
- **Функціонал**: 
  - 24-годинне зберігання сесій
  - Безпечні HTTP-only cookies
  - Інтеграція з Passport.js

### 5. **� MongoDB Atlas Integration**
- **Призначення**: Інтеграція з хмарною базою даних MongoDB Atlas
- **Технологія**: Mongoose ODM для MongoDB
- **Функціонал**:
  - Підключення до MongoDB Atlas через Mongoose
  - Схеми даних для користувачів та статей
  - CRUD операції для читання даних з бази
  - Автоматичне заповнення тестовими даними
  - Кольорове логування MongoDB операцій
  - Обробка помилок підключення та запитів

### 6. **�🌈 Enhanced Logging Middleware**
- **Призначення**: Детальне кольорове логування всіх запитів
- **Функціонал**:
  - Кольорове відображення HTTP методів
  - Статус коди з відповідними кольорами
  - Час відповіді сервера
  - Інформація про автентифікованого користувача
  - User-Agent браузера

## 🎨 Веб-інтерфейс

### Технології:
- **Шаблони**: EJS (Embedded JavaScript)
- **Стилі**: CSS3 з градієнтами та анімаціями
- **Responsive дизайн**: Адаптивний для мобільних пристроїв
- **UI компоненти**: Карточки, форми, таблиці, кнопки

### Особливості дизайну:
- 🎨 Сучасний gradient дизайн
- 📱 Мобільна адаптивність
- ✨ Smooth анімації та hover ефекти
- 🔧 Інтуїтивна навігація
- 📋 Валідація форм в реальному часі

## 🔧 Helper Функції
- **Параметри**: 
  - `schema` - базова Joi валідаційна схема для маршруту
- **Повертає**: Розширену схему з додатковими заголовками автентифікації
- **Функціонал**:
  - Автоматично додає до схеми вимогу заголовка `Authorization`
  - Забезпечує консистентність вимог автентифікації
  - Використовується для всіх захищених маршрутів

**Приклад використання:**
```javascript
// Замість написання схеми з автентифікацією вручну
validateRequest({
  params: userSchemas.getUserById.params,
  headers: commonSchemas.authHeaders.headers
})

// Використовуємо helper функцію
validateRequest(withAuth(userSchemas.getUserById))
```

### `withArticleAccess(schema)`
- **Призначення**: Спеціалізована функція для маршрутів статей з контролем доступу
- **Параметри**: 
  - `schema` - базова Joi валідаційна схема для статей
- **Повертає**: Схему з автентифікацією та перевірками доступу до статей
- **Функціонал**:
  - Наслідує всі можливості `withAuth()`
  - Додає специфічні для статей перевірки доступу
  - Забезпечує консистентність для всіх операцій зі статтями
  - Підготовлена для майбутніх розширень (наприклад, ролі авторів)

**Приклад використання:**
```javascript
// Для операцій зі статтями
validateRequest(withArticleAccess(articleSchemas.createArticle))
validateRequest(withArticleAccess(articleSchemas.updateArticle))
```

### Переваги Helper Функцій

#### 🎯 **Консистентність**
- Уніфікований підхід до додавання автентифікації
- Зменшення дублювання коду
- Єдиний стиль валідації по всьому проекту

#### 🔧 **Зручність підтримки**
- Централізоване управління вимогами автентифікації
- Легкість внесення глобальних змін
- Зменшення кількості помилок при рефакторингу

#### 📈 **Масштабованість**
- Простота додавання нових типів доступу
- Можливість розширення функціональності
- Готовність до складніших схем авторизації

#### 💡 **Читабельність коду**
- Зрозумілі назви функцій
- Менше boilerplate коду в маршрутах
- Явне вказування типу захисту маршруту

### Застосування у маршрутах

**Користувачі (базова автентифікація):**
```javascript
app.get('/users', validateRequest(withAuth(userSchemas.getUsers)), ...)
app.post('/users', validateRequest(withAuth(userSchemas.createUser)), ...)
```

**Статті (розширений контроль доступу):**
```javascript
app.get('/articles', validateRequest(withArticleAccess(articleSchemas.getArticles)), ...)
app.post('/articles', validateRequest(withArticleAccess(articleSchemas.createArticle)), ...)
```

## API Маршрути

### Кореневий маршрут
- `GET /` - Повертає "Get root route" (лише логування)

### Користувачі (вимагають автентифікації)
- `GET /users` - Отримати всіх користувачів
- `POST /users` - Створити користувача (вимагає валідне поле `name`)
- `GET /users/:userId` - Отримати користувача за ID
- `PUT /users/:userId` - Оновити користувача (вимагає валідне поле `name`)
- `DELETE /users/:userId` - Видалити користувача

### Статті (вимагають автентифікації та прав доступу)
- `GET /articles` - Отримати всі статті
- `POST /articles` - Створити статтю (вимагає admin-права та валідне поле `title`)
- `GET /articles/:articleId` - Отримати статтю за ID
- `PUT /articles/:articleId` - Оновити статтю (вимагає admin-права та валідне поле `title`)
- `DELETE /articles/:articleId` - Видалити статтю (вимагає admin-права)

### 🚀 **НОВІ API МАРШРУТИ v2.0** - Cursor & Aggregation

#### 🔄 Cursor-Based Operations
- `GET /api/mongo/users/cursor` - Cursor-based пагінація користувачів
  - **Автентифікація:** `ensureAuthenticated` (вхід в систему обов'язковий)
  - **Параметри:** `cursor`, `limit`, `sortBy`, `order`
  - **Переваги:** O(log n) складність, константне споживання пам'яті
- `GET /api/mongo/articles/cursor` - Cursor-based пагінація статей  
  - **Автентифікація:** `ensureAuthenticated` (вхід в систему обов'язковий)
  - **Параметри:** `cursor`, `limit`, `sortBy`, `order`, `status`
  - **Фільтри:** По статусу публікації (published/draft)
- `GET /api/mongo/users/stream` - Real-time streaming обробка
  - **Автентифікація:** `ensureAdmin` (тільки для адміністраторів)
  - **Параметри:** `batchSize`, `filter` (JSON)
  - **Технологія:** Server-Sent Events (SSE)

#### 📊 Aggregation & Analytics
- `GET /api/mongo/users/stats` - Комплексна статистика користувачів
  - **Автентифікація:** `ensureAuthenticated` (вхід в систему обов'язковий)
  - **Включає:** Демографічний аналіз, розподіл по ролям, преференції
- `GET /api/mongo/articles/stats` - Детальна аналітика статей
  - **Автентифікація:** `ensureAuthenticated` (вхід в систему обов'язковий)
  - **Включає:** Статистика контенту, розподіл по категоріям, monthly trends
- `GET /api/mongo/analytics/user-engagement` - Аналіз активності користувачів
  - **Автентифікація:** `ensureAdmin` (тільки для адміністраторів)
  - **Включає:** Cross-collection join, engagement scoring, categorization

#### 🔒 MongoDB CRUD Operations (ЗАХИЩЕНО)
**Всі MongoDB CRUD API маршрути тепер захищені автентифікацією:**

**Користувачі:**
- `POST /api/mongo/users/insertOne` - **Auth:** `ensureAuthenticated`
- `POST /api/mongo/users/insertMany` - **Auth:** `ensureAdmin` 
- `PUT /api/mongo/users/:id/updateOne` - **Auth:** `ensureAuthenticated`
- `PUT /api/mongo/users/updateMany` - **Auth:** `ensureAdmin`
- `PUT /api/mongo/users/:id/replaceOne` - **Auth:** `ensureAdmin`
- `DELETE /api/mongo/users/:id/deleteOne` - **Auth:** `ensureAdmin`
- `DELETE /api/mongo/users/deleteMany` - **Auth:** `ensureAdmin`
- `GET /api/mongo/users/find` - **Auth:** `ensureAuthenticated`

**Статті:**
- `POST /api/mongo/articles/insertOne` - **Auth:** `ensureAuthenticated`
- `POST /api/mongo/articles/insertMany` - **Auth:** `ensureAdmin`
- `PUT /api/mongo/articles/:id/updateOne` - **Auth:** `ensureAuthenticated`
- `PUT /api/mongo/articles/updateMany` - **Auth:** `ensureAdmin`
- `PUT /api/mongo/articles/:id/replaceOne` - **Auth:** `ensureAdmin`
- `DELETE /api/mongo/articles/:id/deleteOne` - **Auth:** `ensureAdmin`
- `DELETE /api/mongo/articles/deleteMany` - **Auth:** `ensureAdmin`  
- `GET /api/mongo/articles/find` - **Auth:** `ensureAuthenticated`

#### 📋 Приклади використання:

**Cursor Pagination:**
```bash
# Отримати першу сторінку користувачів
GET /api/mongo/users/cursor?limit=10&sortBy=createdAt&order=desc

# Використати cursor для наступної сторінки  
GET /api/mongo/users/cursor?cursor=2024-01-15T00:00:00.000Z&limit=10
```

**Real-time Streaming:**
```javascript
const eventSource = new EventSource('/api/mongo/users/stream?batchSize=100');
eventSource.onmessage = function(event) {
  const data = JSON.parse(event.data);
  console.log(`Received ${data.documents.length} documents`);
};
```

**Analytics:**
```bash
# Отримати статистику користувачів
GET /api/mongo/users/stats

# Проаналізувати залученість користувачів
GET /api/mongo/analytics/user-engagement
```

## 🍃 MongoDB Atlas Integration

### Підключення до MongoDB Atlas

Проект інтегрований з MongoDB Atlas - хмарною службою бази даних MongoDB. Використовується Mongoose ODM для взаємодії з базою даних.

#### Конфігурація підключення:
```javascript
// Connection string для MongoDB Atlas
const MONGODB_URI = 'mongodb+srv://sluzhba87_db_user:QAFOKrvkECgW9C6G@test.o8se3fy.mongodb.net/?retryWrites=true&w=majority&appName=Test';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ Successfully connected to MongoDB Atlas'))
  .catch((error) => console.error('❌ Error connecting to MongoDB Atlas:', error));
```

### Схеми даних (Mongoose Schemas)

#### User Schema:
```javascript
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  age: { type: Number },
  role: { type: String, default: 'user' },
  phone: { type: String },
  preferences: {
    theme: { type: String, default: 'light' },
    language: { type: String, default: 'uk' },
    notifications: { type: Boolean, default: true }
  },
  createdAt: { type: Date, default: Date.now }
});
```

#### Article Schema:
```javascript
const ArticleSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  category: { type: String, required: true },
  tags: [{ type: String }],
  status: { type: String, enum: ['draft', 'published'], default: 'draft' },
  featured: { type: Boolean, default: false },
  publishedAt: { type: Date },
  metadata: {
    author: { type: String, required: true },
    readTime: { type: Number }
  },
  createdAt: { type: Date, default: Date.now }
});
```

### MongoDB маршрути

#### Публічні маршрути:
- **`GET /mongodb/seed`** - Заповнення бази тестовими даними
  - Створює 3 користувачів та 3 статті
  - Очищає попередні дані перед заповненням
  - Повертає JSON з результатами операції

- **`GET /mongodb/published-articles`** - Опубліковані статті
  - Показує тільки статті зі статусом 'published'
  - Сортування за датою публікації (найновіші спочатку)
  - Доступний без автентифікації

#### Захищені маршрути (потребують автентифікації):
- **`GET /mongodb/users`** - Всі користувачі з MongoDB
- **`GET /mongodb/users/:userId`** - Конкретний користувач за ID
- **`GET /mongodb/articles`** - Всі статті з MongoDB
- **`GET /mongodb/articles/:articleId`** - Конкретна стаття за ID

### Особливості реалізації

#### ✅ Обробка помилок:
- Детальне логування операцій з MongoDB
- Graceful обробка помилок підключення
- Повідомлення про помилки користувачам українською мовою
- Fallback до порожніх списків при помилках

#### 🎨 Кольорове логування:
```javascript
console.log(chalk.blue('📡 Fetching users from MongoDB Atlas...'));
console.log(chalk.green(`✅ Found ${mongoUsers.length} users in MongoDB`));
console.error(chalk.red('❌ Error fetching users from MongoDB:'), error);
```

#### 🔒 Інтеграція з автентифікацією:
- MongoDB маршрути використовують ті ж middleware автентифікації
- Підтримка ролей користувачів (user/admin)
- Консистентний досвід користувача

### Тестування MongoDB інтеграції

#### 1. Запуск сервера:
```bash
npm start
```

#### 2. Заповнення бази даними:
Відвідайте: `http://localhost:3000/mongodb/seed`

#### 3. Перегляд публічних даних:
Відвідайте: `http://localhost:3000/mongodb/published-articles`

#### 4. Перегляд захищених даних:
1. Увійдіть в систему: `http://localhost:3000/login`
2. Відвідайте: `http://localhost:3000/mongodb/users`
3. Або: `http://localhost:3000/mongodb/articles`

### Логи MongoDB операцій

При роботі з MongoDB ви побачите такі логи:
```
✅ Successfully connected to MongoDB Atlas
🌱 Seeding MongoDB with sample data...
✅ Created 3 users in MongoDB
✅ Created 3 articles in MongoDB
📡 Fetching published articles from MongoDB Atlas...
✅ Found 2 published articles in MongoDB
```

## Валідація з Joi та Celebrate

Проект використовує бібліотеку **Joi** для створення потужних схем валідації даних. Всі валідаційні схеми визначені у файлі `src/validation.mjs`.

### Ключові особливості валідації:

- ✅ **Строга типізація**: Перевірка типів даних (string, number, boolean, array, object)
- ✅ **Обмеження довжини**: Мінімальна та максимальна довжина рядків
- ✅ **Патерни RegEx**: Перевірка форматів (email, телефон, ID)
- ✅ **Діапазони чисел**: Мінімальні та максимальні значення
- ✅ **Переліки (Enum)**: Обмеження вибору з попередньо визначених значень
- ✅ **Валідація масивів**: Перевірка елементів, унікальність, обмеження розміру
- ✅ **Вкладені об'єкти**: Валідація складних структур даних
- ✅ **Кастомні повідомлення**: Зрозумілі повідомлення про помилки українською/англійською
- ✅ **Умовна валідація**: Різні правила для POST/PUT запитів
- ✅ **Заборона невідомих полів**: Захист від небажаних даних

### Структура валідаційних схем

Проект використовує модульну організацію валідаційних схем з трьома основними категоріями:

#### 📋 **commonSchemas** - Загальні схеми
```javascript
// Автентифікаційні заголовки (використовуються в helper функціях)
authHeaders: {
  headers: Joi.object({
    authorization: Joi.string()
      .pattern(/^Bearer\s+.+/)
      .required()
      .messages({
        'string.pattern.base': 'Authorization header must be in "Bearer <token>" format'
      })
  }).unknown(true)
}
```

#### 👥 **userSchemas** - Схеми для користувачів
```javascript
// Приклади основних схем
getUserById: {
  params: Joi.object({
    userId: Joi.string().required()
  })
},

createUser: {
  body: Joi.object({
    name: Joi.string().min(2).max(50).required(),
    email: Joi.string().email().required(),
    age: Joi.number().integer().min(18).max(120),
    role: Joi.string().valid('user', 'admin', 'moderator').default('user')
  })
}
```

#### 📰 **articleSchemas** - Схеми для статей
```javascript
// Приклади схем для статей
createArticle: {
  body: Joi.object({
    title: Joi.string().min(5).max(200).required(),
    content: Joi.string().min(10).max(10000).required(),
    category: Joi.string().valid('technology', 'science', 'business').required(),
    tags: Joi.array().items(Joi.string().min(2).max(20)).max(10).unique()
  })
}
```

### Інтеграція з Helper Функціями

Helper функції автоматично комбінують базові схеми з необхідними заголовками:

```javascript
// Автоматичне додавання authHeaders до будь-якої схеми
const protectedSchema = withAuth(userSchemas.createUser);
// Результат: { body: {...}, headers: {authorization: ...} }

// Для статей з додатковими перевірками доступу
const articleSchema = withArticleAccess(articleSchemas.createArticle);
// Результат: схема з автентифікацією + специфічними для статей правилами
```

## Приклади використання

### Запити до користувачів:

#### Створення користувача (повні дані):
```bash
curl -X POST http://localhost:3000/users \
  -H "Authorization: Bearer test-token" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Олексій Петров",
    "email": "oleksiy.petrov@example.com",
    "age": 28,
    "role": "moderator",
    "phone": "+380501234567",
    "preferences": {
      "theme": "dark",
      "language": "uk",
      "notifications": false
    }
  }'
```

#### Приклад помилки валідації:
```bash
curl -X POST http://localhost:3000/users \
  -H "Authorization: Bearer test-token" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "A",
    "email": "invalid-email",
    "age": 15
  }'

# Відповідь: "Validation Error: Name must be at least 2 characters long, Please provide a valid email address, Age must be at least 18"
```

#### Запит списку користувачів з фільтрами:
```bash
curl "http://localhost:3000/users?page=2&limit=5&sort=name&order=asc&role=user&search=oleks" \
  -H "Authorization: Bearer test-token"
```

### Запити до статей:

#### Створення статті (повні дані):
```bash
curl -X POST http://localhost:3000/articles \
  -H "Authorization: Bearer admin-token" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Всебічний посібник з валідації Node.js",
    "content": "Детальний зміст статті про патерни валідації та найкращі практики в Node.js додатках з використанням бібліотеки Joi.",
    "category": "technology",
    "tags": ["nodejs", "валідація", "joi", "express"],
    "status": "published",
    "featured": true,
    "metadata": {
      "author": "Старший розробник",
      "source": "https://techblog.example.com",
      "readTime": 15
    }
  }'
```

#### Приклад помилки валідації статті:
```bash
curl -X POST http://localhost:3000/articles \
  -H "Authorization: Bearer admin-token" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Погано",
    "content": "Коротко",
    "category": "невідомо"
  }'

# Відповідь: "Validation Error: Title must be at least 5 characters long, Content must be at least 10 characters long, Category must be one of: technology, science, business, entertainment, sports, health"
```

## 🧪 Тестування та демонстрація

### 🚀 Нове тестування v2.0 - Cursor & Aggregation API

#### Автоматизоване тестування PowerShell:
```powershell
# Запустіть комплексний тест всіх нових endpoints
./test-cursor-aggregation.ps1
```

**Що тестується:**
- ✅ Cursor-based pagination (users + articles)
- ✅ Server-Sent Events streaming  
- ✅ User statistics aggregation
- ✅ Article analytics aggregation
- ✅ User engagement analysis
- ✅ Error handling та JSON validation

#### Інтерактивне тестування Stream API:
```bash
# Відкрийте у браузері для real-time тестування
http://localhost:3000/stream-test.html
```

**Функції тестової сторінки:**
- 🌊 Live тестування Server-Sent Events
- ⚙️ Налаштування batch size та JSON фільтрів  
- 📊 Real-time метрики (docs/sec, batches, duration)
- 🎨 Кольоровий лог з timestamps
- 🔄 Auto-reconnection та error handling

### 📝 Manual Testing Examples

#### Cursor Pagination Testing:
```bash
# Test user cursor pagination
curl "http://localhost:3000/api/mongo/users/cursor?limit=2&sortBy=createdAt&order=desc"

# Test article cursor pagination with filter
curl "http://localhost:3000/api/mongo/articles/cursor?status=published&limit=3"
```

#### Aggregation Testing:
```bash  
# Test user statistics
curl "http://localhost:3000/api/mongo/users/stats"

# Test article analytics
curl "http://localhost:3000/api/mongo/articles/stats"

# Test user engagement analysis
curl "http://localhost:3000/api/mongo/analytics/user-engagement"
```

### 🎬 Традиційні демонстрації

#### Швидка демонстрація валідації:
```bash
npm run demo
```

#### Повна демонстрація всіх можливостей:
```bash
npm run showcase
```

Повна демонстрація включає:
- 🎬 **17+ сценаріїв** різних ситуацій
- ✅ Успішні операції з користувачами та статтями  
- ❌ Різні типи помилок (автентифікація, валідація, авторизація)
- 🔄 Управління сесіями
- 🌐 Обробка 404 та неправильних маршрутів
- 🎨 Демонстрація всіх можливостей кольорового логування

### 📁 Структура проекту
```
├── src/
│   ├── server.mjs           # 🔥 Основний Express сервер (+800 рядків нового коду)
│   │                        # • Passport.js та MongoDB Atlas integration
│   │                        # • Cursor-based operations (3 endpoints)  
│   │                        # • Aggregation pipelines (3 endpoints)
│   │                        # • Server-Sent Events streaming
│   ├── validation.mjs       # Joi схеми валідації 
│   └── passport-config.mjs  # Конфігурація Passport.js та стратегії
├── views/
│   ├── index.html          # Головна сторінка
│   ├── auth/               # Шаблони автентифікації
│   │   ├── login.ejs       # Сторінка входу
│   │   ├── register.ejs    # Сторінка реєстрації
│   │   ├── protected.ejs   # Захищена область
│   │   └── admin.ejs       # Головна админ панель
│   ├── admin/              # Адміністративні шаблони
│   │   ├── users.ejs       # Управління користувачами
│   │   ├── articles.ejs    # Управління статтями
│   │   └── user-edit.ejs   # Редагування користувача
│   ├── users/              # Шаблони користувачів
│   │   ├── index.ejs       # Список користувачів
│   │   └── show.ejs        # Профіль користувача
│   └── articles/           # Шаблони статей
│       ├── index.ejs       # Список статей
│       └── show.ejs        # Перегляд статті
├── public/
│   ├── css/
│   │   └── styles.css      # Основні стилі
│   └── stream-test.html    # 🆕 Інтерактивна сторінка тестування SSE
│                           # • Real-time streaming тестування
│                           # • Live метрики та статистика
│                           # • Налаштування batch size та фільтрів
├── 🆕 test-cursor-aggregation.ps1  # Автоматизований тестовий скрипт
│                                   # • Тестування всіх 6 нових endpoints
│                                   # • Кольоровий вивід результатів
│                                   # • JSON форматування відповідей
├── 🆕 CURSOR_AGGREGATION_API.md    # Комплексна документація нової функціональності
│                                   # • API Reference з прикладами
│                                   # • Технічні деталі реалізації  
│                                   # • Performance рекомендації
├── 🆕 CHANGELOG_CURSOR_AGGREGATION.md  # Детальний changelog v2.0
│                                       # • Технічні зміни та архітектура
│                                       # • Migration guide
│                                       # • Performance improvements
│   └── css/
│       └── styles.css      # Основні стилі з responsive дизайном
├── showcase-demo.mjs       # Демонстрація можливостей
├── README.md              # Документація проекту
├── package.json           # Залежності та скрипти
└── vitest.config.js       # Конфігурація тестів
```

## 📦 Використані технології

### Основні залежності:
- **Express.js 5.1.0** - Веб-фреймворк
- **Passport.js 0.7.0** - Система автентифікації
- **Passport-local 1.0.0** - Local strategy для Passport
- **Express-session 1.18.1** - Управління сесіями
- **bcryptjs 2.4.3** - Хешування паролів
- **connect-flash 0.1.1** - Flash повідомлення
- **EJS 3.1.10** - Шаблонізатор
- **Joi 18.0.1** - Валідація даних
- **Chalk 5.6.2** - Кольорове логування
- **Mongoose 8.8.4** - ODM для MongoDB
- **MongoDB Atlas** - Хмарна база даних

### Залежності для розробки:
- **Vitest 2.2.1** - Тестування
- **Supertest 7.1.0** - Тестування HTTP-ендпоінтів
- **Nodemon 3.1.9** - Автоперезавантаження при розробці

## 🎨 Кольорове логування з Chalk

Проект використовує бібліотеку **Chalk** для красивого кольорового логування в консолі:

### Типи кольорових логів:

- 🚀 **Запуск сервера**: Красива привітальна інформація з деталями сервера
- 📡 **HTTP-запити**: Кольорові методи (GET=зелений, POST=синій, PUT=жовтий, DELETE=червоний)
- ⏱️ **Час відповіді**: Жовтий час виконання запитів
- 🔒 **Автентифікація**: Зелені успішні та червоні невдалі спроби
- ✅ **Валідація**: Зелені успішні валідації та червоні помилки з деталями
- 🔗 **Сесії**: Сині логи управління сесіями
- 👑 **Авторизація**: Різні кольори для ролей користувачів (адмін/користувач)
- ❌ **Помилки**: Червоні HTTP-помилки та рожеві серверні помилки

### Особливості логування:

- **Часові мітки**: Сірі ISO-мітки для всіх подій
- **Структуровані повідомлення**: Ієрархічна структура з символами `├─` та `└─`
- **Попередній перегляд токенів**: Безпечне відображення частин токенів
- **Деталізація помилок валідації**: Групування помилок за типами (body, params, query)
- **Graceful shutdown**: Красиві повідомлення при завершенні роботи сервера

## Обробка помилок

Реалізований глобальний обробник помилок з кольоровим логуванням:
- Логує всі помилки з кольоровими часовими мітками
- Відображає повний stack trace у development-режимі
- Приховує деталі помилок у production-середовищі
- Повертає відповідні HTTP-статуси з кольоровою індикацією

## Архітектура

Проект дотримується патерну MVC з інтегрованими middleware та сучасними принципами організації коду:

### 🏗️ **Шарована архітектура**
- **Middleware Layer** - обробляють cross-cutting concerns (логування, автентифікація, валідація)
- **Validation Layer** - централізовані Joi схеми з helper функціями
- **Controller Layer** - (вбудовані в маршрути) обробляють бізнес-логіку
- **Model Layer** - представлений in-memory структурами даних для тестування

### 🔧 **Security & Code Quality Improvements**

#### Видалені невикористані функції:
- ❌ `basicAuth()` - Замінено на Passport.js автентифікацію
- ❌ `checkArticleAccess()` - Замінено на role-based middleware  
- ❌ `sessionManagement()` - Замінено на express-session з Passport.js

#### Поточний підхід до безпеки:
- ✅ **ensureAuthenticated** - Базова автентифікація користувачів
- ✅ **ensureAdmin** - Адміністративні права для критичних операцій
- ✅ **Joi Validation** - Валідація всіх вхідних даних
- ✅ **Role-based Access** - Диференційований доступ за ролями

## 🚀 Швидкий старт

### 1. Запуск проекту
```bash
git clone <repository>
cd e-l6
npm install
npm start
```

### 2. Заповнення MongoDB тестовими даними
Відвідайте: `http://localhost:3000/mongodb/seed`

### 3. Відкрийте браузер
```
http://localhost:3000
```

### 4. Тестування MongoDB інтеграції
- **Публічні статті**: `http://localhost:3000/mongodb/published-articles`
- **Захищені дані**: потребують автентифікації

### 5. Увійдіть в систему
Використайте демо облікові записи:
- **Користувач**: `oleksandr.ivanov@example.com` / `Password123`
- **Адміністратор**: `olena.petrenko@example.com` / `Admin123`

### 6. Дослідіть функціонал
- 🏠 Головна сторінка з навігацією
- 🔐 Автентифікація та реєстрація
- 👤 Особиста захищена область
- 👑 Адміністративна панель (для admin)
- 📊 Управління користувачами та контентом
- 🍃 MongoDB Atlas інтеграція з реальними даними

## 🛠️ Розробка

### Структура коду:
- `src/server.mjs` - Основна логіка сервера
- `src/passport-config.mjs` - Налаштування автентифікації
- `src/validation.mjs` - Схеми валідації
- `views/` - EJS шаблони
- `public/` - Статичні файли

### Додавання нових функцій:
1. Створіть нові маршрути в `server.mjs`
2. Додайте схеми валідації в `validation.mjs`
3. Створіть відповідні EJS шаблони
4. Оновіть CSS стилі за потребою

## 📝 Тестування

```bash
# Запуск тестів
npm test

# Запуск demo з прикладами
npm run demo
```

## 🤝 Внесок у проект

1. Fork проекту
2. Створіть feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit зміни (`git commit -m 'Add AmazingFeature'`)
4. Push до branch (`git push origin feature/AmazingFeature`)
5. Відкрийте Pull Request

## 📄 Ліцензія

Цей проект розповсюджується під ліцензією MIT. Дивіться файл `LICENSE` для деталей.

## 👨‍💻 Автор

Розроблено як навчальний проект для демонстрації можливостей:
- Express.js з middleware
- Passport.js автентифікації
- MongoDB Atlas інтеграції з Mongoose
- Joi валідації
- EJS шаблонізації
- Responsive веб-дизайну

---

**🎯 Готово до продакшену!** Система містить всі необхідні компоненти для повнофункціонального веб-додатку з автентифікацією, авторизацією та інтеграцією з хмарною базою даних MongoDB Atlas.

// Розширена функція для статей  
withArticleAccess(baseSchema) → withAuth(baseSchema) + articlePermissions
```

### 📊 **Модульна організація валідації**
```
src/validation.mjs
├── commonSchemas    # Загальні схеми (authHeaders, pagination)
├── userSchemas      # Схеми для користувачів
├── articleSchemas   # Схеми для статей
└── export all       # Централізований експорт
```

### 🔄 **Потік обробки запитів**
```
1. Request → logRequests (глобальний middleware)
2. Request → withAuth/withArticleAccess (додавання валідації)
3. Request → validateRequest (Joi валідація)
4. Request → basicAuth/checkArticleAccess (автентифікація)
5. Request → sessionManagement (управління сесією)
6. Request → Controller (бізнес-логіка)
7. Response → Error Handler (глобальна обробка помилок)
```

### 💡 **Переваги архітектури**
- **🎯 Консистентність**: Єдиний підхід до валідації та безпеки
- **🔧 Масштабованість**: Легке додавання нових типів ресурсів
- **📈 Підтримуваність**: Модульна структура з чіткими відповідальностями
- **🛡️ Безпека**: Централізоване управління автентифікацією та авторизацією
