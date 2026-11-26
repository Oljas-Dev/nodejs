function requirePasswordChange(req, res, next) {
  if (req.user.mustChangePassword) {
    return res.status(403).json({
      message: "You must change your password",
      code: "PASSWORD_CHANGE_REQUIRED",
      redirectTo: "/change-password",
    });
  }

  next();
}

export default requirePasswordChange;
