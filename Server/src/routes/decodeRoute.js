const express = require("express");
const decodedToken = require("../controller/decodedToken.controller");
const router = express.Router();
router.get("/", decodedToken);
module.exports = router;
