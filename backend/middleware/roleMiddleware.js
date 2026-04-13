// @desc    Restrict access based on user roles
// @access  Private
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    // Check if logged-in user's role is in the allowed roles
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. Only ${roles.join(", ")} can perform this action.`,
      });
    }
    next();
  };
};

module.exports = { authorizeRoles };