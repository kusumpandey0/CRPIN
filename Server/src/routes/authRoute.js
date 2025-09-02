const express = require("express");
const {
  createEditor,
  login,
  updatePassword,
  changeEditorStatus,
  forgotPassword,
  resetPassword,
  logout,
} = require("../controller/auth.controller");
const { loginValidation } = require("../Validators/authValidator");
const auth = require("../middleware/authMiddleware.js");

const router = express.Router();

router.post("/login", loginValidation, login);
router.patch("/update", auth(), updatePassword);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.post("/logout", auth(), logout);

module.exports = router;
