const { isGuest } = require("../middlewares/auth");
const express = require("express");
const router = express.Router();
const authController = require("../controller/auth");

router.get("/register", isGuest, authController.registerPage);
router.post("/register", isGuest, authController.register);
router.get("/login", isGuest, authController.loginPage);
router.post("/login", isGuest, authController.login);
router.post("/logout", authController.logout);


module.exports = router;