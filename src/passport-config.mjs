import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import bcrypt from 'bcryptjs';
import chalk from 'chalk';

// In-memory users store з паролями (в реальному додатку це була б база даних)
const users = {
  '123': { 
    id: '123',
    name: 'Олександр Іванов',
    email: 'oleksandr.ivanov@example.com',
    password: '$2b$10$5mofL6B2bwvOh2yuWKOzVuaqd63oB9kCrCrKTE7r.mriK8p.O.vZC', // Password123
    age: 25,
    role: 'user',
    phone: '+380 (44) 123-45-67',
    preferences: {
      theme: 'light',
      language: 'uk',
      notifications: true
    },
    createdAt: new Date('2024-01-15')
  },
  '124': { 
    id: '124',
    name: 'Олена Петренко',
    email: 'olena.petrenko@example.com',
    password: '$2b$10$91Nqdb4Q6BIZhyk3oxzmF.lCqmlfYqQ1UOrfpVIRufVBy9NWiUGO2', // Admin123
    age: 32,
    role: 'admin',
    phone: '+380 (44) 987-65-43',
    preferences: {
      theme: 'dark',
      language: 'uk',
      notifications: false
    },
    createdAt: new Date('2024-02-20')
  },
  '125': { 
    id: '125',
    name: 'Михайло Сидоренко',
    email: 'mykhaylo.sydorenko@example.com',
    password: '$2b$10$eSNrnGvq50cIaNrjZCFJGO2qYW0V92qKRoK3jn8pscEX7AUPAFXMG', // MykhailoPass1
    age: 28,
    role: 'user',
    phone: '+380 (50) 555-12-34',
    preferences: {
      theme: 'light',
      language: 'uk',
      notifications: true
    },
    createdAt: new Date('2024-03-10')
  }
};

// Функція для пошуку користувача по email
function findUserByEmail(email) {
  for (let userId in users) {
    if (users[userId].email === email) {
      return users[userId];
    }
  }
  return null;
}

// Функція для пошуку користувача по ID
function findUserById(id) {
  return users[id] || null;
}

// Функція для створення нового користувача
function createUser(userData) {
  const id = Date.now().toString();
  const hashedPassword = bcrypt.hashSync(userData.password, 10);
  const newUser = {
    id,
    ...userData,
    password: hashedPassword,
    createdAt: new Date()
  };
  users[id] = newUser;
  return newUser;
}

// Налаштування локальної стратегії Passport
passport.use(new LocalStrategy({
    usernameField: 'email',
    passwordField: 'password'
  },
  async (email, password, done) => {
    const timestamp = chalk.gray(new Date().toISOString());
    
    try {
      console.log(`${timestamp} ${chalk.blue('🔐 AUTH ATTEMPT')} - ${chalk.cyan(email)}`);
      
      const user = findUserByEmail(email);
      
      if (!user) {
        console.log(`${timestamp} ${chalk.red('❌ AUTH FAIL')} - ${chalk.red('User not found:')} ${chalk.cyan(email)}`);
        return done(null, false, { message: 'Неправильний email або пароль' });
      }
      
      const isValidPassword = await bcrypt.compare(password, user.password);
      
      if (!isValidPassword) {
        console.log(`${timestamp} ${chalk.red('❌ AUTH FAIL')} - ${chalk.red('Invalid password:')} ${chalk.cyan(email)}`);
        return done(null, false, { message: 'Неправильний email або пароль' });
      }
      
      console.log(`${timestamp} ${chalk.green('✅ AUTH SUCCESS')} - ${chalk.green('User:')} ${chalk.cyan(user.name)} ${chalk.dim(`(${user.role})`)}`);
      
      // Повертаємо користувача без пароля
      const { password: _, ...userWithoutPassword } = user;
      return done(null, userWithoutPassword);
      
    } catch (error) {
      console.log(`${timestamp} ${chalk.red('🚨 AUTH ERROR')} - ${chalk.red(error.message)}`);
      return done(error);
    }
  }
));

// Серіалізація користувача в сесію
passport.serializeUser((user, done) => {
  const timestamp = chalk.gray(new Date().toISOString());
  console.log(`${timestamp} ${chalk.blue('💾 SERIALIZE')} - ${chalk.blue('User ID:')} ${chalk.cyan(user.id)}`);
  done(null, user.id);
});

// Десеріалізація користувача з сесії
passport.deserializeUser((id, done) => {
  const timestamp = chalk.gray(new Date().toISOString());
  
  try {
    const user = findUserById(id);
    
    if (!user) {
      console.log(`${timestamp} ${chalk.red('❌ DESERIALIZE')} - ${chalk.red('User not found:')} ${chalk.cyan(id)}`);
      return done(null, false);
    }
    
    console.log(`${timestamp} ${chalk.green('✅ DESERIALIZE')} - ${chalk.green('User:')} ${chalk.cyan(user.name)}`);
    
    // Повертаємо користувача без пароля
    const { password: _, ...userWithoutPassword } = user;
    done(null, userWithoutPassword);
    
  } catch (error) {
    console.log(`${timestamp} ${chalk.red('🚨 DESERIALIZE ERROR')} - ${chalk.red(error.message)}`);
    done(error);
  }
});

// Middleware для перевірки авторизації
export function ensureAuthenticated(req, res, next) {
  const timestamp = chalk.gray(new Date().toISOString());
  const method = chalk.green(req.method);
  const url = chalk.cyan(req.url);
  
  if (req.isAuthenticated()) {
    const user = chalk.cyan(req.user.name);
    const role = chalk.dim(`(${req.user.role})`);
    console.log(`${timestamp} ${chalk.green('✅ PROTECTED')} ${method} ${url} - ${chalk.green('User:')} ${user} ${role}`);
    return next();
  }
  
  console.log(`${timestamp} ${chalk.red('🔒 UNAUTHORIZED')} ${method} ${url} - ${chalk.red('Redirecting to login')}`);
  res.redirect('/login');
}

// Middleware для перевірки ролі адміністратора
export function ensureAdmin(req, res, next) {
  const timestamp = chalk.gray(new Date().toISOString());
  const method = chalk.green(req.method);
  const url = chalk.cyan(req.url);
  
  if (req.isAuthenticated() && req.user.role === 'admin') {
    const user = chalk.cyan(req.user.name);
    console.log(`${timestamp} ${chalk.yellow('👑 ADMIN ACCESS')} ${method} ${url} - ${chalk.yellow('Admin:')} ${user}`);
    return next();
  }
  
  const message = req.isAuthenticated() ? 
    `Access denied - Admin required` : 
    `Unauthorized access attempt`;
  
  console.log(`${timestamp} ${chalk.red('🚫 ACCESS DENIED')} ${method} ${url} - ${chalk.red(message)}`);
  
  if (!req.isAuthenticated()) {
    return res.redirect('/login');
  }
  
  res.status(403).json({ message: 'Доступ заборонено. Потрібні права адміністратора.' });
}

// Middleware для редиректу авторизованих користувачів
export function redirectIfAuthenticated(req, res, next) {
  const timestamp = chalk.gray(new Date().toISOString());
  
  if (req.isAuthenticated()) {
    const user = chalk.cyan(req.user.name);
    console.log(`${timestamp} ${chalk.blue('↪️  REDIRECT')} - ${chalk.blue('Already authenticated:')} ${user}`);
    return res.redirect('/protected');
  }
  
  next();
}

// Експорт функцій для роботи з користувачами
export {
  findUserByEmail,
  findUserById,
  createUser,
  users
};

export default passport;