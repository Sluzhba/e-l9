import  Joi  from 'joi';

// Общие схемы (определяются первыми для избежания циклических зависимостей)
export const commonSchemas = {
  // Валидация заголовков аутентификации
  authHeaders: {
    headers: Joi.object({
      authorization: Joi.string()
        .pattern(/^Bearer\s[\w\-\.]+$/)
        .required()
        .messages({
          'string.pattern.base': 'Authorization header must be in format "Bearer <token>"',
          'any.required': 'Authorization header is required'
        })
    }).unknown(true) // Разрешить другие заголовки
  },

  // Валидация пагинации
  pagination: {
    query: Joi.object({
      page: Joi.number()
        .integer()
        .min(1)
        .default(1),
      limit: Joi.number()
        .integer()
        .min(1)
        .max(100)
        .default(10)
    }).unknown(true)
  }
};

// Схемы валидации для пользователей
export const userSchemas = {
  // Создание пользователя
  createUser: {
    body: Joi.object({
      name: Joi.string()
        .min(2)
        .max(50)
        .pattern(/^[a-zA-Zа-яА-ЯёЁ\s]+$/)
        .required()
        .messages({
          'string.base': 'Name must be a string',
          'string.empty': 'Name is required',
          'string.min': 'Name must be at least 2 characters long',
          'string.max': 'Name must not exceed 50 characters',
          'string.pattern.base': 'Name can only contain letters and spaces',
          'any.required': 'Name is required'
        }),
      email: Joi.string()
        .email()
        .required()
        .messages({
          'string.email': 'Please provide a valid email address',
          'any.required': 'Email is required'
        }),
      age: Joi.number()
        .integer()
        .min(18)
        .max(120)
        .optional()
        .messages({
          'number.base': 'Age must be a number',
          'number.integer': 'Age must be an integer',
          'number.min': 'Age must be at least 18',
          'number.max': 'Age must not exceed 120'
        }),
      role: Joi.string()
        .valid('user', 'admin', 'moderator')
        .default('user')
        .messages({
          'any.only': 'Role must be one of: user, admin, moderator'
        }),
      phone: Joi.string()
        .pattern(/^\+?[1-9]\d{1,14}$/)
        .optional()
        .messages({
          'string.pattern.base': 'Please provide a valid phone number'
        }),
      preferences: Joi.object({
        theme: Joi.string().valid('light', 'dark').default('light'),
        language: Joi.string().valid('en', 'uk', 'ru').default('en'),
        notifications: Joi.boolean().default(true)
      }).optional()
    }).unknown(false) // Не разрешать неизвестные поля
  },

  // Обновление пользователя
  updateUser: {
    body: Joi.object({
      name: Joi.string()
        .min(2)
        .max(50)
        .pattern(/^[a-zA-Zа-яА-ЯёЁ\s]+$/)
        .optional()
        .messages({
          'string.base': 'Name must be a string',
          'string.min': 'Name must be at least 2 characters long',
          'string.max': 'Name must not exceed 50 characters',
          'string.pattern.base': 'Name can only contain letters and spaces'
        }),
      email: Joi.string()
        .email()
        .optional()
        .messages({
          'string.email': 'Please provide a valid email address'
        }),
      age: Joi.number()
        .integer()
        .min(18)
        .max(120)
        .optional()
        .messages({
          'number.base': 'Age must be a number',
          'number.integer': 'Age must be an integer',
          'number.min': 'Age must be at least 18',
          'number.max': 'Age must not exceed 120'
        }),
      role: Joi.string()
        .valid('user', 'admin', 'moderator')
        .optional()
        .messages({
          'any.only': 'Role must be one of: user, admin, moderator'
        }),
      phone: Joi.string()
        .pattern(/^\+?[1-9]\d{1,14}$/)
        .optional()
        .messages({
          'string.pattern.base': 'Please provide a valid phone number'
        }),
      preferences: Joi.object({
        theme: Joi.string().valid('light', 'dark').optional(),
        language: Joi.string().valid('en', 'uk', 'ru').optional(),
        notifications: Joi.boolean().optional()
      }).optional()
    }).min(1).unknown(false), // Требовать хотя бы одно поле для обновления
    
    params: Joi.object({
      userId: Joi.string()
        .pattern(/^[a-zA-Z0-9]+$/)
        .required()
        .messages({
          'string.pattern.base': 'User ID must contain only alphanumeric characters',
          'any.required': 'User ID is required'
        })
    })
  },

  // Получение пользователя по ID
  getUserById: {
    params: Joi.object({
      userId: Joi.string()
        .pattern(/^[a-zA-Z0-9]+$/)
        .required()
        .messages({
          'string.pattern.base': 'User ID must contain only alphanumeric characters',
          'any.required': 'User ID is required'
        })
    })
  },

  // Запрос списка пользователей с фильтрацией (использует commonSchemas.pagination)
  getUsers: {
    query: commonSchemas.pagination.query.keys({
      sort: Joi.string()
        .valid('name', 'email', 'age', 'createdAt')
        .default('createdAt')
        .messages({
          'any.only': 'Sort field must be one of: name, email, age, createdAt'
        }),
      order: Joi.string()
        .valid('asc', 'desc')
        .default('desc')
        .messages({
          'any.only': 'Order must be either asc or desc'
        }),
      role: Joi.string()
        .valid('user', 'admin', 'moderator')
        .optional()
        .messages({
          'any.only': 'Role filter must be one of: user, admin, moderator'
        }),
      search: Joi.string()
        .min(2)
        .max(50)
        .optional()
        .messages({
          'string.min': 'Search query must be at least 2 characters long',
          'string.max': 'Search query must not exceed 50 characters'
        })
    })
  }
};

// Схемы валидации для статей
export const articleSchemas = {
  // Создание статьи
  createArticle: {
    body: Joi.object({
      title: Joi.string()
        .min(5)
        .max(200)
        .required()
        .messages({
          'string.base': 'Title must be a string',
          'string.empty': 'Title is required',
          'string.min': 'Title must be at least 5 characters long',
          'string.max': 'Title must not exceed 200 characters',
          'any.required': 'Title is required'
        }),
      content: Joi.string()
        .min(10)
        .max(10000)
        .required()
        .messages({
          'string.base': 'Content must be a string',
          'string.empty': 'Content is required',
          'string.min': 'Content must be at least 10 characters long',
          'string.max': 'Content must not exceed 10000 characters',
          'any.required': 'Content is required'
        }),
      category: Joi.string()
        .valid('technology', 'science', 'business', 'entertainment', 'sports', 'health')
        .required()
        .messages({
          'any.only': 'Category must be one of: technology, science, business, entertainment, sports, health',
          'any.required': 'Category is required'
        }),
      tags: Joi.array()
        .items(Joi.string().min(2).max(20))
        .min(1)
        .max(10)
        .unique()
        .optional()
        .messages({
          'array.min': 'At least one tag is required',
          'array.max': 'Maximum 10 tags allowed',
          'array.unique': 'Tags must be unique',
          'string.min': 'Each tag must be at least 2 characters long',
          'string.max': 'Each tag must not exceed 20 characters'
        }),
      publishedAt: Joi.date()
        .optional()
        .messages({
          'date.base': 'Published date must be a valid date'
        }),
      status: Joi.string()
        .valid('draft', 'published', 'archived')
        .default('draft')
        .messages({
          'any.only': 'Status must be one of: draft, published, archived'
        }),
      featured: Joi.boolean()
        .default(false),
      metadata: Joi.object({
        author: Joi.string().min(2).max(50).optional(),
        source: Joi.string().uri().optional(),
        readTime: Joi.number().integer().min(1).optional()
      }).optional()
    }).unknown(false)
  },

  // Обновление статьи
  updateArticle: {
    body: Joi.object({
      title: Joi.string()
        .min(5)
        .max(200)
        .optional()
        .messages({
          'string.base': 'Title must be a string',
          'string.min': 'Title must be at least 5 characters long',
          'string.max': 'Title must not exceed 200 characters'
        }),
      content: Joi.string()
        .min(10)
        .max(10000)
        .optional()
        .messages({
          'string.base': 'Content must be a string',
          'string.min': 'Content must be at least 10 characters long',
          'string.max': 'Content must not exceed 10000 characters'
        }),
      category: Joi.string()
        .valid('technology', 'science', 'business', 'entertainment', 'sports', 'health')
        .optional()
        .messages({
          'any.only': 'Category must be one of: technology, science, business, entertainment, sports, health'
        }),
      tags: Joi.array()
        .items(Joi.string().min(2).max(20))
        .min(1)
        .max(10)
        .unique()
        .optional()
        .messages({
          'array.min': 'At least one tag is required',
          'array.max': 'Maximum 10 tags allowed',
          'array.unique': 'Tags must be unique',
          'string.min': 'Each tag must be at least 2 characters long',
          'string.max': 'Each tag must not exceed 20 characters'
        }),
      publishedAt: Joi.date()
        .optional()
        .messages({
          'date.base': 'Published date must be a valid date'
        }),
      status: Joi.string()
        .valid('draft', 'published', 'archived')
        .optional()
        .messages({
          'any.only': 'Status must be one of: draft, published, archived'
        }),
      featured: Joi.boolean()
        .optional(),
      metadata: Joi.object({
        author: Joi.string().min(2).max(50).optional(),
        source: Joi.string().uri().optional(),
        readTime: Joi.number().integer().min(1).optional()
      }).optional()
    }).min(1).unknown(false),
    
    params: Joi.object({
      articleId: Joi.string()
        .pattern(/^[a-zA-Z0-9]+$/)
        .required()
        .messages({
          'string.pattern.base': 'Article ID must contain only alphanumeric characters',
          'any.required': 'Article ID is required'
        })
    })
  },

  // Получение статьи по ID
  getArticleById: {
    params: Joi.object({
      articleId: Joi.string()
        .pattern(/^[a-zA-Z0-9]+$/)
        .required()
        .messages({
          'string.pattern.base': 'Article ID must contain only alphanumeric characters',
          'any.required': 'Article ID is required'
        })
    })
  },

  // Запрос списка статей с фильтрацией (использует commonSchemas.pagination)
  getArticles: {
    query: commonSchemas.pagination.query.keys({
      // Переопределяем limit для статей (меньший максимум)
      limit: Joi.number()
        .integer()
        .min(1)
        .max(50)
        .default(10)
        .messages({
          'number.base': 'Limit must be a number',
          'number.integer': 'Limit must be an integer',
          'number.min': 'Limit must be at least 1',
          'number.max': 'Limit must not exceed 50'
        }),
      category: Joi.string()
        .valid('technology', 'science', 'business', 'entertainment', 'sports', 'health')
        .optional()
        .messages({
          'any.only': 'Category must be one of: technology, science, business, entertainment, sports, health'
        }),
      status: Joi.string()
        .valid('draft', 'published', 'archived')
        .optional()
        .messages({
          'any.only': 'Status must be one of: draft, published, archived'
        }),
      featured: Joi.boolean()
        .optional(),
      sort: Joi.string()
        .valid('title', 'createdAt', 'publishedAt', 'category')
        .default('createdAt')
        .messages({
          'any.only': 'Sort field must be one of: title, createdAt, publishedAt, category'
        }),
      order: Joi.string()
        .valid('asc', 'desc')
        .default('desc')
        .messages({
          'any.only': 'Order must be either asc or desc'
        }),
      search: Joi.string()
        .min(2)
        .max(100)
        .optional()
        .messages({
          'string.min': 'Search query must be at least 2 characters long',
          'string.max': 'Search query must not exceed 100 characters'
        }),
      tags: Joi.alternatives()
        .try(
          Joi.string(),
          Joi.array().items(Joi.string())
        )
        .optional()
    })
  }
};

// Схеми валідації для авторизації
export const authSchemas = {
  // Логін користувача
  login: {
    body: Joi.object({
      email: Joi.string()
        .email()
        .required()
        .messages({
          'string.email': 'Будь ласка, введіть дійсну email адресу',
          'any.required': 'Email є обов\'язковим полем'
        }),
      password: Joi.string()
        .min(1)
        .required()
        .messages({
          'string.empty': 'Пароль не може бути порожнім',
          'any.required': 'Пароль є обов\'язковим полем'
        })
    }).unknown(false)
  },

  // Реєстрація користувача
  register: {
    body: Joi.object({
      name: Joi.string()
        .min(2)
        .max(50)
        .pattern(/^[a-zA-Zа-яА-ЯёЁ\s\-\']+$/)
        .required()
        .messages({
          'string.base': 'Ім\'я має бути рядком',
          'string.empty': 'Ім\'я є обов\'язковим полем',
          'string.min': 'Ім\'я має містити мінімум 2 символи',
          'string.max': 'Ім\'я не може перевищувати 50 символів',
          'string.pattern.base': 'Ім\'я може містити тільки літери, пробіли, дефіси та апострофи',
          'any.required': 'Ім\'я є обов\'язковим полем'
        }),
      email: Joi.string()
        .email()
        .required()
        .messages({
          'string.email': 'Будь ласка, введіть дійсну email адресу',
          'any.required': 'Email є обов\'язковим полем'
        }),
      password: Joi.string()
        .min(6)
        .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]+$/)
        .required()
        .messages({
          'string.min': 'Пароль має містити мінімум 6 символів',
          'string.pattern.base': 'Пароль має містити мінімум одну велику літеру, одну малу літеру та одну цифру',
          'any.required': 'Пароль є обов\'язковим полем'
        }),
      confirmPassword: Joi.string()
        .valid(Joi.ref('password'))
        .required()
        .messages({
          'any.only': 'Підтвердження пароля має збігатися з паролем',
          'any.required': 'Підтвердження пароля є обов\'язковим полем'
        }),
      age: Joi.number()
        .integer()
        .min(18)
        .max(120)
        .optional()
        .messages({
          'number.base': 'Вік має бути числом',
          'number.integer': 'Вік має бути цілим числом',
          'number.min': 'Вік має бути не менше 18 років',
          'number.max': 'Вік не може перевищувати 120 років'
        }),
      role: Joi.string()
        .valid('user', 'moderator')
        .default('user')
        .messages({
          'any.only': 'Роль може бути тільки user або moderator'
        }),
      phone: Joi.string()
        .pattern(/^\+?[1-9]\d{1,14}$/)
        .optional()
        .messages({
          'string.pattern.base': 'Будь ласка, введіть дійсний номер телефону'
        })
    }).unknown(false)
  }
};

// MongoDB CRUD operations validation schemas
export const mongoSchemas = {
  // User CRUD operations
  users: {
    // Insert one user
    insertOne: {
      body: Joi.object({
        name: Joi.string().min(2).max(50).required(),
        email: Joi.string().email().required(),
        age: Joi.number().integer().min(18).max(120).optional(),
        role: Joi.string().valid('user', 'admin').default('user'),
        phone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).optional(),
        preferences: Joi.object({
          theme: Joi.string().valid('light', 'dark').default('light'),
          language: Joi.string().valid('uk', 'en').default('uk'),
          notifications: Joi.boolean().default(true)
        }).optional()
      }).unknown(false)
    },

    // Insert many users
    insertMany: {
      body: Joi.object({
        users: Joi.array().items(
          Joi.object({
            name: Joi.string().min(2).max(50).required(),
            email: Joi.string().email().required(),
            age: Joi.number().integer().min(18).max(120).optional(),
            role: Joi.string().valid('user', 'admin').default('user'),
            phone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).optional(),
            preferences: Joi.object({
              theme: Joi.string().valid('light', 'dark').default('light'),
              language: Joi.string().valid('uk', 'en').default('uk'),
              notifications: Joi.boolean().default(true)
            }).optional()
          }).unknown(false)
        ).min(1).max(100).required()
      }).unknown(false)
    },

    // Update operations
    updateOne: {
      params: Joi.object({
        userId: Joi.string().hex().length(24).required()
      }),
      body: Joi.object({
        filter: Joi.object().optional(),
        update: Joi.object({
          name: Joi.string().min(2).max(50).optional(),
          email: Joi.string().email().optional(),
          age: Joi.number().integer().min(18).max(120).optional(),
          role: Joi.string().valid('user', 'admin').optional(),
          phone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).optional(),
          preferences: Joi.object({
            theme: Joi.string().valid('light', 'dark').optional(),
            language: Joi.string().valid('uk', 'en').optional(),
            notifications: Joi.boolean().optional()
          }).optional()
        }).min(1).required(),
        options: Joi.object({
          upsert: Joi.boolean().default(false),
          new: Joi.boolean().default(true)
        }).optional()
      }).unknown(false)
    },

    updateMany: {
      body: Joi.object({
        filter: Joi.object().required(),
        update: Joi.object({
          name: Joi.string().min(2).max(50).optional(),
          email: Joi.string().email().optional(),
          age: Joi.number().integer().min(18).max(120).optional(),
          role: Joi.string().valid('user', 'admin').optional(),
          phone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).optional(),
          preferences: Joi.object({
            theme: Joi.string().valid('light', 'dark').optional(),
            language: Joi.string().valid('uk', 'en').optional(),
            notifications: Joi.boolean().optional()
          }).optional()
        }).min(1).required(),
        options: Joi.object({
          upsert: Joi.boolean().default(false)
        }).optional()
      }).unknown(false)
    },

    replaceOne: {
      params: Joi.object({
        userId: Joi.string().hex().length(24).required()
      }),
      body: Joi.object({
        name: Joi.string().min(2).max(50).required(),
        email: Joi.string().email().required(),
        age: Joi.number().integer().min(18).max(120).optional(),
        role: Joi.string().valid('user', 'admin').default('user'),
        phone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).optional(),
        preferences: Joi.object({
          theme: Joi.string().valid('light', 'dark').default('light'),
          language: Joi.string().valid('uk', 'en').default('uk'),
          notifications: Joi.boolean().default(true)
        }).optional()
      }).unknown(false)
    },

    deleteOne: {
      params: Joi.object({
        userId: Joi.string().hex().length(24).required()
      })
    },

    deleteMany: {
      body: Joi.object({
        filter: Joi.object().required(),
        options: Joi.object({
          limit: Joi.number().integer().min(1).optional()
        }).optional()
      }).unknown(false)
    },

    // Enhanced find with projections
    find: {
      query: Joi.object({
        // Filters
        name: Joi.string().optional(),
        email: Joi.string().email().optional(),
        role: Joi.string().valid('user', 'admin').optional(),
        ageMin: Joi.number().integer().min(18).optional(),
        ageMax: Joi.number().integer().max(120).optional(),
        
        // Projections
        fields: Joi.string().optional(), // comma-separated fields
        exclude: Joi.string().optional(), // comma-separated fields to exclude
        
        // Sorting
        sort: Joi.string().valid('name', 'email', 'age', 'createdAt', 'role').default('createdAt'),
        order: Joi.string().valid('asc', 'desc').default('desc'),
        
        // Pagination
        page: Joi.number().integer().min(1).default(1),
        limit: Joi.number().integer().min(1).max(100).default(10),
        
        // Search
        search: Joi.string().min(2).optional()
      }).unknown(true)
    }
  },

  // Article CRUD operations
  articles: {
    // Insert one article
    insertOne: {
      body: Joi.object({
        title: Joi.string().min(5).max(200).required(),
        content: Joi.string().min(50).required(),
        category: Joi.string().min(2).max(50).required(),
        tags: Joi.array().items(Joi.string().min(2).max(30)).max(10).optional(),
        status: Joi.string().valid('draft', 'published').default('draft'),
        featured: Joi.boolean().default(false),
        publishedAt: Joi.date().when('status', {
          is: 'published',
          then: Joi.date().default(Date.now),
          otherwise: Joi.forbidden()
        }),
        metadata: Joi.object({
          author: Joi.string().min(2).max(100).required(),
          readTime: Joi.number().integer().min(1).optional()
        }).required()
      }).unknown(false)
    },

    // Insert many articles
    insertMany: {
      body: Joi.object({
        articles: Joi.array().items(
          Joi.object({
            title: Joi.string().min(5).max(200).required(),
            content: Joi.string().min(50).required(),
            category: Joi.string().min(2).max(50).required(),
            tags: Joi.array().items(Joi.string().min(2).max(30)).max(10).optional(),
            status: Joi.string().valid('draft', 'published').default('draft'),
            featured: Joi.boolean().default(false),
            publishedAt: Joi.date().optional(),
            metadata: Joi.object({
              author: Joi.string().min(2).max(100).required(),
              readTime: Joi.number().integer().min(1).optional()
            }).required()
          }).unknown(false)
        ).min(1).max(50).required()
      }).unknown(false)
    },

    // Update operations
    updateOne: {
      params: Joi.object({
        articleId: Joi.string().hex().length(24).required()
      }),
      body: Joi.object({
        filter: Joi.object().optional(),
        update: Joi.object({
          title: Joi.string().min(5).max(200).optional(),
          content: Joi.string().min(50).optional(),
          category: Joi.string().min(2).max(50).optional(),
          tags: Joi.array().items(Joi.string().min(2).max(30)).max(10).optional(),
          status: Joi.string().valid('draft', 'published').optional(),
          featured: Joi.boolean().optional(),
          publishedAt: Joi.date().optional(),
          metadata: Joi.object({
            author: Joi.string().min(2).max(100).optional(),
            readTime: Joi.number().integer().min(1).optional()
          }).optional()
        }).min(1).required(),
        options: Joi.object({
          upsert: Joi.boolean().default(false),
          new: Joi.boolean().default(true)
        }).optional()
      }).unknown(false)
    },

    updateMany: {
      body: Joi.object({
        filter: Joi.object().required(),
        update: Joi.object({
          title: Joi.string().min(5).max(200).optional(),
          content: Joi.string().min(50).optional(),
          category: Joi.string().min(2).max(50).optional(),
          tags: Joi.array().items(Joi.string().min(2).max(30)).max(10).optional(),
          status: Joi.string().valid('draft', 'published').optional(),
          featured: Joi.boolean().optional(),
          publishedAt: Joi.date().optional(),
          metadata: Joi.object({
            author: Joi.string().min(2).max(100).optional(),
            readTime: Joi.number().integer().min(1).optional()
          }).optional()
        }).min(1).required(),
        options: Joi.object({
          upsert: Joi.boolean().default(false)
        }).optional()
      }).unknown(false)
    },

    replaceOne: {
      params: Joi.object({
        articleId: Joi.string().hex().length(24).required()
      }),
      body: Joi.object({
        title: Joi.string().min(5).max(200).required(),
        content: Joi.string().min(50).required(),
        category: Joi.string().min(2).max(50).required(),
        tags: Joi.array().items(Joi.string().min(2).max(30)).max(10).optional(),
        status: Joi.string().valid('draft', 'published').default('draft'),
        featured: Joi.boolean().default(false),
        publishedAt: Joi.date().optional(),
        metadata: Joi.object({
          author: Joi.string().min(2).max(100).required(),
          readTime: Joi.number().integer().min(1).optional()
        }).required()
      }).unknown(false)
    },

    deleteOne: {
      params: Joi.object({
        articleId: Joi.string().hex().length(24).required()
      })
    },

    deleteMany: {
      body: Joi.object({
        filter: Joi.object().required(),
        options: Joi.object({
          limit: Joi.number().integer().min(1).optional()
        }).optional()
      }).unknown(false)
    },

    // Enhanced find with projections
    find: {
      query: Joi.object({
        // Filters
        title: Joi.string().optional(),
        category: Joi.string().optional(),
        status: Joi.string().valid('draft', 'published').optional(),
        featured: Joi.boolean().optional(),
        author: Joi.string().optional(),
        tags: Joi.string().optional(), // comma-separated tags
        
        // Date filters
        publishedAfter: Joi.date().optional(),
        publishedBefore: Joi.date().optional(),
        
        // Projections
        fields: Joi.string().optional(), // comma-separated fields
        exclude: Joi.string().optional(), // comma-separated fields to exclude
        
        // Sorting
        sort: Joi.string().valid('title', 'category', 'status', 'createdAt', 'publishedAt', 'featured').default('createdAt'),
        order: Joi.string().valid('asc', 'desc').default('desc'),
        
        // Pagination
        page: Joi.number().integer().min(1).default(1),
        limit: Joi.number().integer().min(1).max(100).default(10),
        
        // Search
        search: Joi.string().min(2).optional()
      }).unknown(true)
    }
  }
};