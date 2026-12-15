
const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const isProduction = process.env.NODE_ENV === 'production';
const logoutCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? 'none' : 'lax',
  path: '/',
};

const signup = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password ||
        typeof email !== 'string' ||
        typeof password !== 'string') {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await pool.query(
      `INSERT INTO users (email, password_hash)
       VALUES ($1, $2)
       RETURNING id, email, created_at`,
      [normalizedEmail, passwordHash]
    );

    res.status(201).json({
      message: 'Account created successfully',
      user: result.rows[0],
    });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Unable to create account with these details' });
    }

    console.error('Signup error:', err.message);
    res.status(500).json({ error: 'Unable to create account' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password ||
        typeof email !== 'string' ||
        typeof password !== 'string') {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    const result = await pool.query(
      'SELECT id, email, password_hash FROM users WHERE email = $1',
      [email.trim().toLowerCase()]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = result.rows[0];
    const passwordMatch = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    req.session.regenerate((err) => {
      if (err) {
        console.error('Session error:', err.message);
        return res.status(500).json({ error: 'Unable to login' });
      }

      req.session.user = {
        id: user.id,
        email: user.email,
      };

      req.session.save((saveErr) => {
        if (saveErr) {
          console.error('Session save error:', saveErr.message);
          return res.status(500).json({ error: 'Unable to login' });
        }

        res.status(200).json({
          message: 'Login successful',
          user: req.session.user,
        });
      });
    });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ error: 'Unable to login' });
  }
};

const getMe = (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  res.status(200).json({ user: req.session.user });
};

const logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err.message);
      return res.status(500).json({ error: 'Unable to logout' });
    }

    res.clearCookie('connect.sid', logoutCookieOptions);

    res.status(200).json({ message: 'Logout successful' });
  });
};

module.exports = { signup, login, getMe, logout };
