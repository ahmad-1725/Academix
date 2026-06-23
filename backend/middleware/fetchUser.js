const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
dotenv.config();

const jwtSecret = process.env.JWT_SECRET;

const fetchUser = (req, res, next) => {
  const authToken = req.header('authToken');
  if (!authToken) {
    return res.status(401).json({ error: "Access Denied" });
  }
  try {
    const data = jwt.verify(authToken, jwtSecret);
    req.user = data.user; // contains { id, role }
    next();
  } catch (error) {
    console.log(error);
    return res.status(401).send({ error: "Invalid or expired token" })
  }
}

const requireRole = (...allowedRoles) => (req, res, next) => {
  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({ error: "Access Denied: insufficient permissions" });
  }
  next();
}

module.exports = { fetchUser, requireRole };