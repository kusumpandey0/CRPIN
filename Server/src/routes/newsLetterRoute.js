const express = require("express");

const {
  newsLetterFetch,
  newsLetterCreate,
} = require("../controller/newsLetter.controller");
const auth = require("../middleware/authMiddleware");
const router = express.Router();

router.post("/", newsLetterCreate);
router.get("/", auth(), newsLetterFetch);
module.exports = router;
