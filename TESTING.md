# 🧪 Тестирование MongoDB CRUD API

## Быстрый старт

1. **Убедитесь, что сервер запущен:**
   ```bash
   npm start
   ```

2. **Запустите автотесты:**
   ```powershell
   .\test-mongodb-api.ps1
   ```

## Доступные команды

| Команда | Описание |
|---------|----------|
| `.\test-mongodb-api.ps1` | Запуск всех тестов |
| `.\test-mongodb-api.ps1 -users` | Только тесты пользователей |
| `.\test-mongodb-api.ps1 -articles` | Только тесты статей |
| `.\test-mongodb-api.ps1 -cleanup` | Очистка тестовых данных |
| `.\test-mongodb-api.ps1 -help` | Справка |

## Ручное тестирование

### Через браузер (GET запросы):
```
http://localhost:3000/api/mongo/users/find
http://localhost:3000/api/mongo/users/find?role=user&fields=name,email
http://localhost:3000/api/mongo/articles/find?status=published
```

### Через PowerShell (POST запросы):
```powershell
# Создание пользователя
$userData = '{"name":"Test User","email":"test@example.com","age":25,"role":"user"}'
Invoke-RestMethod -Uri "http://localhost:3000/api/mongo/users/insertOne" -Method POST -ContentType "application/json" -Body $userData

# Поиск пользователей
Invoke-RestMethod -Uri "http://localhost:3000/api/mongo/users/find?role=user" -Method GET
```

## Что тестируется

✅ **CRUD операции:**
- insertOne, insertMany
- updateOne, updateMany, replaceOne  
- deleteOne, deleteMany
- find с фильтрами и проекциями

✅ **Валидация:**
- Проверка обязательных полей
- Валидация типов данных
- Проверка форматов (email, телефон)

✅ **Фильтрация и поиск:**
- По ролям, статусам, категориям
- Текстовый поиск
- Проекция полей
- Сортировка и пагинация

## Полная документация

Смотрите `MONGODB_CRUD_API.md` для детальной документации всех ендпойнтов с примерами.