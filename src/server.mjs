
import express from 'express';
import session from 'express-session';
import flash from 'connect-flash';
import mongoose from 'mongoose';
import passport from './passport-config.mjs';
import { userSchemas, articleSchemas, commonSchemas, authSchemas, mongoSchemas } from './validation.mjs';
import { ensureAuthenticated, ensureAdmin, redirectIfAuthenticated, createUser, findUserByEmail } from './passport-config.mjs';
import chalk from 'chalk';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://sluzhba87_db_user:QAFOKrvkECgW9C6G@test.o8se3fy.mongodb.net/?retryWrites=true&w=majority&appName=Test';

console.log(chalk.blue('🔗 MongoDB URI:'), chalk.yellow(MONGODB_URI));

mongoose.connect(MONGODB_URI)
  .then(() => {
    const isLocalMongo = MONGODB_URI.includes('mongodb://');
    const mongoType = isLocalMongo ? 'Local MongoDB' : 'MongoDB Atlas';
    console.log(chalk.green(`✅ Successfully connected to ${mongoType}`));
  })
  .catch((error) => {
    console.error(chalk.red('❌ Error connecting to MongoDB:'), error);
    process.exit(1);
  });

// MongoDB Schemas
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

// MongoDB Models
const MongoUser = mongoose.model('User', UserSchema);
const MongoArticle = mongoose.model('Article', ArticleSchema);

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Налаштування статичних файлів
app.use(express.static(path.join(__dirname, '..', 'public')));

// Налаштування шаблонізаторів
app.set('views', path.join(__dirname, '..', 'views'));
app.set('view engine', 'ejs'); // Використовуємо EJS як основний

// Налаштування PUG для сумісності
app.engine('pug', (await import('pug')).renderFile);

// Налаштування сесій
app.use(session({
  secret: 'your-super-secret-key-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // У продакшені встановіть true для HTTPS
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 години
  },
  name: 'sessionId' // Змінюємо ім'я cookie для безпеки
}));

// Ініціалізація Passport
app.use(passport.initialize());
app.use(passport.session());

// Ініціалізація flash повідомлень
app.use(flash());

// In-memory data for test existence
const users = { 
  '123': { 
    id: '123',
    name: 'Олександр Іванов',
    email: 'oleksandr.ivanov@example.com',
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

const articles = { 
  '456': { 
    id: '456',
    title: 'Вступ до сучасної веб-розробки',
    content: 'Сучасна веб-розробка представляє собою динамічно розвинуту область, яка об\'єднує безліч технологій та підходів. У цій статті ми розглянемо основні тренди та інструменти, які формують майбутнє вебу. Від React та Vue.js до серверних рішень на Node.js - кожна технологія відіграє свою важливу роль у створенні сучасних веб-додатків.',
    category: 'технології',
    tags: ['веб-розробка', 'javascript', 'frontend'],
    status: 'published',
    featured: true,
    publishedAt: new Date('2024-01-10'),
    metadata: {
      author: 'Олена Петренко',
      readTime: 8
    },
    createdAt: new Date('2024-01-08')
  },
  '457': { 
    id: '457',
    title: 'Основи роботи з базами даних',
    content: 'Бази даних є наріжним каменем будь-якого серйозного веб-додатку. У цій статті ми вивчимо різні типи баз даних: реляційні (SQL) та нереляційні (NoSQL). Розглянемо коли використовувати PostgreSQL, MySQL, MongoDB або Redis. Також торкнемося питань оптимізації запитів та проектування схем даних.',
    category: 'бази даних',
    tags: ['база даних', 'sql', 'nosql', 'mongodb'],
    status: 'published',
    featured: false,
    publishedAt: new Date('2024-02-15'),
    metadata: {
      author: 'Михайло Сидоренко',
      readTime: 12
    },
    createdAt: new Date('2024-02-10')
  },
  '458': { 
    id: '458',
    title: 'Архітектурні патерни в Node.js',
    content: 'Node.js надає розробникам гнучку платформу для створення серверних додатків. У цій статті ми розглянемо різні архітектурні патерни: MVC, MVP, MVVM, Clean Architecture. Вивчимо як правильно структурувати код, організувати шари додатку та забезпечити масштабованість проекту.',
    category: 'backend',
    tags: ['nodejs', 'архітектура', 'патерни', 'backend'],
    status: 'draft',
    featured: false,
    publishedAt: null,
    metadata: {
      author: 'Олександр Іванов',
      readTime: 15
    },
    createdAt: new Date('2024-03-01')
  }
};

// Enhanced logging middleware with chalk
function logRequests(req, res, next) {
    const timestamp = chalk.gray(new Date().toISOString());
    const method = getMethodColor(req.method);
    const url = chalk.cyan(req.url);
    const userAgent = req.get('User-Agent') ? chalk.dim(`[${req.get('User-Agent').split(' ')[0]}]`) : '';
    
    // Додаємо інформацію про користувача якщо він авторизований
    const userInfo = req.user ? chalk.blue(`[${req.user.name}]`) : chalk.gray('[Guest]');
    
    console.log(`${timestamp} ${method} ${url} ${userInfo} ${userAgent}`);
    
    // Log response when request completes
    const originalSend = res.send;
    res.send = function(data) {
        const statusColor = getStatusColor(res.statusCode);
        const responseTime = chalk.yellow(`${Date.now() - req.startTime}ms`);
        console.log(`${timestamp} ${statusColor} ${method} ${url} ${userInfo} - ${responseTime}`);
        return originalSend.call(this, data);
    };
    
    req.startTime = Date.now();
    next();
}

// Helper function to colorize HTTP methods
function getMethodColor(method) {
    const methodColors = {
        'GET': chalk.green(method),
        'POST': chalk.blue(method),
        'PUT': chalk.yellow(method),
        'DELETE': chalk.red(method),
        'PATCH': chalk.magenta(method)
    };
    return methodColors[method] || chalk.white(method);
}

// Helper function to colorize status codes
function getStatusColor(statusCode) {
    if (statusCode >= 200 && statusCode < 300) return chalk.green(statusCode);
    if (statusCode >= 300 && statusCode < 400) return chalk.yellow(statusCode);
    if (statusCode >= 400 && statusCode < 500) return chalk.red(statusCode);
    if (statusCode >= 500) return chalk.bgRed.white(statusCode);
    return chalk.white(statusCode);
}

// Невикористані middleware функції видалено для чистоти коду
// Замість них використовуються ensureAuthenticated та ensureAdmin з passport-config.mjs

// Flash messages middleware
app.use(flash());

// Middleware для передачі flash messages в templates
app.use((req, res, next) => {
    res.locals.success = req.flash('success');
    res.locals.error = req.flash('error');
    res.locals.user = req.user || null;
    next();
});

app.use(logRequests);

// Root route (only logging middleware applied globally)
app.get('/', (req, res) => {
	res.sendFile(path.join(__dirname, '..', 'views', 'index.html'));
});

// === AUTHENTICATION ROUTES ===

// Login page
app.get('/login', (req, res) => {
    res.render('auth/login', { email: '' });
});

// Login POST
app.post('/login', passport.authenticate('local', {
    successRedirect: '/protected',
    failureRedirect: '/login',
    failureFlash: true
}));

// Register page
app.get('/register', (req, res) => {
    res.render('auth/register', { 
        formData: {},
        error: req.flash('error'),
        success: req.flash('success')
    });
});

// Register POST
app.post('/register', async (req, res) => {
    try {
        // Валідація даних
        const { error } = authSchemas.register.body.validate(req.body);
        if (error) {
            req.flash('error', error.details[0].message);
            return res.render('auth/register', { 
                formData: req.body,
                error: req.flash('error'),
                success: []
            });
        }

        const { name, email, password } = req.body;
        
        // Перевіряємо чи користувач уже існує
        const existingUser = await findUserByEmail(email);
        if (existingUser) {
            req.flash('error', 'Користувач з таким email вже існує');
            return res.render('auth/register', { 
                formData: req.body,
                error: req.flash('error'),
                success: []
            });
        }

        // Створюємо нового користувача
        const user = await createUser({ name, email, password, role: 'user' });
        
        req.flash('success', 'Реєстрація успішна! Тепер ви можете увійти.');
        res.redirect('/login');
    } catch (error) {
        console.error('Помилка реєстрації:', error);
        req.flash('error', 'Помилка сервера. Спробуйте пізніше.');
        return res.render('auth/register', { 
            formData: req.body || {},
            error: req.flash('error'),
            success: []
        });
    }
});

// Logout
app.post('/logout', (req, res) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }
        req.flash('success', 'Ви успішно вийшли з системи');
        res.redirect('/');
    });
});

// Protected route
app.get('/protected', ensureAuthenticated, (req, res) => {
    res.render('auth/protected', { user: req.user });
});

// === PROTECTED USER ROUTES ===

// Protected users routes (require authentication)
app.get('/users', ensureAuthenticated, (req, res) => {
    const usersList = Object.values(users);
    res.render('users/index.pug', { 
        users: usersList,
        query: req.query
    });
});

app.get('/users/:userId', ensureAuthenticated, (req, res) => {
    const { userId } = req.params;
    if (!users[userId]) {
        return res.status(404).render('users/show.pug', { user: null });
    }
    res.render('users/show.pug', { user: users[userId] });
});

// === PROTECTED ARTICLE ROUTES ===

// Protected articles routes (require authentication)
app.get('/articles', ensureAuthenticated, (req, res) => {
    const articlesList = Object.values(articles);
    res.render('articles/index.ejs', { 
        articles: articlesList,
        query: req.query
    });
});

app.get('/articles/:articleId', ensureAuthenticated, (req, res) => {
    const { articleId } = req.params;
    if (!articles[articleId]) {
        return res.status(404).render('articles/show.ejs', { article: null });
    }
    res.render('articles/show.ejs', { article: articles[articleId] });
});

// === ADMIN ROUTES ===

// Admin dashboard
app.get('/admin', ensureAuthenticated, ensureAdmin, (req, res) => {
    const usersList = Object.values(users);
    const articlesList = Object.values(articles);
    res.render('auth/admin', { 
        users: usersList, 
        articles: articlesList,
        user: req.user 
    });
});

// Admin users management
app.get('/admin/users', ensureAuthenticated, ensureAdmin, (req, res) => {
    const usersList = Object.values(users);
    res.render('admin/users', { 
        users: usersList,
        currentUser: req.user,
        query: req.query
    });
});

// Admin articles management
app.get('/admin/articles', ensureAuthenticated, ensureAdmin, (req, res) => {
    const articlesList = Object.values(articles);
    res.render('admin/articles', { 
        articles: articlesList,
        currentUser: req.user,
        query: req.query
    });
});

// Admin user edit
app.get('/admin/users/:userId/edit', ensureAuthenticated, ensureAdmin, (req, res) => {
    const { userId } = req.params;
    const userToEdit = users[userId];
    if (!userToEdit) {
        req.flash('error', 'Користувача не знайдено');
        return res.redirect('/admin/users');
    }
    res.render('admin/user-edit', { 
        userToEdit,
        user: req.user
    });
});

// Admin user update
app.post('/admin/users/:userId', ensureAuthenticated, ensureAdmin, (req, res) => {
    const { userId } = req.params;
    const { name, email, role } = req.body;
    
    if (!users[userId]) {
        req.flash('error', 'Користувача не знайдено');
        return res.redirect('/admin/users');
    }
    
    // Update user data
    users[userId] = {
        ...users[userId],
        name,
        email,
        role
    };
    
    req.flash('success', 'Користувача успішно оновлено');
    res.redirect('/admin/users');
});

// Admin user delete
app.post('/admin/users/:userId/delete', ensureAuthenticated, ensureAdmin, (req, res) => {
    const { userId } = req.params;
    
    if (!users[userId]) {
        req.flash('error', 'Користувача не знайдено');
        return res.redirect('/admin/users');
    }
    
    delete users[userId];
    req.flash('success', 'Користувача успішно видалено');
    res.redirect('/admin/users');
});

// === DEMO ROUTES (NO AUTHENTICATION) ===

// Тестові маршрути без автентифікації для демонстрації
app.get('/demo/users', (req, res) => {
	const usersList = Object.values(users);
	res.render('users/index.ejs', { 
		users: usersList,
		query: req.query
	});
});

app.get('/demo/users/:userId', (req, res) => {
	const { userId } = req.params;
	if (!users[userId]) {
		return res.status(404).render('users/show.ejs', { user: null });
	}
	res.render('users/show.ejs', { user: users[userId] });
});

app.get('/demo/articles', (req, res) => {
	const articlesList = Object.values(articles);
	res.render('articles/index.ejs', { 
		articles: articlesList,
		query: req.query
	});
});

app.get('/demo/articles/:articleId', (req, res) => {
	const { articleId } = req.params;
	if (!articles[articleId]) {
		return res.status(404).render('articles/show.ejs', { article: null });
	}
	res.render('articles/show.ejs', { article: articles[articleId] });
});

// === MONGODB ROUTES ===

// MongoDB users routes - read data from MongoDB Atlas
app.get('/mongodb/users', ensureAuthenticated, async (req, res) => {
    try {
        console.log(chalk.blue('📡 Fetching users from MongoDB Atlas...'));
        const mongoUsers = await MongoUser.find().sort({ createdAt: -1 });
        console.log(chalk.green(`✅ Found ${mongoUsers.length} users in MongoDB`));
        
        res.render('users/index.ejs', { 
            users: mongoUsers,
            query: req.query,
            source: 'MongoDB Atlas'
        });
    } catch (error) {
        console.error(chalk.red('❌ Error fetching users from MongoDB:'), error);
        res.status(500).render('users/index.ejs', { 
            users: [],
            query: req.query,
            error: 'Помилка при отриманні даних з MongoDB: ' + error.message,
            source: 'MongoDB Atlas'
        });
    }
});

// MongoDB single user route
app.get('/mongodb/users/:userId', ensureAuthenticated, async (req, res) => {
    try {
        const { userId } = req.params;
        console.log(chalk.blue(`📡 Fetching user ${userId} from MongoDB Atlas...`));
        const mongoUser = await MongoUser.findById(userId);
        
        if (!mongoUser) {
            console.log(chalk.yellow(`⚠️ User ${userId} not found in MongoDB`));
            return res.status(404).render('users/show.ejs', { 
                user: null,
                source: 'MongoDB Atlas'
            });
        }
        
        console.log(chalk.green(`✅ Found user ${mongoUser.name} in MongoDB`));
        res.render('users/show.ejs', { 
            user: mongoUser,
            source: 'MongoDB Atlas'
        });
    } catch (error) {
        console.error(chalk.red('❌ Error fetching user from MongoDB:'), error);
        res.status(500).render('users/show.ejs', { 
            user: null,
            error: 'Помилка при отриманні користувача з MongoDB: ' + error.message,
            source: 'MongoDB Atlas'
        });
    }
});

// MongoDB articles routes - read data from MongoDB Atlas
app.get('/mongodb/articles', ensureAuthenticated, async (req, res) => {
    try {
        console.log(chalk.blue('📡 Fetching articles from MongoDB Atlas...'));
        const mongoArticles = await MongoArticle.find().sort({ createdAt: -1 });
        console.log(chalk.green(`✅ Found ${mongoArticles.length} articles in MongoDB`));
        
        res.render('articles/index.ejs', { 
            articles: mongoArticles,
            query: req.query,
            source: 'MongoDB Atlas'
        });
    } catch (error) {
        console.error(chalk.red('❌ Error fetching articles from MongoDB:'), error);
        res.status(500).render('articles/index.ejs', { 
            articles: [],
            query: req.query,
            error: 'Помилка при отриманні статей з MongoDB: ' + error.message,
            source: 'MongoDB Atlas'
        });
    }
});

// MongoDB single article route
app.get('/mongodb/articles/:articleId', ensureAuthenticated, async (req, res) => {
    try {
        const { articleId } = req.params;
        console.log(chalk.blue(`📡 Fetching article ${articleId} from MongoDB Atlas...`));
        const mongoArticle = await MongoArticle.findById(articleId);
        
        if (!mongoArticle) {
            console.log(chalk.yellow(`⚠️ Article ${articleId} not found in MongoDB`));
            return res.status(404).render('articles/show.ejs', { 
                article: null,
                source: 'MongoDB Atlas'
            });
        }
        
        console.log(chalk.green(`✅ Found article "${mongoArticle.title}" in MongoDB`));
        res.render('articles/show.ejs', { 
            article: mongoArticle,
            source: 'MongoDB Atlas'
        });
    } catch (error) {
        console.error(chalk.red('❌ Error fetching article from MongoDB:'), error);
        res.status(500).render('articles/show.ejs', { 
            article: null,
            error: 'Помилка при отриманні статті з MongoDB: ' + error.message,
            source: 'MongoDB Atlas'
        });
    }
});

// MongoDB published articles route (public route for demonstration)
app.get('/mongodb/published-articles', async (req, res) => {
    try {
        console.log(chalk.blue('📡 Fetching published articles from MongoDB Atlas...'));
        const publishedArticles = await MongoArticle.find({ status: 'published' }).sort({ publishedAt: -1 });
        console.log(chalk.green(`✅ Found ${publishedArticles.length} published articles in MongoDB`));
        
        res.render('articles/index.ejs', { 
            articles: publishedArticles,
            query: req.query,
            source: 'MongoDB Atlas (Published Only)'
        });
    } catch (error) {
        console.error(chalk.red('❌ Error fetching published articles from MongoDB:'), error);
        res.status(500).render('articles/index.ejs', { 
            articles: [],
            query: req.query,
            error: 'Помилка при отриманні опублікованих статей з MongoDB: ' + error.message,
            source: 'MongoDB Atlas'
        });
    }
});

// MongoDB data seeding route (for testing purposes)
app.get('/mongodb/seed', async (req, res) => {
    try {
        console.log(chalk.blue('🌱 Seeding MongoDB with sample data...'));
        
        // Clear existing data
        await MongoUser.deleteMany({});
        await MongoArticle.deleteMany({});
        
        // Seed users
        const sampleUsers = [
            {
                name: 'Олександр Іванов',
                email: 'oleksandr.ivanov@example.com',
                age: 25,
                role: 'user',
                phone: '+380 (44) 123-45-67',
                preferences: {
                    theme: 'light',
                    language: 'uk',
                    notifications: true
                }
            },
            {
                name: 'Олена Петренко',
                email: 'olena.petrenko@example.com',
                age: 32,
                role: 'admin',
                phone: '+380 (44) 987-65-43',
                preferences: {
                    theme: 'dark',
                    language: 'uk',
                    notifications: false
                }
            },
            {
                name: 'Михайло Сидоренко',
                email: 'mykhaylo.sydorenko@example.com',
                age: 28,
                role: 'user',
                phone: '+380 (50) 555-12-34',
                preferences: {
                    theme: 'light',
                    language: 'uk',
                    notifications: true
                }
            }
        ];
        
        const createdUsers = await MongoUser.insertMany(sampleUsers);
        console.log(chalk.green(`✅ Created ${createdUsers.length} users in MongoDB`));
        
        // Seed articles
        const sampleArticles = [
            {
                title: 'Вступ до сучасної веб-розробки',
                content: 'Сучасна веб-розробка представляє собою динамічно розвинуту область, яка об\'єднує безліч технологій та підходів. У цій статті ми розглянемо основні тренди та інструменти, які формують майбутнє вебу. Від React та Vue.js до серверних рішень на Node.js - кожна технологія відіграє свою важливу роль у створенні сучасних веб-додатків.',
                category: 'технології',
                tags: ['веб-розробка', 'javascript', 'frontend'],
                status: 'published',
                featured: true,
                publishedAt: new Date('2024-01-10'),
                metadata: {
                    author: 'Олена Петренко',
                    readTime: 8
                }
            },
            {
                title: 'Основи роботи з базами даних',
                content: 'Бази даних є наріжним каменем будь-якого серйозного веб-додатку. У цій статті ми вивчимо різні типи баз даних: реляційні (SQL) та нереляційні (NoSQL). Розглянемо коли використовувати PostgreSQL, MySQL, MongoDB або Redis. Також торкнемося питань оптимізації запитів та проектування схем даних.',
                category: 'бази даних',
                tags: ['база даних', 'sql', 'nosql', 'mongodb'],
                status: 'published',
                featured: false,
                publishedAt: new Date('2024-02-15'),
                metadata: {
                    author: 'Михайло Сидоренко',
                    readTime: 12
                }
            },
            {
                title: 'Архітектурні патерни в Node.js',
                content: 'Node.js надає розробникам гнучку платформу для створення серверних додатків. У цій статті ми розглянемо різні архітектурні патерни: MVC, MVP, MVVM, Clean Architecture. Вивчимо як правильно структурувати код, організувати шари додатку та забезпечити масштабованість проекту.',
                category: 'backend',
                tags: ['nodejs', 'архітектура', 'патерни', 'backend'],
                status: 'draft',
                featured: false,
                publishedAt: null,
                metadata: {
                    author: 'Олександр Іванов',
                    readTime: 15
                }
            }
        ];
        
        const createdArticles = await MongoArticle.insertMany(sampleArticles);
        console.log(chalk.green(`✅ Created ${createdArticles.length} articles in MongoDB`));
        
        res.json({
            success: true,
            message: 'MongoDB seeded successfully!',
            data: {
                users: createdUsers.length,
                articles: createdArticles.length
            }
        });
        
    } catch (error) {
        console.error(chalk.red('❌ Error seeding MongoDB:'), error);
        res.status(500).json({
            success: false,
            error: 'Помилка при заповненні бази даних: ' + error.message
        });
    }
});

// Enhanced validation middleware with chalk logging
function validateRequest(schema) {
    return (req, res, next) => {
        const timestamp = chalk.gray(new Date().toISOString());
        const method = getMethodColor(req.method);
        const url = chalk.cyan(req.url);
        
        const validationPromises = [];
        
        // Validate different parts of the request
        if (schema.body) {
            validationPromises.push(
                schema.body.validateAsync(req.body, { abortEarly: false })
                    .catch(err => ({ type: 'body', error: err }))
            );
        }
        
        if (schema.params) {
            validationPromises.push(
                schema.params.validateAsync(req.params, { abortEarly: false })
                    .catch(err => ({ type: 'params', error: err }))
            );
        }
        
        if (schema.query) {
            validationPromises.push(
                schema.query.validateAsync(req.query, { abortEarly: false })
                    .catch(err => ({ type: 'query', error: err }))
            );
        }
        
        if (schema.headers) {
            validationPromises.push(
                schema.headers.validateAsync(req.headers, { abortEarly: false })
                    .catch(err => ({ type: 'headers', error: err }))
            );
        }
        
        Promise.all(validationPromises)
            .then(results => {
                const errors = results.filter(result => result && result.error);
                
                if (errors.length > 0) {
                    const errorMessages = [];
                    const errorsByType = {};
                    
                    errors.forEach(({ type, error }) => {
                        if (error.isJoi) {
                            errorsByType[type] = error.details.length;
                            error.details.forEach(detail => {
                                errorMessages.push(detail.message);
                            });
                        }
                    });
                    
                    // Log validation errors with colors
                    const errorSummary = Object.entries(errorsByType)
                        .map(([type, count]) => `${type}: ${count}`)
                        .join(', ');
                    
                    console.log(`${timestamp} ${chalk.red('❌ VALIDATION')} ${method} ${url} - ${chalk.red(`Errors (${errorSummary})`)}`);
                    console.log(`${timestamp} ${chalk.dim('   └─')} ${chalk.red(errorMessages.join('; '))}`);
                    
                    return res.status(400).send(`Validation Error: ${errorMessages.join(', ')}`);
                }
                
                // Log successful validation
                const validatedParts = Object.keys(schema).join(', ');
                console.log(`${timestamp} ${chalk.green('✅ VALIDATION')} ${method} ${url} - ${chalk.green(`OK (${validatedParts})`)}`);
                
                next();
            })
            .catch(next);
    };
}

// ============================
// MONGODB CRUD OPERATIONS API
// ============================

// ============ USERS CRUD ============

// MongoDB Users - Insert One
app.post('/api/mongo/users/insertOne', 
	ensureAuthenticated,
	validateRequest(mongoSchemas.users.insertOne), 
	async (req, res) => {
		try {
			const userData = req.body;
			const newUser = new MongoUser(userData);
			const savedUser = await newUser.save();
			
			res.status(201).json({
				success: true,
				message: 'User created successfully',
				data: {
					insertedId: savedUser._id,
					user: savedUser
				}
			});
		} catch (error) {
			console.error('Error inserting user:', error);
			if (error.code === 11000) {
				return res.status(400).json({
					success: false,
					message: 'Email already exists'
				});
			}
			res.status(500).json({
				success: false,
				message: 'Error creating user',
				error: error.message
			});
		}
	}
);

// MongoDB Users - Insert Many
app.post('/api/mongo/users/insertMany', 
	ensureAdmin,
	validateRequest(mongoSchemas.users.insertMany), 
	async (req, res) => {
		try {
			const { users } = req.body;
			const insertedUsers = await MongoUser.insertMany(users, { ordered: false });
			
			res.status(201).json({
				success: true,
				message: `${insertedUsers.length} users created successfully`,
				data: {
					insertedCount: insertedUsers.length,
					insertedIds: insertedUsers.map(user => user._id),
					users: insertedUsers
				}
			});
		} catch (error) {
			console.error('Error inserting users:', error);
			if (error.code === 11000) {
				return res.status(400).json({
					success: false,
					message: 'One or more emails already exist',
					insertedCount: error.result ? error.result.insertedCount : 0
				});
			}
			res.status(500).json({
				success: false,
				message: 'Error creating users',
				error: error.message
			});
		}
	}
);

// MongoDB Users - Update One
app.put('/api/mongo/users/:userId/updateOne', 
	ensureAuthenticated,
	validateRequest(mongoSchemas.users.updateOne), 
	async (req, res) => {
		try {
			const { userId } = req.params;
			const { update, options = {} } = req.body;
			
			const result = await MongoUser.updateOne(
				{ _id: userId }, 
				{ $set: { ...update, updatedAt: new Date() } },
				options
			);
			
			if (result.matchedCount === 0) {
				return res.status(404).json({
					success: false,
					message: 'User not found'
				});
			}
			
			// Get updated user if requested
			let updatedUser = null;
			if (options.new !== false) {
				updatedUser = await MongoUser.findById(userId);
			}
			
			res.json({
				success: true,
				message: 'User updated successfully',
				data: {
					matchedCount: result.matchedCount,
					modifiedCount: result.modifiedCount,
					upsertedId: result.upsertedId,
					user: updatedUser
				}
			});
		} catch (error) {
			console.error('Error updating user:', error);
			res.status(500).json({
				success: false,
				message: 'Error updating user',
				error: error.message
			});
		}
	}
);

// MongoDB Users - Update Many
app.put('/api/mongo/users/updateMany', 
	ensureAdmin,
	validateRequest(mongoSchemas.users.updateMany), 
	async (req, res) => {
		try {
			const { filter, update, options = {} } = req.body;
			
			const result = await MongoUser.updateMany(
				filter, 
				{ $set: { ...update, updatedAt: new Date() } },
				options
			);
			
			res.json({
				success: true,
				message: `${result.modifiedCount} users updated successfully`,
				data: {
					matchedCount: result.matchedCount,
					modifiedCount: result.modifiedCount,
					upsertedId: result.upsertedId
				}
			});
		} catch (error) {
			console.error('Error updating users:', error);
			res.status(500).json({
				success: false,
				message: 'Error updating users',
				error: error.message
			});
		}
	}
);

// MongoDB Users - Replace One
app.put('/api/mongo/users/:userId/replaceOne', 
	ensureAdmin,
	validateRequest(mongoSchemas.users.replaceOne), 
	async (req, res) => {
		try {
			const { userId } = req.params;
			const replacementData = {
				...req.body,
				updatedAt: new Date()
			};
			
			const result = await MongoUser.replaceOne(
				{ _id: userId }, 
				replacementData
			);
			
			if (result.matchedCount === 0) {
				return res.status(404).json({
					success: false,
					message: 'User not found'
				});
			}
			
			const replacedUser = await MongoUser.findById(userId);
			
			res.json({
				success: true,
				message: 'User replaced successfully',
				data: {
					matchedCount: result.matchedCount,
					modifiedCount: result.modifiedCount,
					user: replacedUser
				}
			});
		} catch (error) {
			console.error('Error replacing user:', error);
			res.status(500).json({
				success: false,
				message: 'Error replacing user',
				error: error.message
			});
		}
	}
);

// MongoDB Users - Delete One
app.delete('/api/mongo/users/:userId/deleteOne', 
	ensureAdmin,
	validateRequest(mongoSchemas.users.deleteOne), 
	async (req, res) => {
		try {
			const { userId } = req.params;
			
			const result = await MongoUser.deleteOne({ _id: userId });
			
			if (result.deletedCount === 0) {
				return res.status(404).json({
					success: false,
					message: 'User not found'
				});
			}
			
			res.json({
				success: true,
				message: 'User deleted successfully',
				data: {
					deletedCount: result.deletedCount
				}
			});
		} catch (error) {
			console.error('Error deleting user:', error);
			res.status(500).json({
				success: false,
				message: 'Error deleting user',
				error: error.message
			});
		}
	}
);

// MongoDB Users - Delete Many
app.delete('/api/mongo/users/deleteMany', 
	ensureAdmin,
	validateRequest(mongoSchemas.users.deleteMany), 
	async (req, res) => {
		try {
			const { filter, options = {} } = req.body;
			
			const result = await MongoUser.deleteMany(filter, options);
			
			res.json({
				success: true,
				message: `${result.deletedCount} users deleted successfully`,
				data: {
					deletedCount: result.deletedCount
				}
			});
		} catch (error) {
			console.error('Error deleting users:', error);
			res.status(500).json({
				success: false,
				message: 'Error deleting users',
				error: error.message
			});
		}
	}
);

// MongoDB Users - Enhanced Find with projections
app.get('/api/mongo/users/find', 
	ensureAuthenticated,
	validateRequest(mongoSchemas.users.find), 
	async (req, res) => {
		try {
			const { 
				name, email, role, ageMin, ageMax, 
				fields, exclude, 
				sort, order, 
				page, limit, 
				search 
			} = req.query;
			
			// Build filter object
			const filter = {};
			if (name) filter.name = new RegExp(name, 'i');
			if (email) filter.email = new RegExp(email, 'i');
			if (role) filter.role = role;
			if (ageMin || ageMax) {
				filter.age = {};
				if (ageMin) filter.age.$gte = parseInt(ageMin);
				if (ageMax) filter.age.$lte = parseInt(ageMax);
			}
			
			// Search functionality
			if (search) {
				filter.$or = [
					{ name: new RegExp(search, 'i') },
					{ email: new RegExp(search, 'i') }
				];
			}
			
			// Build projection object
			let projection = {};
			if (fields) {
				const fieldsArray = fields.split(',');
				fieldsArray.forEach(field => {
					projection[field.trim()] = 1;
				});
			}
			if (exclude) {
				const excludeArray = exclude.split(',');
				excludeArray.forEach(field => {
					projection[field.trim()] = 0;
				});
			}
			
			// Build sort object
			const sortObj = {};
			sortObj[sort] = order === 'asc' ? 1 : -1;
			
			// Execute query with pagination
			const skip = (page - 1) * limit;
			
			const [users, total] = await Promise.all([
				MongoUser.find(filter, projection)
					.sort(sortObj)
					.skip(skip)
					.limit(parseInt(limit)),
				MongoUser.countDocuments(filter)
			]);
			
			res.json({
				success: true,
				data: {
					users,
					pagination: {
						page: parseInt(page),
						limit: parseInt(limit),
						total,
						pages: Math.ceil(total / limit),
						hasMore: skip + users.length < total
					},
					filter: filter,
					sort: sortObj
				}
			});
		} catch (error) {
			console.error('Error finding users:', error);
			res.status(500).json({
				success: false,
				message: 'Error finding users',
				error: error.message
			});
		}
	}
);

// ============ ARTICLES CRUD ============

// MongoDB Articles - Insert One
app.post('/api/mongo/articles/insertOne', 
	ensureAuthenticated,
	validateRequest(mongoSchemas.articles.insertOne), 
	async (req, res) => {
		try {
			const articleData = req.body;
			const newArticle = new MongoArticle(articleData);
			const savedArticle = await newArticle.save();
			
			res.status(201).json({
				success: true,
				message: 'Article created successfully',
				data: {
					insertedId: savedArticle._id,
					article: savedArticle
				}
			});
		} catch (error) {
			console.error('Error inserting article:', error);
			res.status(500).json({
				success: false,
				message: 'Error creating article',
				error: error.message
			});
		}
	}
);

// MongoDB Articles - Insert Many
app.post('/api/mongo/articles/insertMany', 
	ensureAdmin,
	validateRequest(mongoSchemas.articles.insertMany), 
	async (req, res) => {
		try {
			const { articles } = req.body;
			const insertedArticles = await MongoArticle.insertMany(articles, { ordered: false });
			
			res.status(201).json({
				success: true,
				message: `${insertedArticles.length} articles created successfully`,
				data: {
					insertedCount: insertedArticles.length,
					insertedIds: insertedArticles.map(article => article._id),
					articles: insertedArticles
				}
			});
		} catch (error) {
			console.error('Error inserting articles:', error);
			res.status(500).json({
				success: false,
				message: 'Error creating articles',
				error: error.message
			});
		}
	}
);

// MongoDB Articles - Update One
app.put('/api/mongo/articles/:articleId/updateOne', 
	ensureAuthenticated,
	validateRequest(mongoSchemas.articles.updateOne), 
	async (req, res) => {
		try {
			const { articleId } = req.params;
			const { update, options = {} } = req.body;
			
			// Handle status changes
			if (update.status === 'published' && !update.publishedAt) {
				update.publishedAt = new Date();
			}
			
			const result = await MongoArticle.updateOne(
				{ _id: articleId }, 
				{ $set: { ...update, updatedAt: new Date() } },
				options
			);
			
			if (result.matchedCount === 0) {
				return res.status(404).json({
					success: false,
					message: 'Article not found'
				});
			}
			
			// Get updated article if requested
			let updatedArticle = null;
			if (options.new !== false) {
				updatedArticle = await MongoArticle.findById(articleId);
			}
			
			res.json({
				success: true,
				message: 'Article updated successfully',
				data: {
					matchedCount: result.matchedCount,
					modifiedCount: result.modifiedCount,
					upsertedId: result.upsertedId,
					article: updatedArticle
				}
			});
		} catch (error) {
			console.error('Error updating article:', error);
			res.status(500).json({
				success: false,
				message: 'Error updating article',
				error: error.message
			});
		}
	}
);

// MongoDB Articles - Update Many
app.put('/api/mongo/articles/updateMany', 
	ensureAdmin,
	validateRequest(mongoSchemas.articles.updateMany), 
	async (req, res) => {
		try {
			const { filter, update, options = {} } = req.body;
			
			const result = await MongoArticle.updateMany(
				filter, 
				{ $set: { ...update, updatedAt: new Date() } },
				options
			);
			
			res.json({
				success: true,
				message: `${result.modifiedCount} articles updated successfully`,
				data: {
					matchedCount: result.matchedCount,
					modifiedCount: result.modifiedCount,
					upsertedId: result.upsertedId
				}
			});
		} catch (error) {
			console.error('Error updating articles:', error);
			res.status(500).json({
				success: false,
				message: 'Error updating articles',
				error: error.message
			});
		}
	}
);

// MongoDB Articles - Replace One
app.put('/api/mongo/articles/:articleId/replaceOne', 
	ensureAdmin,
	validateRequest(mongoSchemas.articles.replaceOne), 
	async (req, res) => {
		try {
			const { articleId } = req.params;
			const replacementData = {
				...req.body,
				updatedAt: new Date()
			};
			
			// Handle publishedAt for published articles
			if (replacementData.status === 'published' && !replacementData.publishedAt) {
				replacementData.publishedAt = new Date();
			}
			
			const result = await MongoArticle.replaceOne(
				{ _id: articleId }, 
				replacementData
			);
			
			if (result.matchedCount === 0) {
				return res.status(404).json({
					success: false,
					message: 'Article not found'
				});
			}
			
			const replacedArticle = await MongoArticle.findById(articleId);
			
			res.json({
				success: true,
				message: 'Article replaced successfully',
				data: {
					matchedCount: result.matchedCount,
					modifiedCount: result.modifiedCount,
					article: replacedArticle
				}
			});
		} catch (error) {
			console.error('Error replacing article:', error);
			res.status(500).json({
				success: false,
				message: 'Error replacing article',
				error: error.message
			});
		}
	}
);

// MongoDB Articles - Delete One
app.delete('/api/mongo/articles/:articleId/deleteOne', 
	ensureAdmin,
	validateRequest(mongoSchemas.articles.deleteOne), 
	async (req, res) => {
		try {
			const { articleId } = req.params;
			
			const result = await MongoArticle.deleteOne({ _id: articleId });
			
			if (result.deletedCount === 0) {
				return res.status(404).json({
					success: false,
					message: 'Article not found'
				});
			}
			
			res.json({
				success: true,
				message: 'Article deleted successfully',
				data: {
					deletedCount: result.deletedCount
				}
			});
		} catch (error) {
			console.error('Error deleting article:', error);
			res.status(500).json({
				success: false,
				message: 'Error deleting article',
				error: error.message
			});
		}
	}
);

// MongoDB Articles - Delete Many
app.delete('/api/mongo/articles/deleteMany', 
	ensureAdmin,
	validateRequest(mongoSchemas.articles.deleteMany), 
	async (req, res) => {
		try {
			const { filter, options = {} } = req.body;
			
			const result = await MongoArticle.deleteMany(filter, options);
			
			res.json({
				success: true,
				message: `${result.deletedCount} articles deleted successfully`,
				data: {
					deletedCount: result.deletedCount
				}
			});
		} catch (error) {
			console.error('Error deleting articles:', error);
			res.status(500).json({
				success: false,
				message: 'Error deleting articles',
				error: error.message
			});
		}
	}
);

// MongoDB Articles - Enhanced Find with projections
app.get('/api/mongo/articles/find', 
	ensureAuthenticated,
	validateRequest(mongoSchemas.articles.find), 
	async (req, res) => {
		try {
			const { 
				title, category, status, featured, author, tags,
				publishedAfter, publishedBefore,
				fields, exclude, 
				sort, order, 
				page, limit, 
				search 
			} = req.query;
			
			// Build filter object
			const filter = {};
			if (title) filter.title = new RegExp(title, 'i');
			if (category) filter.category = new RegExp(category, 'i');
			if (status) filter.status = status;
			if (featured !== undefined) filter.featured = featured === 'true';
			if (author) filter['metadata.author'] = new RegExp(author, 'i');
			
			// Tags filter
			if (tags) {
				const tagsArray = tags.split(',').map(tag => tag.trim());
				filter.tags = { $in: tagsArray };
			}
			
			// Date filters
			if (publishedAfter || publishedBefore) {
				filter.publishedAt = {};
				if (publishedAfter) filter.publishedAt.$gte = new Date(publishedAfter);
				if (publishedBefore) filter.publishedAt.$lte = new Date(publishedBefore);
			}
			
			// Search functionality
			if (search) {
				filter.$or = [
					{ title: new RegExp(search, 'i') },
					{ content: new RegExp(search, 'i') },
					{ category: new RegExp(search, 'i') },
					{ 'metadata.author': new RegExp(search, 'i') }
				];
			}
			
			// Build projection object
			let projection = {};
			if (fields) {
				const fieldsArray = fields.split(',');
				fieldsArray.forEach(field => {
					projection[field.trim()] = 1;
				});
			}
			if (exclude) {
				const excludeArray = exclude.split(',');
				excludeArray.forEach(field => {
					projection[field.trim()] = 0;
				});
			}
			
			// Build sort object
			const sortObj = {};
			sortObj[sort] = order === 'asc' ? 1 : -1;
			
			// Execute query with pagination
			const skip = (page - 1) * limit;
			
			const [articles, total] = await Promise.all([
				MongoArticle.find(filter, projection)
					.sort(sortObj)
					.skip(skip)
					.limit(parseInt(limit)),
				MongoArticle.countDocuments(filter)
			]);
			
			res.json({
				success: true,
				data: {
					articles,
					pagination: {
						page: parseInt(page),
						limit: parseInt(limit),
						total,
						pages: Math.ceil(total / limit),
						hasMore: skip + articles.length < total
					},
					filter: filter,
					sort: sortObj
				}
			});
		} catch (error) {
			console.error('Error finding articles:', error);
			res.status(500).json({
				success: false,
				message: 'Error finding articles',
				error: error.message
			});
		}
	}
);

// ============================
// CURSOR-BASED OPERATIONS 
// ============================

// Cursor-based pagination for users
app.get('/api/mongo/users/cursor', ensureAuthenticated, async (req, res) => {
	try {
		const { cursor: cursorValue, limit = 10, sortBy = 'createdAt', order = 'desc' } = req.query;
		
		console.log(chalk.blue('🔄 Processing cursor-based user query'));
		
		// Build filter for cursor
		let filter = {};
		if (cursorValue) {
			// Use cursor to get documents after/before a specific point
			const sortOrder = order === 'desc' ? -1 : 1;
			const operator = sortOrder === -1 ? '$lt' : '$gt';
			
			try {
				// Try to parse cursor as ObjectId or Date
				let parsedCursorValue;
				if (sortBy === 'createdAt') {
					parsedCursorValue = new Date(cursorValue);
				} else if (sortBy === '_id') {
					parsedCursorValue = new mongoose.Types.ObjectId(cursorValue);
				} else {
					parsedCursorValue = cursorValue; // For other fields like name, age
				}
				
				filter[sortBy] = { [operator]: parsedCursorValue };
			} catch (error) {
				return res.status(400).json({
					success: false,
					message: 'Invalid cursor format',
					error: error.message
				});
			}
		}
		
		// Build sort object
		const sortObj = {};
		sortObj[sortBy] = order === 'desc' ? -1 : 1;
		
		// Execute query
		const documents = await MongoUser.find(filter)
			.sort(sortObj)
			.limit(parseInt(limit) + 1);
		
		const hasMore = documents.length > parseInt(limit);
		if (hasMore) {
			documents.pop(); // Remove the extra document
		}
		
		const nextCursor = hasMore && documents.length > 0 ? documents[documents.length - 1][sortBy] : null;
		
		console.log(chalk.green(`✅ Processed ${documents.length} users via cursor`));
		
		res.json({
			success: true,
			data: {
				users: documents,
				cursor: {
					current: req.query.cursor || null,
					next: nextCursor,
					hasMore,
					sortBy,
					order
				},
				count: documents.length
			}
		});
	} catch (error) {
		console.error(chalk.red('❌ Error in cursor-based user query:'), error);
		res.status(500).json({
			success: false,
			message: 'Error processing cursor-based query',
			error: error.message
		});
	}
});

// Cursor-based pagination for articles  
app.get('/api/mongo/articles/cursor', ensureAuthenticated, async (req, res) => {
	try {
		const { cursor: cursorValue, limit = 10, sortBy = 'createdAt', order = 'desc', status } = req.query;
		
		console.log(chalk.blue('🔄 Processing cursor-based article query'));
		
		// Build filter for cursor and optional status filter
		let filter = {};
		if (status) {
			filter.status = status;
		}
		
		if (cursorValue) {
			const sortOrder = order === 'desc' ? -1 : 1;
			const operator = sortOrder === -1 ? '$lt' : '$gt';
			
			try {
				let parsedCursorValue;
				if (sortBy === 'createdAt' || sortBy === 'publishedAt') {
					parsedCursorValue = new Date(cursorValue);
				} else if (sortBy === '_id') {
					parsedCursorValue = new mongoose.Types.ObjectId(cursorValue);
				} else {
					parsedCursorValue = cursorValue;
				}
				
				filter[sortBy] = { [operator]: parsedCursorValue };
			} catch (error) {
				return res.status(400).json({
					success: false,
					message: 'Invalid cursor format',
					error: error.message
				});
			}
		}
		
		// Build sort object
		const sortObj = {};
		sortObj[sortBy] = order === 'desc' ? -1 : 1;
		
		// Execute query
		const articles = await MongoArticle.find(filter)
			.sort(sortObj)
			.limit(parseInt(limit) + 1);
		
		const hasMore = articles.length > parseInt(limit);
		if (hasMore) {
			articles.pop(); // Remove the extra document
		}
		
		const nextCursor = hasMore && articles.length > 0 ? articles[articles.length - 1][sortBy] : null;
		
		console.log(chalk.green(`✅ Processed ${articles.length} articles via cursor`));
		
		res.json({
			success: true,
			data: {
				articles,
				cursor: {
					current: req.query.cursor || null,
					next: nextCursor,
					hasMore,
					sortBy,
					order
				},
				count: articles.length
			}
		});
	} catch (error) {
		console.error(chalk.red('❌ Error in cursor-based article query:'), error);
		res.status(500).json({
			success: false,
			message: 'Error processing cursor-based query',
			error: error.message
		});
	}
});

// Stream-based processing for large datasets
app.get('/api/mongo/users/stream', ensureAdmin, async (req, res) => {
	try {
		const { batchSize = 100, filter = '{}' } = req.query;
		
		console.log(chalk.blue('🌊 Starting stream-based user processing'));
		
		// Parse filter
		let filterObj = {};
		try {
			filterObj = JSON.parse(filter);
		} catch (error) {
			return res.status(400).json({
				success: false,
				message: 'Invalid filter JSON format',
				error: error.message
			});
		}
		
		// Set up Server-Sent Events
		res.writeHead(200, {
			'Content-Type': 'text/event-stream',
			'Cache-Control': 'no-cache',
			'Connection': 'keep-alive',
			'Access-Control-Allow-Origin': '*'
		});
		
		let processedCount = 0;
		let batchCount = 0;
		
		// Create cursor for streaming
		const cursor = MongoUser.find(filterObj).cursor({ batchSize: parseInt(batchSize) });
		
		// Process documents in batches using cursor
		const batch = [];
		
		// Use for await...of to iterate through cursor
		try {
			for await (const doc of cursor) {
				batch.push(doc);
				processedCount++;
				
				// Process batch when it's full
				if (batch.length >= parseInt(batchSize)) {
					batchCount++;
					
					// Send batch data
					res.write(`data: ${JSON.stringify({
						type: 'batch',
						batchNumber: batchCount,
						documents: batch.splice(0), // Clear batch
						processedCount,
						timestamp: new Date().toISOString()
					})}\n\n`);
					
					// Small delay to prevent overwhelming the client
					await new Promise(resolve => setTimeout(resolve, 10));
				}
			}
			
			// Send remaining documents in final batch
			if (batch.length > 0) {
				batchCount++;
				res.write(`data: ${JSON.stringify({
					type: 'batch',
					batchNumber: batchCount,
					documents: batch,
					processedCount,
					timestamp: new Date().toISOString()
				})}\n\n`);
			}
		} catch (cursorError) {
			console.error(chalk.red('❌ Cursor iteration error:'), cursorError);
			res.write(`data: ${JSON.stringify({
				type: 'error',
				message: `Cursor error: ${cursorError.message}`,
				timestamp: new Date().toISOString()
			})}\n\n`);
		}
		
		// Send completion signal
		res.write(`data: ${JSON.stringify({
			type: 'complete',
			totalProcessed: processedCount,
			totalBatches: batchCount,
			timestamp: new Date().toISOString()
		})}\n\n`);
		
		console.log(chalk.green(`✅ Stream processing complete: ${processedCount} users in ${batchCount} batches`));
		
		res.end();
	} catch (error) {
		console.error(chalk.red('❌ Error in stream processing:'), error);
		res.write(`data: ${JSON.stringify({
			type: 'error',
			message: error.message,
			timestamp: new Date().toISOString()
		})}\n\n`);
		res.end();
	}
});

// ============================
// AGGREGATION OPERATIONS
// ============================

// User statistics aggregation
app.get('/api/mongo/users/stats', ensureAuthenticated, async (req, res) => {
	try {
		console.log(chalk.blue('📊 Processing user statistics aggregation'));
		
		const stats = await MongoUser.aggregate([
			// Stage 1: Add computed fields
			{
				$addFields: {
					ageGroup: {
						$switch: {
							branches: [
								{ case: { $lt: ["$age", 25] }, then: "young" },
								{ case: { $lt: ["$age", 45] }, then: "middle" },
								{ case: { $gte: ["$age", 45] }, then: "senior" }
							],
							default: "unknown"
						}
					}
				}
			},
			// Stage 2: Group and calculate statistics
			{
				$group: {
					_id: null,
					totalUsers: { $sum: 1 },
					averageAge: { $avg: "$age" },
					minAge: { $min: "$age" },
					maxAge: { $max: "$age" },
					roles: { $addToSet: "$role" },
					uniqueRoleCount: { $addToSet: "$role" },
					
					// Age group distribution
					youngUsers: {
						$sum: { $cond: [{ $eq: ["$ageGroup", "young"] }, 1, 0] }
					},
					middleUsers: {
						$sum: { $cond: [{ $eq: ["$ageGroup", "middle"] }, 1, 0] }
					},
					seniorUsers: {
						$sum: { $cond: [{ $eq: ["$ageGroup", "senior"] }, 1, 0] }
					},
					
					// Theme preferences
					lightThemeUsers: {
						$sum: { $cond: [{ $eq: ["$preferences.theme", "light"] }, 1, 0] }
					},
					darkThemeUsers: {
						$sum: { $cond: [{ $eq: ["$preferences.theme", "dark"] }, 1, 0] }
					},
					
					// Notification preferences
					notificationsEnabled: {
						$sum: { $cond: [{ $eq: ["$preferences.notifications", true] }, 1, 0] }
					}
				}
			},
			// Stage 3: Add computed percentages
			{
				$addFields: {
					uniqueRoleCount: { $size: "$uniqueRoleCount" },
					ageGroupPercentages: {
						young: { 
							$multiply: [
								{ $divide: ["$youngUsers", "$totalUsers"] }, 
								100
							]
						},
						middle: { 
							$multiply: [
								{ $divide: ["$middleUsers", "$totalUsers"] }, 
								100
							]
						},
						senior: { 
							$multiply: [
								{ $divide: ["$seniorUsers", "$totalUsers"] }, 
								100
							]
						}
					},
					themePercentages: {
						light: { 
							$multiply: [
								{ $divide: ["$lightThemeUsers", "$totalUsers"] }, 
								100
							]
						},
						dark: { 
							$multiply: [
								{ $divide: ["$darkThemeUsers", "$totalUsers"] }, 
								100
							]
						}
					}
				}
			}
		]);
		
		// Role distribution aggregation
		const roleStats = await MongoUser.aggregate([
			{
				$group: {
					_id: "$role",
					count: { $sum: 1 },
					averageAge: { $avg: "$age" },
					users: { $push: { name: "$name", email: "$email", age: "$age" } }
				}
			},
			{
				$sort: { count: -1 }
			}
		]);
		
		console.log(chalk.green('✅ User statistics aggregation completed'));
		
		res.json({
			success: true,
			data: {
				overallStats: stats[0] || {},
				roleDistribution: roleStats,
				generatedAt: new Date().toISOString()
			}
		});
	} catch (error) {
		console.error(chalk.red('❌ Error in user statistics aggregation:'), error);
		res.status(500).json({
			success: false,
			message: 'Error calculating user statistics',
			error: error.message
		});
	}
});

// Article statistics aggregation
app.get('/api/mongo/articles/stats', ensureAuthenticated, async (req, res) => {
	try {
		console.log(chalk.blue('📊 Processing article statistics aggregation'));
		
		const stats = await MongoArticle.aggregate([
			// Stage 1: Match only articles with required fields
			{
				$match: {
					title: { $exists: true },
					category: { $exists: true },
					status: { $exists: true }
				}
			},
			// Stage 2: Add computed fields
			{
				$addFields: {
					wordCount: {
						$size: { $split: ["$content", " "] }
					},
					tagCount: { $size: { $ifNull: ["$tags", []] } },
					isRecent: {
						$gte: [
							"$createdAt", 
							{ $dateSubtract: { startDate: new Date(), unit: "day", amount: 30 } }
						]
					}
				}
			},
			// Stage 3: Group and calculate statistics
			{
				$group: {
					_id: null,
					totalArticles: { $sum: 1 },
					publishedArticles: {
						$sum: { $cond: [{ $eq: ["$status", "published"] }, 1, 0] }
					},
					draftArticles: {
						$sum: { $cond: [{ $eq: ["$status", "draft"] }, 1, 0] }
					},
					featuredArticles: {
						$sum: { $cond: [{ $eq: ["$featured", true] }, 1, 0] }
					},
					recentArticles: {
						$sum: { $cond: [{ $eq: ["$isRecent", true] }, 1, 0] }
					},
					
					// Content statistics
					averageWordCount: { $avg: "$wordCount" },
					totalWords: { $sum: "$wordCount" },
					averageReadTime: { $avg: "$metadata.readTime" },
					totalReadTime: { $sum: "$metadata.readTime" },
					
					// Tag statistics
					averageTagsPerArticle: { $avg: "$tagCount" },
					totalTags: { $sum: "$tagCount" },
					
					// Categories
					categories: { $addToSet: "$category" },
					authors: { $addToSet: "$metadata.author" }
				}
			},
			// Stage 4: Add computed fields and percentages
			{
				$addFields: {
					uniqueCategoryCount: { $size: "$categories" },
					uniqueAuthorCount: { $size: "$authors" },
					publishedPercentage: {
						$multiply: [
							{ $divide: ["$publishedArticles", "$totalArticles"] },
							100
						]
					},
					featuredPercentage: {
						$multiply: [
							{ $divide: ["$featuredArticles", "$totalArticles"] },
							100
						]
					}
				}
			}
		]);
		
		// Category distribution
		const categoryStats = await MongoArticle.aggregate([
			{
				$group: {
					_id: "$category",
					count: { $sum: 1 },
					published: {
						$sum: { $cond: [{ $eq: ["$status", "published"] }, 1, 0] }
					},
					averageReadTime: { $avg: "$metadata.readTime" },
					authors: { $addToSet: "$metadata.author" }
				}
			},
			{
				$addFields: {
					uniqueAuthors: { $size: "$authors" }
				}
			},
			{
				$sort: { count: -1 }
			}
		]);
		
		// Author statistics
		const authorStats = await MongoArticle.aggregate([
			{
				$group: {
					_id: "$metadata.author",
					articleCount: { $sum: 1 },
					publishedCount: {
						$sum: { $cond: [{ $eq: ["$status", "published"] }, 1, 0] }
					},
					totalReadTime: { $sum: "$metadata.readTime" },
					averageReadTime: { $avg: "$metadata.readTime" },
					categories: { $addToSet: "$category" },
					featuredArticles: {
						$sum: { $cond: [{ $eq: ["$featured", true] }, 1, 0] }
					}
				}
			},
			{
				$addFields: {
					categoriesCount: { $size: "$categories" }
				}
			},
			{
				$sort: { articleCount: -1 }
			}
		]);
		
		// Monthly article creation trend
		const monthlyTrend = await MongoArticle.aggregate([
			{
				$group: {
					_id: {
						year: { $year: "$createdAt" },
						month: { $month: "$createdAt" }
					},
					count: { $sum: 1 },
					published: {
						$sum: { $cond: [{ $eq: ["$status", "published"] }, 1, 0] }
					}
				}
			},
			{
				$sort: { "_id.year": -1, "_id.month": -1 }
			},
			{
				$limit: 12 // Last 12 months
			}
		]);
		
		console.log(chalk.green('✅ Article statistics aggregation completed'));
		
		res.json({
			success: true,
			data: {
				overallStats: stats[0] || {},
				categoryDistribution: categoryStats,
				authorStatistics: authorStats,
				monthlyTrend: monthlyTrend,
				generatedAt: new Date().toISOString()
			}
		});
	} catch (error) {
		console.error(chalk.red('❌ Error in article statistics aggregation:'), error);
		res.status(500).json({
			success: false,
			message: 'Error calculating article statistics',
			error: error.message
		});
	}
});

// Complex aggregation: User engagement analysis
app.get('/api/mongo/analytics/user-engagement', ensureAdmin, async (req, res) => {
	try {
		console.log(chalk.blue('📈 Processing user engagement analytics'));
		
		// This aggregation combines user and article data to analyze engagement
		const userEngagement = await MongoUser.aggregate([
			// Stage 1: Add user classification
			{
				$addFields: {
					userType: {
						$switch: {
							branches: [
								{ case: { $eq: ["$role", "admin"] }, then: "administrator" },
								{ case: { $eq: ["$role", "user"] }, then: "regular_user" }
							],
							default: "unknown"
						}
					},
					accountAge: {
						$dateDiff: {
							startDate: "$createdAt",
							endDate: new Date(),
							unit: "day"
						}
					}
				}
			},
			// Stage 2: Lookup articles for correlation (simulated engagement)
			{
				$lookup: {
					from: "articles", // Collection name in MongoDB
					let: { userName: "$name" },
					pipeline: [
						{
							$match: {
								$expr: { $eq: ["$metadata.author", "$$userName"] }
							}
						},
						{
							$group: {
								_id: null,
								articlesWritten: { $sum: 1 },
								publishedArticles: {
									$sum: { $cond: [{ $eq: ["$status", "published"] }, 1, 0] }
								},
								totalReadTime: { $sum: "$metadata.readTime" }
							}
						}
					],
					as: "authorStats"
				}
			},
			// Stage 3: Flatten author stats
			{
				$addFields: {
					authorStats: { $arrayElemAt: ["$authorStats", 0] },
				}
			},
			// Stage 4: Calculate engagement metrics
			{
				$addFields: {
					articlesWritten: { $ifNull: ["$authorStats.articlesWritten", 0] },
					publishedArticles: { $ifNull: ["$authorStats.publishedArticles", 0] },
					totalReadTime: { $ifNull: ["$authorStats.totalReadTime", 0] },
					engagementScore: {
						$add: [
							{ $multiply: [{ $ifNull: ["$authorStats.articlesWritten", 0] }, 10] },
							{ $multiply: [{ $ifNull: ["$authorStats.publishedArticles", 0] }, 20] },
							{ $cond: [{ $eq: ["$preferences.notifications", true] }, 5, 0] },
							{ $cond: [{ $eq: ["$role", "admin"] }, 15, 5] }
						]
					}
				}
			},
			// Stage 5: Categorize engagement level
			{
				$addFields: {
					engagementLevel: {
						$switch: {
							branches: [
								{ case: { $gte: ["$engagementScore", 50] }, then: "high" },
								{ case: { $gte: ["$engagementScore", 20] }, then: "medium" },
								{ case: { $gte: ["$engagementScore", 1] }, then: "low" }
							],
							default: "none"
						}
					}
				}
			},
			// Stage 6: Group by engagement level
			{
				$group: {
					_id: "$engagementLevel",
					userCount: { $sum: 1 },
					averageAge: { $avg: "$age" },
					averageAccountAge: { $avg: "$accountAge" },
					averageEngagementScore: { $avg: "$engagementScore" },
					totalArticles: { $sum: "$articlesWritten" },
					totalPublished: { $sum: "$publishedArticles" },
					users: {
						$push: {
							name: "$name",
							email: "$email",
							role: "$role",
							engagementScore: "$engagementScore",
							articlesWritten: "$articlesWritten"
						}
					}
				}
			},
			{
				$sort: { averageEngagementScore: -1 }
			}
		]);
		
		console.log(chalk.green('✅ User engagement analytics completed'));
		
		res.json({
			success: true,
			data: {
				engagementAnalysis: userEngagement,
				metadata: {
					description: "User engagement analysis based on content creation, role, and preferences",
					scoringCriteria: {
						articleWritten: "10 points each",
						publishedArticle: "20 points each", 
						notificationsEnabled: "5 points",
						adminRole: "15 points (vs 5 for user role)"
					}
				},
				generatedAt: new Date().toISOString()
			}
		});
	} catch (error) {
		console.error(chalk.red('❌ Error in user engagement analytics:'), error);
		res.status(500).json({
			success: false,
			message: 'Error calculating user engagement analytics',
			error: error.message
		});
	}
});

// ============================
// END MONGODB CRUD OPERATIONS
// ============================




// Enhanced 404 handler with chalk logging
app.use((req, res) => {
	const timestamp = chalk.gray(new Date().toISOString());
	const method = getMethodColor(req.method);
	const url = chalk.cyan(req.url);
	
	console.log(`${timestamp} ${chalk.red('❌ 404')} ${method} ${url} - ${chalk.red('Route not found')}`);
	res.status(404).send('Not Found');
});

// Note: Using custom validation middleware instead of Celebrate for text responses

// Enhanced global error handler with chalk logging
app.use((err, req, res, next) => {
	const timestamp = chalk.gray(new Date().toISOString());
	const method = req.method ? getMethodColor(req.method) : chalk.white('UNKNOWN');
	const url = req.url ? chalk.cyan(req.url) : chalk.cyan('unknown');
	
	// Handle different types of errors with colored logging
	if (err.type === 'entity.parse.failed') {
		console.log(`${timestamp} ${chalk.red('❌ JSON ERROR')} ${method} ${url} - ${chalk.red('Invalid JSON format')}`);
		return res.status(400).send('Invalid JSON format');
	}
	
	// Log the error with full stack trace in development
	console.error(`${timestamp} ${chalk.bgRed.white('🚨 SERVER ERROR')} ${method} ${url}`);
	console.error(chalk.red('Stack trace:'));
	console.error(chalk.dim(err.stack));
	
	// Don't leak error details in production
	if (process.env.NODE_ENV === 'production') {
		res.status(500).send('Internal Server Error');
	} else {
		res.status(500).send(`Internal Server Error: ${err.message}`);
	}
});

// Server startup with beautiful chalk logging
const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () => {
	console.log();
	console.log(chalk.bgBlue.white.bold('  🚀 EXPRESS SERVER STARTED  '));
	console.log();
	console.log(chalk.blue('📡 Server Info:'));
	console.log(`${chalk.gray('   ├─')} Port: ${chalk.cyan(PORT)}`);
	console.log(`${chalk.gray('   ├─')} Environment: ${chalk.yellow(process.env.NODE_ENV || 'development')}`);
	console.log(`${chalk.gray('   ├─')} URL: ${chalk.underline.blue(`http://localhost:${PORT}`)}`);
	console.log(`${chalk.gray('   └─')} PID: ${chalk.magenta(process.pid)}`);
	console.log();
	console.log(chalk.green('✨ Features enabled:'));
	console.log(`${chalk.gray('   ├─')} ${chalk.green('✅')} Joi Validation with detailed schemas`);
	console.log(`${chalk.gray('   ├─')} ${chalk.green('✅')} Authentication & Authorization`);
	console.log(`${chalk.gray('   ├─')} ${chalk.green('✅')} Session Management`);
	console.log(`${chalk.gray('   ├─')} ${chalk.green('✅')} Colored Request Logging`);
	console.log(`${chalk.gray('   └─')} ${chalk.green('✅')} Error Handling with Stack Traces`);
	console.log();
	console.log(chalk.yellow('📋 Available routes:'));
	console.log(`${chalk.gray('   ├─')} ${chalk.green('GET')}    ${chalk.cyan('/')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.green('GET')}    ${chalk.cyan('/demo/users')} ${chalk.dim('(no auth - demo)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.green('GET')}    ${chalk.cyan('/demo/users/:id')} ${chalk.dim('(no auth - demo)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.green('GET')}    ${chalk.cyan('/demo/articles')} ${chalk.dim('(no auth - demo)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.green('GET')}    ${chalk.cyan('/demo/articles/:id')} ${chalk.dim('(no auth - demo)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.green('GET')}    ${chalk.cyan('/users')} ${chalk.dim('(auth required)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.blue('POST')}   ${chalk.cyan('/users')} ${chalk.dim('(auth + validation)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.green('GET')}    ${chalk.cyan('/users/:id')} ${chalk.dim('(auth required)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.yellow('PUT')}    ${chalk.cyan('/users/:id')} ${chalk.dim('(auth + validation)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.red('DELETE')} ${chalk.cyan('/users/:id')} ${chalk.dim('(auth required)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.green('GET')}    ${chalk.cyan('/articles')} ${chalk.dim('(auth required)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.blue('POST')}   ${chalk.cyan('/articles')} ${chalk.dim('(admin + validation)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.green('GET')}    ${chalk.cyan('/articles/:id')} ${chalk.dim('(auth required)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.yellow('PUT')}    ${chalk.cyan('/articles/:id')} ${chalk.dim('(admin + validation)')}`);
	console.log(`${chalk.gray('   └─')} ${chalk.red('DELETE')} ${chalk.cyan('/articles/:id')} ${chalk.dim('(admin required)')}`);
	console.log();
	console.log(chalk.magenta('🗄️  MONGODB CRUD API routes:'));
	console.log(`${chalk.gray('   ├─')} ${chalk.blue('POST')}   ${chalk.cyan('/api/mongo/users/insertOne')} ${chalk.dim('(auth + validation)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.blue('POST')}   ${chalk.cyan('/api/mongo/users/insertMany')} ${chalk.dim('(admin + validation)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.yellow('PUT')}    ${chalk.cyan('/api/mongo/users/:id/updateOne')} ${chalk.dim('(auth + validation)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.yellow('PUT')}    ${chalk.cyan('/api/mongo/users/updateMany')} ${chalk.dim('(admin + validation)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.yellow('PUT')}    ${chalk.cyan('/api/mongo/users/:id/replaceOne')} ${chalk.dim('(admin + validation)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.red('DELETE')} ${chalk.cyan('/api/mongo/users/:id/deleteOne')} ${chalk.dim('(admin + validation)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.red('DELETE')} ${chalk.cyan('/api/mongo/users/deleteMany')} ${chalk.dim('(admin + validation)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.green('GET')}    ${chalk.cyan('/api/mongo/users/find')} ${chalk.dim('(auth + filters)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.blue('POST')}   ${chalk.cyan('/api/mongo/articles/insertOne')} ${chalk.dim('(auth + validation)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.blue('POST')}   ${chalk.cyan('/api/mongo/articles/insertMany')} ${chalk.dim('(admin + validation)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.yellow('PUT')}    ${chalk.cyan('/api/mongo/articles/:id/updateOne')} ${chalk.dim('(auth + validation)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.yellow('PUT')}    ${chalk.cyan('/api/mongo/articles/updateMany')} ${chalk.dim('(admin + validation)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.yellow('PUT')}    ${chalk.cyan('/api/mongo/articles/:id/replaceOne')} ${chalk.dim('(admin + validation)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.red('DELETE')} ${chalk.cyan('/api/mongo/articles/:id/deleteOne')} ${chalk.dim('(admin + validation)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.red('DELETE')} ${chalk.cyan('/api/mongo/articles/deleteMany')} ${chalk.dim('(admin + validation)')}`);
	console.log(`${chalk.gray('   └─')} ${chalk.green('GET')}    ${chalk.cyan('/api/mongo/articles/find')} ${chalk.dim('(auth + filters)')}`);
	console.log();
	console.log(chalk.cyan('🔄 CURSOR-BASED & STREAMING routes:'));
	console.log(`${chalk.gray('   ├─')} ${chalk.green('GET')}    ${chalk.cyan('/api/mongo/users/cursor')} ${chalk.dim('(auth + cursor pagination)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.green('GET')}    ${chalk.cyan('/api/mongo/articles/cursor')} ${chalk.dim('(auth + cursor pagination)')}`);
	console.log(`${chalk.gray('   └─')} ${chalk.green('GET')}    ${chalk.cyan('/api/mongo/users/stream')} ${chalk.dim('(admin + SSE streaming)')}`);
	console.log();
	console.log(chalk.magenta('📊 AGGREGATION & ANALYTICS routes:'));
	console.log(`${chalk.gray('   ├─')} ${chalk.green('GET')}    ${chalk.cyan('/api/mongo/users/stats')} ${chalk.dim('(auth + statistics)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.green('GET')}    ${chalk.cyan('/api/mongo/articles/stats')} ${chalk.dim('(auth + statistics)')}`);
	console.log(`${chalk.gray('   └─')} ${chalk.green('GET')}    ${chalk.cyan('/api/mongo/analytics/user-engagement')} ${chalk.dim('(admin + analytics)')}`);
	console.log();
	console.log(chalk.blue('🔐 PASSPORT AUTHENTICATION routes:'));
	console.log(`${chalk.gray('   ├─')} ${chalk.cyan('http://localhost:3000/login')} ${chalk.dim('- Login page')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.cyan('http://localhost:3000/register')} ${chalk.dim('- Registration page')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.cyan('http://localhost:3000/protected')} ${chalk.dim('- Protected area (auth required)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.cyan('http://localhost:3000/admin')} ${chalk.dim('- Admin dashboard (admin role required)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.cyan('http://localhost:3000/admin/users')} ${chalk.dim('- User management (admin role required)')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.cyan('http://localhost:3000/admin/articles')} ${chalk.dim('- Article management (admin role required)')}`);
	console.log(`${chalk.gray('   └─')} ${chalk.cyan('POST /logout')} ${chalk.dim('- Logout endpoint')}`);
	console.log();
	console.log(chalk.magenta('🎯 DEMO routes (no authentication needed):'));
	console.log(`${chalk.gray('   ├─')} ${chalk.cyan('http://localhost:3000/demo/users')} ${chalk.dim('- PUG templates')}`);
	console.log(`${chalk.gray('   ├─')} ${chalk.cyan('http://localhost:3000/demo/articles')} ${chalk.dim('- EJS templates')}`);
	console.log(`${chalk.gray('   └─')} ${chalk.cyan('http://localhost:3000/')} ${chalk.dim('- Main page with navigation')}`);
	console.log();
	console.log(chalk.gray('👀 Watching for requests...'));
	console.log(chalk.gray('   Press Ctrl+C to stop the server'));
	console.log();
});

// Graceful shutdown with colored logging
process.on('SIGINT', () => {
	console.log();
	console.log(chalk.yellow('🛑 Received SIGINT, shutting down gracefully...'));
	server.close(() => {
		console.log(chalk.red('❌ Server stopped'));
		console.log(chalk.gray('👋 Goodbye!'));
		process.exit(0);
	});
});

process.on('SIGTERM', () => {
	console.log();
	console.log(chalk.yellow('🛑 Received SIGTERM, shutting down gracefully...'));
	server.close(() => {
		console.log(chalk.red('❌ Server stopped'));
		process.exit(0);
	});
});

export { server, app };
