const express = require('express');
const passport = require('passport');
const router = express.Router();
const authController = require('../controllers/authController');

// Маршрути реєстрації
router.get('/register', authController.showRegister);
router.post('/register', authController.register);

// Маршрути входу (згідно з лекцією)
router.get('/login', authController.showLogin);
router.post('/login', 
    passport.authenticate('local', {
        failureRedirect: '/login',
        failureMessage: true
    }),
    (req, res) => {
        res.redirect('/');
    }
);

// Маршрут виходу (згідно з лекцією)
router.post('/logout', authController.logout);

module.exports = router;