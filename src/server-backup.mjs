
import express from 'express';
import { userSchemas, articleSchemas, commonSchemas } from './validation.mjs';
import chalk from 'chalk';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

// Настройка статических файлов
app.use(express.static(path.join(__dirname, '..', 'public')));

// Настройка шаблонизаторов
app.set('views', path.join(__dirname, '..', 'views'));

// Настройка PUG для пользователей
app.set('view engine', 'pug');

// Настройка EJS для статей
app.engine('ejs', (await import('ejs')).renderFile);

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
    
    console.log(`${timestamp} ${method} ${url} ${userAgent}`);
    
    // Log response when request completes
    const originalSend = res.send;
    res.send = function(data) {
        const statusColor = getStatusColor(res.statusCode);
        const responseTime = chalk.yellow(`${Date.now() - req.startTime}ms`);
        console.log(`${timestamp} ${statusColor} ${method} ${url} - ${responseTime}`);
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

// Enhanced authentication middleware with commonSchemas validation and chalk logging
function basicAuth(req, res, next) {
    const timestamp = chalk.gray(new Date().toISOString());
    const url = chalk.cyan(req.url);
    
    // Use commonSchemas for header validation
    const { error } = commonSchemas.authHeaders.headers.validate(req.headers, { allowUnknown: true });
    
    if (error) {
        const errorMessage = error.details[0].message;
        console.log(`${timestamp} ${chalk.red('❌ AUTH FAIL')} ${url} - ${chalk.red(errorMessage)}`);
        return res.status(401).send(`Authentication Error: ${errorMessage}`);
    }
    
    // Extract token for logging (hide sensitive part)
    const token = req.headers.authorization.replace('Bearer ', '');
    const tokenPreview = token.length > 8 ? `${token.substring(0, 4)}...${token.slice(-4)}` : 'short-token';
    console.log(`${timestamp} ${chalk.green('✅ AUTH OK')} ${url} - ${chalk.dim(`Token: ${tokenPreview}`)}`);
    
    next();
}

// Helper function to combine authentication headers with other schemas
function withAuth(schema) {
    return {
        ...schema,
        headers: commonSchemas.authHeaders.headers
    };
}

// Helper function for article routes (auth + access check)
function withArticleAccess(schema) {
    return withAuth(schema);
}

// Note: Using commonSchemas for consistent validation patterns

// Enhanced article access middleware with chalk logging (assumes auth is already validated)
function checkArticleAccess(req, res, next) {
    const timestamp = chalk.gray(new Date().toISOString());
    const method = getMethodColor(req.method);
    const url = chalk.cyan(req.url);
    
    // Simple role-based access control (auth header already validated by basicAuth middleware)
    const authHeader = req.headers['authorization'];
    const token = authHeader.replace('Bearer ', '');
    const isAdmin = token.includes('admin');
    const requiresAdmin = ['POST', 'PUT', 'DELETE'].includes(req.method);
    
    if (requiresAdmin && !isAdmin) {
        console.log(`${timestamp} ${chalk.red('🔒 ACCESS DENIED')} ${method} ${url} - ${chalk.red('Admin privileges required')}`);
        return res.status(403).send('Access denied. Admin privileges required for this operation.');
    }
    
    // Log successful access
    const accessLevel = isAdmin ? chalk.yellow('👑 ADMIN') : chalk.blue('👤 USER');
    console.log(`${timestamp} ${chalk.green('✅ ACCESS OK')} ${method} ${url} - ${accessLevel}`);
    
    next();
}

// Enhanced session management middleware with chalk logging
const sessions = new Map();
function sessionManagement(req, res, next) {
    const sessionId = req.headers['x-session-id'];
    const timestamp = chalk.gray(new Date().toISOString());
    const url = chalk.cyan(req.url);
    
    if (sessionId) {
        const sessionPreview = sessionId.length > 8 ? `${sessionId.substring(0, 6)}...${sessionId.slice(-2)}` : sessionId;
        
        if (sessions.has(sessionId)) {
            req.session = sessions.get(sessionId);
            const sessionAge = Date.now() - req.session.createdAt.getTime();
            const ageString = sessionAge > 60000 ? `${Math.round(sessionAge/60000)}m` : `${Math.round(sessionAge/1000)}s`;
            
            console.log(`${timestamp} ${chalk.blue('🔗 SESSION')} ${url} - ${chalk.blue(`Found: ${sessionPreview} (${ageString} old)`)}`);
        } else {
            req.session = { id: sessionId, createdAt: new Date() };
            sessions.set(sessionId, req.session);
            console.log(`${timestamp} ${chalk.green('🔗 SESSION')} ${url} - ${chalk.green(`New: ${sessionPreview}`)}`);
        }
    } else {
        req.session = null;
        console.log(`${timestamp} ${chalk.dim('🔗 SESSION')} ${url} - ${chalk.dim('None')}`);
    }
    next();
}

// Apply global middlewares
app.use(logRequests);
app.use(sessionManagement);

// Root route (only logging middleware applied globally)
app.get('/', (req, res) => {
	res.sendFile(path.join(__dirname, '..', 'views', 'index.html'));
});

// Тестовые маршруты без аутентификации для демонстрации
app.get('/demo/users', (req, res) => {
	const usersList = Object.values(users);
	res.render('users/index', { 
		users: usersList,
		query: req.query
	});
});

app.get('/demo/users/:userId', (req, res) => {
	const { userId } = req.params;
	if (!users[userId]) {
		return res.status(404).render('users/show', { user: null });
	}
	res.render('users/show', { user: users[userId] });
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

// Users routes with enhanced validation
app.get('/users', 
	validateRequest(withAuth(userSchemas.getUsers)), 
	(req, res) => {
		const { page, limit, sort, order, role, search } = req.query;
		
		// Получаем всех пользователей для отображения
		const usersList = Object.values(users);
		
		// Рендерим PUG шаблон
		res.render('users/index', { 
			users: usersList,
			query: req.query
		});
	}
);

app.post('/users', 
	validateRequest(withAuth(userSchemas.createUser)), 
	(req, res) => {
		const userData = req.body;
		const newUserId = Date.now().toString();
		users[newUserId] = {
			id: newUserId,
			...userData,
			createdAt: new Date()
		};
		res.status(201).send(`User created with ID: ${newUserId}`);
	}
);

app.get('/users/:userId', 
	validateRequest(withAuth(userSchemas.getUserById)), 
	(req, res) => {
		const { userId } = req.params;
		if (!users[userId]) {
			return res.status(404).render('users/show', { user: null });
		}
		
		// Рендерим PUG шаблон с данными пользователя
		res.render('users/show', { user: users[userId] });
	}
);

app.put('/users/:userId', 
	validateRequest(withAuth(userSchemas.updateUser)), 
	(req, res) => {
		const { userId } = req.params;
		const updateData = req.body;
		
		if (!users[userId]) {
			return res.status(404).send('User not found');
		}
		
		// Update user data
		users[userId] = { ...users[userId], ...updateData, updatedAt: new Date() };
		res.status(200).send(`User ${userId} updated successfully`);
	}
);

app.delete('/users/:userId', 
	validateRequest(withAuth(userSchemas.getUserById)), 
	(req, res) => {
		const { userId } = req.params;
		if (!users[userId]) {
			return res.status(404).send('User not found');
		}
		delete users[userId];
		res.status(204).send();
	}
);

// Articles routes with enhanced validation and access control
app.get('/articles', 
	validateRequest(withAuth(articleSchemas.getArticles)), 
	checkArticleAccess, 
	(req, res) => {
		const { page, limit, category, status, featured, sort, order, search, tags } = req.query;
		
		// Получаем все статьи для отображения
		const articlesList = Object.values(articles);
		
		// Рендерим EJS шаблон
		res.render('articles/index.ejs', { 
			articles: articlesList,
			query: req.query
		});
	}
);

app.post('/articles', 
	validateRequest(withAuth(articleSchemas.createArticle)), 
	checkArticleAccess, 
	(req, res) => {
		const articleData = req.body;
		const newArticleId = Date.now().toString();
		articles[newArticleId] = {
			id: newArticleId,
			...articleData,
			createdAt: new Date()
		};
		res.status(201).send(`Article created with ID: ${newArticleId} - Title: "${articleData.title}"`);
	}
);

app.get('/articles/:articleId', 
	validateRequest(withAuth(articleSchemas.getArticleById)), 
	checkArticleAccess, 
	(req, res) => {
		const { articleId } = req.params;
		if (!articles[articleId]) {
			return res.status(404).render('articles/show.ejs', { article: null });
		}
		
		// Рендерим EJS шаблон с данными статьи
		res.render('articles/show.ejs', { article: articles[articleId] });
	}
);

app.put('/articles/:articleId', 
	validateRequest(withAuth(articleSchemas.updateArticle)), 
	checkArticleAccess, 
	(req, res) => {
		const { articleId } = req.params;
		const updateData = req.body;
		
		if (!articles[articleId]) {
			return res.status(404).send('Article not found');
		}
		
		// Update article data
		articles[articleId] = { ...articles[articleId], ...updateData, updatedAt: new Date() };
		res.status(200).send(`Article ${articleId} updated successfully`);
	}
);

app.delete('/articles/:articleId', 
	validateRequest(withAuth(articleSchemas.getArticleById)), 
	checkArticleAccess, 
	(req, res) => {
		const { articleId } = req.params;
		if (!articles[articleId]) {
			return res.status(404).send('Article not found');
		}
		delete articles[articleId];
		res.status(204).send();
	}
);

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
const server = app.listen(3000, () => {
	console.log();
	console.log(chalk.bgBlue.white.bold('  🚀 EXPRESS SERVER STARTED  '));
	console.log();
	console.log(chalk.blue('📡 Server Info:'));
	console.log(`${chalk.gray('   ├─')} Port: ${chalk.cyan('3000')}`);
	console.log(`${chalk.gray('   ├─')} Environment: ${chalk.yellow(process.env.NODE_ENV || 'development')}`);
	console.log(`${chalk.gray('   ├─')} URL: ${chalk.underline.blue('http://localhost:3000')}`);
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
