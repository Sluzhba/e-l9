# Інструкції по встановленню та запуску

## 🔧 Встановлення Docker на Windows

### Варіант 1: Docker Desktop (Рекомендований)

1. **Завантажте Docker Desktop:**
   - Перейдіть на https://www.docker.com/products/docker-desktop/
   - Натисніть "Download for Windows"
   - Завантажте Docker Desktop Installer

2. **Встановлення:**
   - Запустіть завантажений файл `Docker Desktop Installer.exe`
   - Слідуйте інструкціям встановлення
   - Перезавантажте комп'ютер після встановлення

3. **Перевірка встановлення:**
   ```powershell
   docker --version
   docker-compose --version
   ```

### Варіант 2: Встановлення через Chocolatey
```powershell
# Встановіть Chocolatey (якщо ще не встановлений)
Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))

# Встановіть Docker Desktop
choco install docker-desktop
```

### Варіант 3: Встановлення через winget
```powershell
winget install Docker.DockerDesktop
```

## 🚀 Альтернативні способи запуску (без Docker)

### Запуск з локальною MongoDB

Якщо у вас встановлена MongoDB локально:

```powershell
# 1. Запустіть MongoDB сервіс
net start MongoDB

# 2. Встановіть залежності
npm install

# 3. Запустіть додаток
npm start
# або для розробки з hot reload
npm run dev
```

### Запуск з MongoDB Atlas (Cloud)

Ваш проект вже налаштований для роботи з MongoDB Atlas. Просто запустіть:

```powershell
npm install
npm start
```

## 📋 Після встановлення Docker

Коли Docker буде встановлений, ви зможете використовувати:

### Продакшн
```powershell
docker-compose up --build
```

### Розробка
```powershell
docker-compose -f docker-compose.dev.yml up --build
```

### Запуск у фоні
```powershell
docker-compose up -d
```

### Зупинка
```powershell
docker-compose down
```

## 🔍 Перевірка статусу

```powershell
# Перевірка Docker
docker --version
docker-compose --version

# Перевірка контейнерів
docker ps

# Перевірка образів
docker images
```

## ⚠️ Можливі проблеми

1. **Віртуалізація:** Переконайтеся, що у BIOS увімкнена віртуалізація
2. **WSL2:** Docker Desktop потребує WSL2 на Windows
3. **Права адміністратора:** Запустіть PowerShell як адміністратор
4. **Антивірус:** Деякі антивіруси можуть блокувати Docker

## 🔄 Поточний статус

❌ Docker не встановлений
❌ Docker Compose не встановлений

**Рекомендація:** Встановіть Docker Desktop та перезапустіть термінал після встановлення.