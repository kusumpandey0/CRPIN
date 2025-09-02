const Admin = require("../models/admin.model.js");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const generateToken = require("../utils/generateToken.js");
const logger = require("../utils/logger.js");
const {
  sendTempPasswordEmail,
  sendResetURL,
} = require("../utils/nodeMailer.js");
const resFunction = require("../utils/responseHelper.js");

/**
 * Handles the login process for an admin user.
 *
 * This function checks if the provided email and password match an entry in the database.
 * If the credentials are valid, it generates a token for the admin and returns the
 * admin's data (excluding the password) in the resFunction. If the credentials are invalid
 * or the admin doesn't exist, it responds with an appropriate error message.
 *
 * @param {Object} req - The request object containing the login credentials in the body.
 * @param {Object} res - The resFunction object used to send back the appropriate HTTP resFunction.
 */

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    logger.info("[Auth] Login attempt", { email });

    const admin = await Admin.findOne({ email });
    if (!admin) {
      logger.warn("[Auth] Admin with this email doesn't exist.", { email });
      return resFunction(
        res,
        400,
        "Invalid credentials",
        [],
        null,
        "Bad Request"
      );
    }

    //compares password with hashed password in database
    if (!(await admin.comparePassword(password))) {
      logger.warn("[Auth] Invalid credentials", { email });
      return resFunction(
        res,
        400,
        "Invalid credentials",
        [],
        null,
        "Bad Request"
      );
    }

    generateToken(admin, res);
    const adminData = admin.toObject();
    delete adminData.password;

    logger.info("[Auth] Login successful", { adminId: admin._id, email });
    resFunction(res, 200, "login successfull", adminData);
  } catch (err) {
    logger.error("[Auth] Login failed", {
      email: req.body.email, 
      error: err.message,
    });
    resFunction(res, 500, "Internal Server Error", [], null, err.message);
  }
};

/**
 * Handles the update of an admin's password.
 *
 * This function checks if the admin's current password is correct and if so, updates the
 * admin's password with a new one. If the current password is incorrect, it responds with an
 * appropriate error message. If the admin doesn't exist, it responds with an appropriate error
 * message as well.
 *
 * @param {Object} req - The request object containing the current and new passwords in the body.
 * @param {Object} res - The resFunction object used to send back the appropriate HTTP resFunction.
 */
const updatePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const { id: adminId } = req.user;

  try {
    logger.info("[Auth] Password update attempt", { adminId });

    if (currentPassword === newPassword) {
      logger.warn("[Auth] New password cannot be same as current password", {
        adminId,
      });
      return resFunction(
        res,
        400,
        "New password cannot be same as current password",
        [],
        null,
        "New password cannot be same as current password"
      );
    }

    const admin = await Admin.findById(adminId);
    if (!admin) {
      logger.warn("[Auth] Admin not found", { adminId });
      return resFunction(
        res,
        404,
        "Admin not found",
        null,
        null,
        "Admin not found"
      );
    }

    const isMatch = await admin.comparePassword(currentPassword);
    if (!isMatch) {
      logger.warn("[Auth] Current password incorrect", { adminId });
      return resFunction(
        res,
        400,
        "Current password incorrect",
        null,
        null,
        "Current password incorrect"
      );
    }

    admin.password = newPassword;
    if (admin.firstLogin) {
      admin.firstLogin = false;
      logger.info("[Auth] First login flag unset", { adminId });
    }

    await admin.save();
    const adminData = admin.toObject();
    delete adminData.password;

    logger.info("[Auth] Password updated successfully", { adminId });
    resFunction(res, 200, "Password updated successfully", adminData);
  } catch (err) {
    logger.error("[Auth] Password update failed", {
      adminId: adminId || "unknown",
      error: err.message,
    });
    resFunction(res, 500, "Error updating password", null, null, err.message);
  }
};

/**
 * Handles password reset requests by sending a reset link to the
 * user's email if the account exists.
 *
 * @param {Object} req - The request object containing the email in the body.
 * @param {Object} res - The resFunction object used to send back the appropriate HTTP resFunction.
 * @returns {Promise<void>}
 */
const forgotPassword = async (req, res) => {
  console.log("reqqq", req.body);
  const { email } = req.body;

  try {
    logger.info("[Auth] Password reset request", { email });

    const admin = await Admin.findOne({ email });
    if (!admin) {
      logger.warn("[Auth] No admin found for password reset", { email });
      return resFunction(
        res,
        200,
        "If an account exists, a reset link has been sent to your email"
      );
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    const resetTokenHash = await bcrypt.hash(resetToken, 10);
    admin.resetToken = resetTokenHash;
    admin.resetTokenExpiry = Date.now() + 3600000;
    await admin.save();

    const resetUrl = `${process.env.FRONTEND_URL}/resetpassword?token=${resetToken}&email=${email}`;
    await sendResetURL(email, resetUrl);

    logger.info("[Auth] Password reset link sent", { email });
    resFunction(
      res,
      200,
      "If an account exists, a reset link has been sent to your email"
    );
  } catch (err) {
    logger.error("[Auth] Password reset request failed", {
      email,
      error: err.message,
    });
    resFunction;
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

/**
 * Handles the password reset process for an admin user.
 *
 * This function checks if the provided token and email match an entry in the database. If the
 * credentials are valid, it updates the admin's password with a new one. If the token is invalid
 * or expired or the admin doesn't exist, it responds with an appropriate error message.
 *
 * @param {Object} req - The request object containing the token, email and new password in the
 *     body and query.
 * @param {Object} res - The resFunction object used to send back the appropriate HTTP resFunction.
 */
const resetPassword = async (req, res) => {
  const { token, email } = req.query;
  const { newPassword, confirmPassword } = req.body;
  console.log(newPassword, confirmPassword);
  if (newPassword !== confirmPassword) {
    return resFunction(
      res,
      400,
      "New password and confirm password doesn't match",
      null,
      null,
      "New password and confirm password doesn't match"
    );
  }

  try {
    logger.info("[Auth] Password reset attempt", { email });

    if (!token?.trim() || !email?.trim() || !newPassword?.trim()) {
      logger.warn("[Auth] Missing required fields for password reset", {
        email,
      });
      return resFunction(
        res,
        400,
        "Missing required fields",
        null,
        null,
        "Missing required fields"
      );
    }

    const admin = await Admin.findOne({ email });
    if (!admin) {
      logger.warn("[Auth] Invalid email for password reset", { email });
      return resFunction(
        res,
        400,
        "Invalid token or email",
        null,
        null,
        "Invalid token or email"
      );
    }

    if (!admin.resetToken || !admin.resetTokenExpiry) {
      logger.warn("[Auth] No reset token found", { email });
      return resFunction(
        res,
        400,
        "Invalid or expired reset link",
        null,
        null,
        "Invalid or expired reset link"
      );
    }

    const isTokenValid = await bcrypt.compare(token, admin.resetToken);
    if (!isTokenValid || admin.resetTokenExpiry < Date.now()) {
      logger.warn("[Auth] Invalid or expired reset token", { email });
      return resFunction(
        res,
        400,
        "Invalid or expired reset link",
        null,
        null,
        "Invalid or expired reset link"
      );
    }

    admin.password = newPassword;
    admin.resetToken = null;
    admin.resetTokenExpiry = null;
    await admin.save();

    logger.info("[Auth] Password reset successful", {
      adminId: admin._id,
      email,
    });
    resFunction(res, 200, "Password reset successfully", null, null, null);
  } catch (err) {
    logger.error("[Auth] Password reset failed", { email, error: err.message });
    res
      .status(500)
      .json({ message: "Error resetting password", error: err.message });
  }
};

/**
 * Clears the token cookie and sends a success resFunction back to the client.
 *
 * @param {Object} req - The request object
 * @param {Object} res - The resFunction object
 * @returns {Promise<void>}
 */

const logout = async (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
  });
  resFunction(res, 200, "Logout successful", null, null, null);
};

module.exports = {
  login,
  updatePassword,
  forgotPassword,
  resetPassword,
  logout,
};
