const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_key_please_change';

function extractBearerToken(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || typeof authHeader !== 'string') return null;
  const [scheme, token] = authHeader.split(' ');
  if (!scheme || scheme.toLowerCase() !== 'bearer' || !token) return null;
  return token.trim();
}

function verifyAdminJwt(token) {
  const decoded = jwt.verify(token, JWT_SECRET);
  if (!decoded || decoded.role !== 'admin' || !decoded.email) {
    throw new Error('Invalid admin token payload');
  }
  return decoded;
}

/**
 * Requires a valid admin Bearer JWT in the Authorization header.
 */
function requireAdmin(req, res, next) {
  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    req.admin = verifyAdminJwt(token);
    return next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired session' });
  }
}

/**
 * Attaches req.admin when a valid admin Bearer JWT is present; otherwise continues with req.admin = null.
 */
function optionalAdmin(req, res, next) {
  const token = extractBearerToken(req);
  if (!token) {
    req.admin = null;
    return next();
  }

  try {
    req.admin = verifyAdminJwt(token);
  } catch (err) {
    req.admin = null;
  }
  return next();
}

module.exports = {
  JWT_SECRET,
  requireAdmin,
  optionalAdmin,
};

