# MongoDB CRUD API Documentation

## Огляд

Цей API надає повний набір CRUD операцій для роботи з MongoDB колекціями `users` та `articles`. Всі ендпойнти включають валідацію даних за допомогою Joi схем.

## Базовий URL
```
http://localhost:3000/api/mongo
```

---

## 👥 USERS API

### 1. Insert One User
**POST** `/api/mongo/users/insertOne`

Створює одного нового користувача.

**Request Body:**
```json
{
  "name": "Олександр Іванов",
  "email": "oleksandr@example.com", 
  "age": 25,
  "role": "user",
  "phone": "+380501234567",
  "preferences": {
    "theme": "light",
    "language": "uk",
    "notifications": true
  }
}
```

**Response:**
```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "insertedId": "670fac123456789012345678",
    "user": { /* full user object */ }
  }
}
```

### 2. Insert Many Users
**POST** `/api/mongo/users/insertMany`

Створює багато користувачів одночасно (до 100).

**Request Body:**
```json
{
  "users": [
    {
      "name": "Користувач 1",
      "email": "user1@example.com",
      "age": 25,
      "role": "user"
    },
    {
      "name": "Користувач 2", 
      "email": "user2@example.com",
      "age": 30,
      "role": "admin"
    }
  ]
}
```

### 3. Update One User
**PUT** `/api/mongo/users/{userId}/updateOne`

Оновлює одного користувача за ID.

**Request Body:**
```json
{
  "update": {
    "name": "Новое имя",
    "age": 26,
    "preferences": {
      "theme": "dark"
    }
  },
  "options": {
    "upsert": false,
    "new": true
  }
}
```

### 4. Update Many Users
**PUT** `/api/mongo/users/updateMany`

Оновлює багато користувачів за фільтром.

**Request Body:**
```json
{
  "filter": {
    "role": "user"
  },
  "update": {
    "preferences.notifications": true
  },
  "options": {
    "upsert": false
  }
}
```

### 5. Replace One User
**PUT** `/api/mongo/users/{userId}/replaceOne`

Повністю замінює користувача (не оновлює, а замінює весь документ).

**Request Body:**
```json
{
  "name": "Нове ім'я",
  "email": "newemail@example.com",
  "age": 28,
  "role": "user",
  "preferences": {
    "theme": "light",
    "language": "uk",
    "notifications": true
  }
}
```

### 6. Delete One User
**DELETE** `/api/mongo/users/{userId}/deleteOne`

Видаляє одного користувача за ID.

### 7. Delete Many Users
**DELETE** `/api/mongo/users/deleteMany`

Видаляє багато користувачів за фільтром.

**Request Body:**
```json
{
  "filter": {
    "role": "user",
    "age": { "$lt": 18 }
  },
  "options": {
    "limit": 10
  }
}
```

### 8. Enhanced Find Users
**GET** `/api/mongo/users/find`

Розширений пошук з проекціями, фільтрами та пагінацією.

**Query Parameters:**
```
?name=Олександр
&email=example.com
&role=user
&ageMin=18
&ageMax=65
&fields=name,email,age
&exclude=preferences
&sort=createdAt
&order=desc
&page=1
&limit=10
&search=Іван
```

**Response:**
```json
{
  "success": true,
  "data": {
    "users": [/* array of users */],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "pages": 3,
      "hasMore": true
    },
    "filter": {/* applied filters */},
    "sort": {/* sort criteria */}
  }
}
```

---

## 📰 ARTICLES API

### 1. Insert One Article
**POST** `/api/mongo/articles/insertOne`

Створює одну нову статтю.

**Request Body:**
```json
{
  "title": "Заголовок статті",
  "content": "Детальний контент статті... (мінімум 50 символів)",
  "category": "технології",
  "tags": ["javascript", "mongodb", "api"],
  "status": "published",
  "featured": true,
  "metadata": {
    "author": "Автор Статті",
    "readTime": 5
  }
}
```

### 2. Insert Many Articles
**POST** `/api/mongo/articles/insertMany`

Створює багато статей одночасно (до 50).

**Request Body:**
```json
{
  "articles": [
    {
      "title": "Перша стаття",
      "content": "Контент першої статті...",
      "category": "новини", 
      "metadata": {
        "author": "Автор 1"
      }
    },
    {
      "title": "Друга стаття",
      "content": "Контент другої статті...",
      "category": "технології",
      "metadata": {
        "author": "Автор 2"
      }
    }
  ]
}
```

### 3. Update One Article
**PUT** `/api/mongo/articles/{articleId}/updateOne`

**Request Body:**
```json
{
  "update": {
    "title": "Оновлений заголовок",
    "status": "published",
    "featured": true
  },
  "options": {
    "new": true
  }
}
```

### 4. Update Many Articles
**PUT** `/api/mongo/articles/updateMany`

**Request Body:**
```json
{
  "filter": {
    "status": "draft"
  },
  "update": {
    "status": "published",
    "publishedAt": "2024-10-16T00:00:00.000Z"
  }
}
```

### 5. Replace One Article
**PUT** `/api/mongo/articles/{articleId}/replaceOne`

### 6. Delete One Article
**DELETE** `/api/mongo/articles/{articleId}/deleteOne`

### 7. Delete Many Articles  
**DELETE** `/api/mongo/articles/deleteMany`

**Request Body:**
```json
{
  "filter": {
    "status": "draft",
    "createdAt": { "$lt": "2024-01-01T00:00:00.000Z" }
  }
}
```

### 8. Enhanced Find Articles
**GET** `/api/mongo/articles/find`

**Query Parameters:**
```
?title=технології
&category=новини
&status=published
&featured=true
&author=Автор
&tags=javascript,mongodb
&publishedAfter=2024-01-01
&publishedBefore=2024-12-31
&fields=title,content,metadata
&exclude=tags
&sort=publishedAt
&order=desc
&page=1
&limit=10
&search=MongoDB
```

---

## 🔍 Приклади використання

### Створення користувача з валідацією:
```bash
curl -X POST http://localhost:3000/api/mongo/users/insertOne \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Тестовий Користувач",
    "email": "test@example.com", 
    "age": 25,
    "role": "user"
  }'
```

### Пошук статей з фільтрами:
```bash
curl "http://localhost:3000/api/mongo/articles/find?status=published&featured=true&page=1&limit=5"
```

### Масове оновлення користувачів:
```bash
curl -X PUT http://localhost:3000/api/mongo/users/updateMany \
  -H "Content-Type: application/json" \
  -d '{
    "filter": {"role": "user"},
    "update": {"preferences.notifications": true}
  }'
```

### Видалення неактивних статей:
```bash
curl -X DELETE http://localhost:3000/api/mongo/articles/deleteMany \
  -H "Content-Type: application/json" \
  -d '{
    "filter": {
      "status": "draft", 
      "createdAt": {"$lt": "2024-01-01"}
    }
  }'
```

---

## ⚙️ Валідація

Всі ендпойнти використовують Joi схеми для валідації:

- **Користувачі**: обов'язкові поля - `name`, `email`
- **Статті**: обов'язкові поля - `title`, `content`, `category`, `metadata.author`
- **Email**: має бути валідним email адресою
- **Вік**: від 18 до 120 років
- **Ролі**: тільки `user` або `admin`
- **Статус статей**: тільки `draft` або `published`

## 🚨 Обробка помилок

API повертає структуровані помилки:

```json
{
  "success": false,
  "message": "Error description",
  "error": "Technical error details"
}
```

Коди помилок:
- `400` - Помилка валідації або дублювання email
- `404` - Документ не знайдено  
- `500` - Внутрішня помилка сервера

---

## 📊 Можливості пошуку та проекції

### Проекції (вибір полів):
- `fields=name,email` - повертає тільки вказані поля
- `exclude=preferences,createdAt` - виключає вказані поля

### Фільтри:
- Текстові поля: пошук за частковим співпадінням
- Числові поля: діапазони (ageMin, ageMax)
- Дати: до/після (publishedAfter, publishedBefore)  
- Масиви: пошук за входженням (tags)

### Сортування:
- `sort=createdAt&order=desc` - за датою створення (спадання)
- `sort=name&order=asc` - за іменем (зростання)

### Пагінація:
- `page=1&limit=10` - сторінка 1, по 10 записів
- Максимальний ліміт: 100 записів на сторінку

---

## 🧪 Тестирование API

### Автоматические тесты

Для удобного тестирования всех функций API используйте готовый скрипт:

```powershell
# Запуск всех тестов
.\test-mongodb-api.ps1

# Только тесты пользователей  
.\test-mongodb-api.ps1 -users

# Только тесты статей
.\test-mongodb-api.ps1 -articles

# Очистка тестовых данных
.\test-mongodb-api.ps1 -cleanup

# Справка по использованию
.\test-mongodb-api.ps1 -help
```

### Тестовый скрипт включает:

**👥 Тесты пользователей:**
- Создание одного пользователя
- Поиск с фильтрами и проекциями
- Создание нескольких пользователей
- Обновление пользователя
- Массовое обновление

**📰 Тесты статей:**
- Создание статьи
- Поиск по тексту и статусу
- Обновление статьи
- Получение с проекцией полей

**🔍 Тесты валидации:**
- Проверка работы валидации с неверными данными

**🧹 Очистка данных:**
- Удаление всех тестовых пользователей и статей

### Быстрое тестирование через браузер

Откройте в браузере для GET запросов:
```
http://localhost:3000/api/mongo/users/find
http://localhost:3000/api/mongo/users/find?role=user&fields=name,email
http://localhost:3000/api/mongo/articles/find?status=published
```

---

Цей API надає повний контроль над MongoDB операціями з валідацією, фільтрацією та зручними відповідями.