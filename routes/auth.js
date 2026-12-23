const express = require("express");

const authController = require("../controllers/authController");
const csrfTokenAuth = require("../middleware/csrf");

const router = express.Router();

router.get("/login", authController.getLogin);
router.post("/login", csrfTokenAuth, authController.postLogin);
router.get("/signup", authController.getSignup);
router.post("/signup", csrfTokenAuth, authController.postSignup);
router.post("/logout", csrfTokenAuth, authController.postLogout);
router.get("/reset", authController.getReset);
router.post("/reset", authController.postReset);

module.exports = router;
