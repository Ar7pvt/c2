const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Unauthorized' });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'c6-secret');
    const u = await User.findById(payload.id).select('suspended');
    if (!u) return res.status(401).json({ message: 'Unauthorized' });
    if (u.suspended) return res.status(403).json({ message: 'Account suspended' });
    req.user = payload;
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Invalid token' });
    }
    console.error('auth middleware', error);
    return res.status(500).json({ message: 'Auth check failed' });
  }
}

function allowRoles(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    return next();
  };
}

module.exports = { auth, allowRoles };
