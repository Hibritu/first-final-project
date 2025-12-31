// middleware/roleMiddleware.js

module.exports = (...allowedRoles) => {
  return (req, res, next) => {
    // Check if user is set by authMiddleware
    if (!req.user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    // Check if user's role matches allowed roles
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: "Access denied - Insufficient role" });
    }

    next(); // User is authorized
  };
};
