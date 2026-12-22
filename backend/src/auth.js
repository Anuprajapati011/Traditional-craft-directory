const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'tcd-dev-jwt-secret-key-2026-heritage-india';
if (process.env.VERCEL === '1' && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET must be configured for Vercel deployments.');
}
const JWT_EXPIRES_IN = '7d';

function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

function extractToken(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }
  return null;
}

function optionalAuth(req, _res, next) {
  const token = extractToken(req);
  if (!token) {
    req.user = null;
    return next();
  }
  try {
    req.user = jwt.verify(token, JWT_SECRET);
  } catch {
    req.user = null;
  }
  return next();
}

function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ message: 'Authentication required. Please sign in.' });
  }
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    return next();
  } catch {
    return res.status(401).json({ message: 'Your session has expired. Please sign in again.' });
  }
}

function requireAdmin(req, res, next) {
  requireAuth(req, res, () => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Administrator privileges required for this action.' });
    }
    return next();
  });
}

module.exports = {
  signToken,
  optionalAuth,
  requireAuth,
  requireAdmin,
};
