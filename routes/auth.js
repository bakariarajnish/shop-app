const express = require("express");
const { body, check } = require("express-validator");
const User = require("../models/user");

const authController = require("../controllers/authController");
const csrfTokenAuth = require("../middleware/csrf");

const router = express.Router();

router.get("/login", authController.getLogin);
router.post(
  "/login",
  csrfTokenAuth,
  [
    body("email").isEmail().withMessage("Please enter valid email address."),
    body(
      "password",
      "Password should be min 6 characters long and alphanumeric value is allowed.",
    )
      .isLength({ min: 6 })
      .isAlphanumeric(),
  ],
  authController.postLogin,
);
router.get("/signup", authController.getSignup);
router.post(
  "/signup",
  csrfTokenAuth,
  [
    body("email")
      .isEmail()
      .withMessage("Please enter valid email address.")
      .custom((value) => {
        return User.findOne({ email: value }).then((user) => {
          if (user) {
            return Promise.reject(
              "Email already exists. Please use different email address.",
            );
          }
        });
        // if (value.includes("test")) {
        //   throw new Error(
        //     "This email address is not allowed. Please enter different address.",
        //   );
        // }
        // return true;
      })
      .escape(),
    check(
      "password",
      "Please enter password atleast 6 characters long and only alphanumeric values allowed.",
    )
      .isLength({ min: 6 })
      .isAlphanumeric()
      .escape(),
    body("confirmPassword")
      .custom((value, { req }) => {
        if (value !== req.body.password) {
          console.log("NOT matched");
          throw new Error("Passwords should match");
        }
        return true;
      })
      .escape(),
  ],
  authController.postSignup,
);
router.post("/logout", csrfTokenAuth, authController.postLogout);
router.get("/reset", authController.getReset);
router.post("/reset", authController.postReset);

router.get("/reset-password/:token", authController.getUpdatePassword);
router.post("/update-password", authController.postUpdatePassword);

module.exports = router;
