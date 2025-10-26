# Використовуємо офіційний образ Node.js LTS
FROM node:lts

# Встановлюємо робочу директорію контейнера
WORKDIR /app

# Копіюємо package.json та package-lock.json (якщо існує)
COPY package*.json ./

# Встановлюємо залежності проекту
RUN npm install

# Копіюємо всі файли проекту до контейнера
COPY . .

# Вказуємо, що додаток слухає порт 3000
EXPOSE 3000

# Визначаємо команду для запуску додатка
CMD ["node", "src/server.mjs"]