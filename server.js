const express = require('express');
const mustacheExpress = require('mustache-express');
const session = require('express-session');
const passport = require('passport');
const mongoose = require('mongoose');
const path = require('path');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');

const app = express();
const port = 3000;

// ==================== КОНФІГУРАЦІЯ БАЗИ ДАНИХ ====================
const connectDB = async () => {
    try {
        await mongoose.connect('mongodb://localhost:27017/mylab3');
        console.log('✅ Підключено до MongoDB бази mylab3');
    } catch (error) {
        console.error('❌ Помилка підключення до MongoDB:', error);
        process.exit(1);
    }
};

connectDB();

// ==================== КОНФІГУРАЦІЯ ШАБЛОНІЗАТОРА ====================
app.engine('mustache', mustacheExpress());
app.set('view engine', 'mustache');
app.set('views', path.join(__dirname, 'views'));

// ==================== MIDDLEWARE (ЗГІДНО З ЛЕКЦІЄЮ) ====================
app.use(bodyParser.urlencoded({ extended: true })); // Згідно з лекцією
app.use(cookieParser()); // Згідно з лекцією
app.use(express.static('public'));

// ==================== СЕСІЇ (ЗГІДНО З ЛЕКЦІЄЮ) ====================
app.use(session({
    secret: 'SEGReT$25_2024', // Аналогічно до лекції
    resave: false, // Згідно з лекцією
    saveUninitialized: true, // Згідно з лекцією
    cookie: { 
        maxAge: 24 * 60 * 60 * 1000,
        httpOnly: true,
        secure: false
    }
}));

// ==================== PASSPORT (ЗГІДНО З ЛЕКЦІЄЮ) ====================
require('./config/passport');
app.use(passport.initialize());
app.use(passport.session());

// ==================== ГЛОБАЛЬНИЙ КОРИСТУВАЧ ДЛЯ ШАБЛОНІВ ====================
app.use((req, res, next) => {
    res.locals.user = req.user;
    res.locals.isAuthenticated = req.isAuthenticated();
    next();
});

// ==================== МАРШРУТИ ====================

// Головна сторінка
app.get('/', (req, res) => {
    res.render('index', { user: req.user });
});

// Маршрути автентифікації
app.use('/', require('./routes/auth'));

// Маршрути адмін-панелі
app.use('/admin', require('./routes/admin'));

// Профіль користувача
app.get('/profile', (req, res) => {
    if (!req.isAuthenticated()) {
        return res.status(401).render('error', { 
            message: 'Not authorized',
            user: req.user 
        });
    }
    res.render('profile', { user: req.user });
});

// ==================== ТИМЧАСОВІ МАРШРУТИ ДЛЯ СТВОРЕННЯ БАЗИ ====================

// Створення бази даних та адміна - ВИДАЛИТИ ПОТІМ!
app.get('/create-database', async (req, res) => {
    try {
        const User = require('./models/User');
        const crypto = require('crypto');
        
        // Функція хешування з лекції
        function sha512(password, salt) {
            const hash = crypto.createHmac('sha512', salt);
            hash.update(password);
            const value = hash.digest('hex');
            return value;
        }
        
        // Перевіряємо, чи вже існує адмін
        const existingAdmin = await User.findOne({ username: 'admin' });
        if (existingAdmin) {
            return res.send(`
                <h1>✅ База вже існує!</h1>
                <p>Адмін вже створений:</p>
                <p><strong>Логін:</strong> admin</p>
                <p><strong>Пароль:</strong> admin123</p>
                <br>
                <a href="/login"><button>Увійти</button></a>
            `);
        }
        
        // Створюємо адміна
        const adminUser = new User({
            username: 'admin',
            email: 'admin@example.com',
            passwordHash: sha512('admin123', '45%sAlT_2024'),
            role: 'admin'
        });

        await adminUser.save();

        res.send(`
            <h1>✅ Базу даних створено!</h1>
            <p>Адмін створений:</p>
            <p><strong>Логін:</strong> admin</p>
            <p><strong>Пароль:</strong> admin123</p>
            <p><strong>Роль:</strong> admin</p>
            <br>
            <a href="/login"><button>Увійти</button></a>
            <br><br>
            <small>❗ Після успішного входу видаліть цей маршрут з коду</small>
        `);

    } catch (error) {
        res.send(`
            <h1>❌ Помилка:</h1>
            <p>${error.message}</p>
        `);
    }
});

// Зробити існуючого користувача адміном - ВИДАЛИТИ ПОТІМ!
app.get('/make-admin/:username', async (req, res) => {
    try {
        const User = require('./models/User');
        const { username } = req.params;
        
        const result = await User.updateOne(
            { username: username },
            { $set: { role: 'admin' } }
        );

        if (result.modifiedCount === 0) {
            return res.send(`Користувача "${username}" не знайдено`);
        }

        res.send(`
            <h1>✅ Користувач "${username}" тепер адмін!</h1>
            <a href="/">На головну</a>
            <br><br>
            <small>❗ Видаліть цей маршрут після використання</small>
        `);

    } catch (error) {
        res.send(`Помилка: ${error.message}`);
    }
});

// ==================== ЗАПУСК СЕРВЕРА ====================
app.listen(port, () => {
    console.log(`🚀 Сервер запущено на http://localhost:${port}`);
    console.log(`📁 Папка шаблонів: ${path.join(__dirname, 'views')}`);
    console.log(`🔐 Режим сесій: увімкнено`);
    console.log(`🗄️ База даних: mylab3`);
    console.log(`🔧 Тимчасові маршрути: /create-database, /make-admin/:username`);
});

process.on('unhandledRejection', (err) => {
    console.error('❌ Необроблена помилка:', err);
    process.exit(1);
});