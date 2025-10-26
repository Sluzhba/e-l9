# Docker Setup for Express App

## Передумови

### Встановлення Docker
1. **Завантажте Docker Desktop** з https://www.docker.com/products/docker-desktop/
2. **Встановіть Docker Desktop** та запустіть його
3. **Перевірте установку**:
   ```bash
   docker --version
   docker-compose --version
   ```

### Запуск Docker Desktop
⚠️ **ВАЖЛИВО**: Docker Desktop повинен бути запущений перед використанням команд docker-compose!

1. Запустіть Docker Desktop з меню "Пуск"
2. Дочекайтесь, поки Docker повністю завантажиться (іконка стане зеленою)
3. Тепер можна використовувати команди docker-compose

## ✅ Готово! Docker setup успішно налаштований

### 🎉 Що працює:

✅ **Dockerfile** - оптимізований образ Node.js  
✅ **docker-compose.yml** - продакшн конфігурація  
✅ **docker-compose.dev.yml** - розробка з hot reload  
✅ **MongoDB контейнер** - локальна база даних  
✅ **Змінні середовища** - правильно налаштовані  
✅ **Volume mapping** - синхронізація коду  
✅ **Мережа** - ізольована комунікація між сервісами  

### 🔧 Використання:

```bash
# Швидкий старт для розробки
start-docker-dev.bat

# Або через командний рядок
docker-compose -f docker-compose.dev.yml up --build
```

**Результат**: Додаток на http://localhost:3000 з локальним MongoDB!

### Dockerfile
Створено Dockerfile, який:
- Використовує образ `node:lts`
- Встановлює робочу директорію `/app`
- Копіює файли проекту до контейнера
- Встановлює залежності через `npm install`
- Відкриває порт 3000
- Запускає додаток командою `node src/server.mjs`

### Docker Compose

#### Продакшн (docker-compose.yml)
- **app**: Express додаток на порту 3000
- **mongodb**: MongoDB на порту 27017 з автентифікацією
- Налаштовані volumes для збереження даних MongoDB
- Мережа для комунікації між сервісами
- Змінна середовища `MONGODB_URI` для підключення до MongoDB

#### Розробка (docker-compose.dev.yml)
- Те ж саме, але з `NODE_ENV=development`
- Використовує `npm run dev` для hot reload
- Окремі volumes для розробки

## Команди для запуску

### Швидкий запуск (рекомендовано)
```bash
# Для продакшн
start-docker.bat

# Для розробки
start-docker-dev.bat

# Або перевірте Docker перед запуском
.\check-docker.ps1
```

### Продакшн
```bash
# Збірка та запуск
docker-compose up --build

# Запуск у фоні
docker-compose up -d

# Зупинка
docker-compose down
```

### Розробка
```bash
# Збірка та запуск для розробки
docker-compose -f docker-compose.dev.yml up --build

# Запуск у фоні
docker-compose -f docker-compose.dev.yml up -d

# Зупинка
docker-compose -f docker-compose.dev.yml down
```

### Корисні команди
```bash
# Перегляд логів
docker-compose logs app
docker-compose logs mongodb

# Підключення до контейнера
docker-compose exec app sh
docker-compose exec mongodb mongo

# Очищення volumes
docker-compose down -v

# Повна очистка
docker-compose down -v --rmi all
```

## Змінні середовища

У docker-compose.yml налаштовано:
- `MONGODB_URI=mongodb://mongodb:27017/express_app` - для продакшн
- `MONGODB_URI=mongodb://mongodb:27017/express_app_dev` - для розробки

## Volumes

- `mongodb_data` - збереження даних MongoDB (продакшн)
- `mongodb_dev_data` - збереження даних MongoDB (розробка)
- Синхронізація коду між локальною системою та контейнером для live editing

## Мережа

Створено окрему мережу `app-network` для ізоляції сервісів.

## Порти

- **3000** - Express додаток
- **27017** - MongoDB

После запуску додаток буде доступний за адресою: http://localhost:3000

## Усунення проблем

### Проблема: "unable to get image" або "docker client must be run with elevated privileges"
**Рішення**: 
1. Запустіть Docker Desktop
2. Дочекайтесь повного завантаження (зелена іконка)
3. Спробуйте знову

### Проблема: "the attribute `version` is obsolete"
**Рішення**: Це попередження можна ігнорувати. Атрибут `version` вже видалений з файлів.

### Проблема: Порт 3000 зайнятий
**Рішення**: 
```bash
# Зупиніть всі контейнери
docker-compose down

# Або змініть порт у docker-compose.yml
ports:
  - "3001:3000"  # використати порт 3001 замість 3000
```

### Проблема: MongoDB не підключається
**Рішення**:
1. Перевірте, що контейнер MongoDB запущений: `docker-compose ps`
2. Перевірте логи: `docker-compose logs mongodb`
3. Перезапустіть сервіси: `docker-compose restart`

## Альтернатива без Docker

Якщо Docker не працює, можете запустити проект звичайним способом:

```bash
# Встановіть залежності
npm install

# Запустіть MongoDB локально (потрібно встановити MongoDB)
# Або використовуйте MongoDB Atlas (як у вашому коді)

# Запустіть додаток
npm start
# або для розробки
npm run dev
```