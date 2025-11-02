const express = require('express');
const router = express.Router();
const { requireAuth, requireRole } = require('../middleware/auth');
const User = require('../models/User');

// Головна адмін-панель (тільки для адмінів)
router.get('/', requireAuth, requireRole('admin'), (req, res) => {
    res.render('admin', { user: req.user });
});

// Список користувачів (тільки для адмінів)
router.get('/users', requireAuth, requireRole('admin'), async (req, res) => {
    try {
        const users = await User.find().select('-passwordHash').sort({ createdAt: -1 });
        res.render('admin-users', { 
            users: users,
            user: req.user
        });
    } catch (error) {
        res.render('error', { 
            message: 'Помилка завантаження користувачів',
            user: req.user
        });
    }
});

// Зміна ролі користувача (тільки для адмінів)
router.post('/users/:id/role', requireAuth, requireRole('admin'), async (req, res) => {
    try {
        const { role } = req.body;
        await User.findByIdAndUpdate(req.params.id, { role });
        res.redirect('/admin/users');
    } catch (error) {
        res.render('error', { message: 'Помилка оновлення ролі' });
    }
});

// Блокування/розблокування (тільки для адмінів)
router.post('/users/:id/toggle-active', requireAuth, requireRole('admin'), async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        user.isActive = !user.isActive;
        await user.save();
        res.redirect('/admin/users');
    } catch (error) {
        res.render('error', { message: 'Помилка оновлення статусу' });
    }
});

module.exports = router;