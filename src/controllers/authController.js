const bcrypt = require('bcryptjs');
const User = require('../models/User');

exports.showRegister = (req, res) => {
    res.render('register', {error: req.flash('error') });
};

exports.showLogin = (req, res) => {
    res.render('login', { error: req.flash('error') });
};

exports.register = async (req, res, next) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            req.flash('error', 'Username and password are required');
            return res.redirect('/register');
        }

        if (password.length < 6) {
            req.flash('error', 'Password is too short, must be more than 6 characters');
            return res.redirect('/register');
        }

        const existing = await User.findOne({ username });

        if (existing) {
            req.flash('error', 'Username already taken');
            return res.redirect('/register');
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const user = await User.create({ username, passwordHash });

        req.session.userId = user._id.toString();
        req.logger.info('User registered', { userId: user._id, username });

        res.redirect('/tasks');
    } catch (err) {
        next(err);
    }
};

exports.login = async (req, res, next) => {
    try {
        const { username, password } = req.body;
        
        if (!username || !password) {
            req.flash('error', 'Username and password are required');
            return res.redirect('/login')
        }

        const user = await User.findOne({ username }).select('+passwordHash');

        if (!user) {
            req.flash('error', 'Invalid username or password');
            return res.redirect('/login');
        }

        const isValid = await bcrypt.compare(password, user.passwordHash);
        if(!isValid) {
            req.flash('error', 'Invalid username or password');
            return res.redirect('/login');
        }

        req.session.userId = user._id.toString();
        req.logger.info('User logged in', {userId: user._id, username });

        res.redirect('/tasks')
    } catch (err) {
        next(err);
    }
}

exports.logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) req.logger.error('Logout error', { message: err.message });
        res.redirect('/login');
    });
};