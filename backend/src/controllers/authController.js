const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function register(req, res) {
  const { name, email, password, role, companyName } = req.body;
  const existing = await User.findOne({ email });
  if (existing) return res.status(400).json({ message: 'Email already in use' });

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, password: hashed, role, companyName });

  const token = jwt.sign({ id: user._id, role: user.role, email: user.email }, process.env.JWT_SECRET || 'c6-secret', {
    expiresIn: '7d'
  });

  const userObj = user.toObject();
  delete userObj.password;
  return res.status(201).json({ token, user: userObj });
}

async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ message: 'Invalid credentials' });

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(400).json({ message: 'Invalid credentials' });
  if (user.suspended) return res.status(403).json({ message: 'Account suspended. Contact support.' });

  const token = jwt.sign({ id: user._id, role: user.role, email: user.email }, process.env.JWT_SECRET || 'c6-secret', {
    expiresIn: '7d'
  });

  const userObj = user.toObject();
  delete userObj.password;
  return res.json({ token, user: userObj });
}

module.exports = { register, login };
