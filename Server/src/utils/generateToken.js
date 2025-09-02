const jwt = require("jsonwebtoken");
const jwtsecret = process.env.JWT_SECRET_KEY;
const generateToken = (validUser, res) => {
  const token = jwt.sign({ id: validUser._id }, jwtsecret);

  res.cookie("token", token, {
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 1 day
  });
};
module.exports = generateToken;
