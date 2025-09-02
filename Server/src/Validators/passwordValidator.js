const { handleValidation } = require("../utils/validationHandler");

const passwordValidatorSchema = Joi.string()
  .trim()
  .min(8)
  .max(50)
  .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[^\s]{8,50}$/)
  .messages({
    "string.empty": "Password is required",
    "string.min": "Password must be at least 8 characters",
    "string.max": "Password cannot exceed 50 characters",
    "string.pattern.base":
      "Password must include at least one uppercase letter, one lowercase letter, one number, and one special character (!@#$%^&*)",
  });
  const passwordValidator=handleValidation(passwordValidatorSchema);
  module.exports={passwordValidator}