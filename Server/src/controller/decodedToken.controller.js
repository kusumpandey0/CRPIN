// backend: routes/auth.js
const jwt = require("jsonwebtoken");
const decodedToken = async (req, res) => {
  const token = req.cookies.token;
  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    const admin = { id: decoded.id };
    return res.status(200).json({ admin });
  } catch (error) {
    return res.status(401).json({ message: "Invalid token" });
  }
};
module.exports = decodedToken;
