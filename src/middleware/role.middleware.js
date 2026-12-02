
export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {

    // 1. Ensure authentication has already taken place
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }

    // 2. Check whether user's role is permitted
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource"
      });
    }

    // 3. Allow authorized user to proceed
    next();
  };
};
