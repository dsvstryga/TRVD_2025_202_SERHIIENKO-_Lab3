// Middleware для перевірки автентифікації (згідно з лекцією)
const requireAuth = (req, res, next) => {
    if (req.user) next(); // Згідно з лекцією
    else res.status(401).render('error', { message: 'Not authorized' });
};

// Middleware для перевірки ролі (RBAC з лекції)
const requireRole = (role) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).render('error', { message: 'Not authorized' });
        } else if (req.user.role !== role) {
            return res.status(403).render('error', { message: 'Forbidden' }); // Згідно з лекцією
        } else {
            next();
        }
    };
};

module.exports = { 
    requireAuth, 
    requireRole
};