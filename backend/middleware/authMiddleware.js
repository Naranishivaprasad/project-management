const jwt = require("jsonwebtoken");
const User = require("../models/User");

// @desc    Verify JWT token and attach user to request
// @access  Private
const protect = async (req, res, next) => {
  try {
    let token;

    // Check token in Authorization header
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    // No token found
    if (!token) {
      return res.status(401).json({ message: "Not authorized, no token" });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Check if token is expired
    if (decoded.exp < Date.now() / 1000) {
      return res.status(401).json({ message: "Token expired, please login again" });
    }

    // Attach user to request (exclude password)
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    // Check if account is disabled
    if (user.status === "disabled") {
      return res.status(403).json({ message: "Your account has been disabled. Contact admin." });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "Invalid token" });
    }
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Token expired, please login again" });
    }
    res.status(500).json({ message: error.message });
  }
};

module.exports = { protect };