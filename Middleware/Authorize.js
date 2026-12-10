const Authorize = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      // Check authentication
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Please login first",
        });
      }

      // Check allowed roles
      if (
        allowedRoles.length === 0 ||
        !allowedRoles.includes(req.user.role)
      ) {
        return res.status(403).json({
          success: false,
          message: "Access denied",
          requiredRoles: allowedRoles,
          yourRole: req.user.role,
        });
      }

      // Check account status
      if (
        req.user.status !== "active" ||
        req.user.isActive !== true
      ) {
        return res.status(403).json({
          success: false,
          message: "Your account is blocked or inactive",
        });
      }

      // Supplier approval
      if (
        req.user.role === "supplier" &&
        req.user.supplierStatus !== "approved"
      ) {
        return res.status(403).json({
          success: false,
          message: "Supplier account is not approved",
        });
      }

      return next();

    } catch (error) {
      return next(error);
    }
  };
};

module.exports = Authorize;



