const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const ACCESS_SECRET = () => process.env.JWT_SECRET || 'fallback_secret';
const REFRESH_SECRET = () => process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET || 'fallback_refresh_secret';
const ACCESS_EXPIRE = () => process.env.JWT_EXPIRE || '15m';
const REFRESH_EXPIRE = () => process.env.JWT_REFRESH_EXPIRE || '7d';
const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const generateAccessToken = (id) => {
  return jwt.sign({ id, type: 'access' }, ACCESS_SECRET(), {
    expiresIn: ACCESS_EXPIRE()
  });
};

const generateRefreshToken = (id) => {
  return jwt.sign(
    { id, type: 'refresh', jti: crypto.randomUUID() },
    REFRESH_SECRET(),
    { expiresIn: REFRESH_EXPIRE() }
  );
};

// Persist hashed refresh token on user document (keep up to 5 active sessions)
const storeRefreshToken = async (user, refreshToken) => {
  const now = new Date();
  const activeTokens = (user.refreshTokens || []).filter((t) => t.expiresAt > now);
  activeTokens.push({
    tokenHash: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + REFRESH_TTL_MS)
  });
  user.refreshTokens = activeTokens.slice(-5);
  await user.save({ validateBeforeSave: false });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  const { name, email, password, role, department, designation } = req.body;

  if (!name || !email || !password || password.length < 6) {
    return res.status(400).json({
      message: 'Name, email, and password (minimum 6 characters) are required'
    });
  }

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
      department: department || null,
      designation
    });

    const accessToken = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken(user._id);
    await storeRefreshToken(user, refreshToken);

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      designation: user.designation,
      token: accessToken,
      accessToken,
      refreshToken
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Authenticate a user & get access + refresh tokens
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  try {
    const user = await User.findOne({ email }).select('+refreshTokens').populate('department');

    if (user && (await user.comparePassword(password))) {
      const accessToken = generateAccessToken(user._id);
      const refreshToken = generateRefreshToken(user._id);
      await storeRefreshToken(user, refreshToken);

      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        designation: user.designation,
        token: accessToken,
        accessToken,
        refreshToken
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Rotate refresh token and issue a new access token
// @route   POST /api/auth/refresh
// @access  Public (requires valid refresh token)
exports.refreshAccessToken = async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(401).json({ message: 'Refresh token is required' });
  }

  try {
    const decoded = jwt.verify(refreshToken, REFRESH_SECRET());
    if (decoded.type !== 'refresh') {
      return res.status(401).json({ message: 'Invalid token type' });
    }

    const user = await User.findById(decoded.id).select('+refreshTokens');
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    const incomingHash = hashToken(refreshToken);
    const now = new Date();
    const tokenEntry = (user.refreshTokens || []).find(
      (t) => t.tokenHash === incomingHash && t.expiresAt > now
    );

    if (!tokenEntry) {
      return res.status(401).json({ message: 'Refresh token is invalid or revoked' });
    }

    // Rotate refresh token: remove used token and store new one
    user.refreshTokens = user.refreshTokens.filter((t) => t.tokenHash !== incomingHash);
    const newAccessToken = generateAccessToken(user._id);
    const newRefreshToken = generateRefreshToken(user._id);
    await storeRefreshToken(user, newRefreshToken);

    res.json({
      token: newAccessToken,
      accessToken: newAccessToken,
      refreshToken: newRefreshToken
    });
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired refresh token' });
  }
};

// @desc    Revoke refresh token on logout
// @route   POST /api/auth/logout
// @access  Public
exports.logout = async (req, res) => {
  const { refreshToken } = req.body || {};

  if (refreshToken) {
    try {
      const decoded = jwt.verify(refreshToken, REFRESH_SECRET(), { ignoreExpiration: true });
      const user = await User.findById(decoded.id).select('+refreshTokens');
      if (user) {
        const incomingHash = hashToken(refreshToken);
        user.refreshTokens = (user.refreshTokens || []).filter((t) => t.tokenHash !== incomingHash);
        await user.save({ validateBeforeSave: false });
      }
    } catch {
      // Ignore invalid token during logout
    }
  }

  res.json({ message: 'Logged out successfully' });
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password').populate('department');
    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
