
const jwt = require("jsonwebtoken");
const { User } = require("../Model");

const Authenticate = async (req, res, next) => {
  try {
    // JWT Secret
    const secret = process.env.JWT_SECRET;

    if (!secret || !secret.trim()) {
      throw new Error("JWT_SECRET is missing in .env file");
    }

    // Authorization Header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is required",
      });
    }

    // Extract Token
    const token = authHeader.substring(7).trim();
    console.log("AUTH HEADER:", authHeader.substring(0, 20));
console.log("TOKEN PARTS:", token.split(".").length);
console.log("TOKEN START:", token.substring(0, 15));

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Token is missing",
      });
    }

    // Verify JWT
    const decoded = jwt.verify(token, secret, {
      algorithms: ["HS256"],
    });

    if (!decoded.id) {
      return res.status(401).json({
        success: false,
        message: "Invalid token payload",
      });
    }

    // Find user in database
    const user = await User.findByPk(decoded.id, {
      attributes: [
        "id",
        "fullName",
        "email",
        "phone",
        "role",
        "status",
        "isActive",
        "supplierStatus",
      ],
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    // Account Status
    if (user.status !== "active" || user.isActive !== true) {
      return res.status(403).json({
        success: false,
        message: "Your account is blocked or inactive",
      });
    }

    // Supplier Approval
    if (
      user.role === "supplier" &&
      user.supplierStatus !== "approved"
    ) {
      return res.status(403).json({
        success: false,
        message: "Your supplier account is not approved yet",
      });
    }

    // Attach authenticated user
    req.user = user;
    console.log("AUTHENTICATED USER:", user.id, user.role);

    return next();

  }  catch (error) {
  console.error("AUTH ERROR:", error.name, error.message);

  if (
    error.name === "JsonWebTokenError" ||
    error.name === "TokenExpiredError" ||
    error.name === "NotBeforeError"
  ) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }

  return next(error);
}


};

module.exports = Authenticate;


