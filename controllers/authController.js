const User = require("../models/user");
const bcrypt = require("bcryptjs");
const nodeMailer = require("nodemailer");
const sendGridTransport = require("nodemailer-sendgrid-transport");
const crypto = require("crypto");
const { error } = require("console");
const { validationResult } = require("express-validator");
require("dotenv").config();

const transporter = nodeMailer.createTransport(
  sendGridTransport({
    auth: {
      api_key: process.env.SENDGRID_API_KEY,
    },
  }),
);

exports.getLogin = (req, res, next) => {
  res.render("auth/login", {
    pageTitle: "Login",
    activeLink: "/login",
    enteredData: {
      email: "",
      password: "",
    },
    validationErrors: [],
  });
};

exports.postLogin = (req, res, next) => {
  //res.setHeader("Set-Cookie", "loggedIn=true");
  const email = req.body.email;
  const password = req.body.password;
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(422).render("auth/login", {
      pageTitle: "Login",
      activeLink: "/login",
      errorMessage: result.array(),
      enteredData: {
        email: email,
        password: password,
      },
      validationErrors: result.array(),
    });
  }
  User.findOne({ email: email })
    .then((user) => {
      if (!user) {
        //console.log("Error 2");
        //req.flash("error", "Invalid email or password.");
        return res.status(422).render("auth/login", {
          pageTitle: "Login",
          activeLink: "/login",
          errorMessage: ["Invalid email or password."],
          enteredData: {
            email: email,
            password: password,
          },
          validationErrors: [],
        });
      }
      bcrypt
        .compare(password, user.password)
        .then((doMatch) => {
          if (doMatch) {
            req.session.user = {
              _id: user._id.toString(),
              userName: user.userName,
              email: user.email,
            };
            req.session.isLoggedIn = true;
            return req.session.save((error) => {
              console.log(error);
              res.redirect("/");
            });
          }
          req.flash("error", "Invalid email or password.");
          req.session.save((error) => {
            if (error) {
              console.log(error);
            }
            return res.redirect("/login");
          });
        })
        .catch((error) => {
          console.log("Error");
          return res.redirect("/login");
        });
    })
    .catch((error) => {
      console.log(error);
      req.flash("error", "Invalid email or password.");
      return res.redirect("/login");
    });
};

exports.postLogout = (req, res, next) => {
  req.session.destroy(() => {
    res.redirect("/");
  });
};

exports.getSignup = (req, res, next) => {
  res.render("auth/signUp", {
    pageTitle: "SignUp",
    activeLink: "/signup",
    enteredData: {
      email: "",
      password: "",
      confirmPassword: "",
    },
    validationErrors: [],
  });
};

exports.getReset = (req, res, next) => {
  res.render("auth/reset-password", {
    pageTitle: "Reset Password",
    activeLink: "/reset",
  });
};

exports.postReset = (req, res, next) => {
  const email = req.body.email;
  crypto.randomBytes(32, (error, buffer) => {
    if (error) {
      console.log(error);
      return res.redirect("/reset");
    }
    const token = buffer.toString("hex");
    User.findOne({ email: email })
      .then((user) => {
        if (!user) {
          req.flash("error", "No user with this email address.");
          return res.redirect("/reset");
        }
        user.resetToken = token;
        user.resetTokenExpiration = Date.now() + 3600000;
        return user.save();
      })
      .then((saveResult) => {
        console.log(saveResult);
        res.redirect("/");
        return transporter.sendMail({
          to: email,
          from: "rajnishbakariadocs@gmail.com",
          subject: "Reset Password",
          html: `<h1>You have requested for password reset.</h1>
            <p>Please use below link to reset your password. Link is valid only for 1 hour.</p>
            <a href="http://localhost:3000/reset-password/${token}">Click here</a>
          `,
        });
      })
      .catch((error) => {
        console.log(error);
      });
  });
};

exports.getUpdatePassword = (req, res, next) => {
  const token = req.params.token;
  User.findOne({
    resetToken: token,
    resetTokenExpiration: { $gt: Date.now() },
  })
    .then((user) => {
      if (user) {
        return res.render("auth/update-password", {
          pageTitle: "Update Password",
          activeLink: "/update-password",
          userId: user._id,
          resetToken: token,
          errorMessage: error,
        });
      }
      req.flash(
        "error",
        "Sorry, your password reset link has been expired. Please try again",
      );
      return res.redirect("/reset");
    })
    .catch((error) => {
      console.log(error);
    });
};

exports.postUpdatePassword = (req, res, next) => {
  const userId = req.body.userId;
  const resetToken = req.body.resetToken;
  const newPassword = req.body.password;
  let updatedUser;
  User.findOne({
    _id: userId,
    resetToken: resetToken,
    resetTokenExpiration: { $gt: Date.now() },
  })
    .then((user) => {
      if (user) {
        updatedUser = user;
        return bcrypt
          .hash(newPassword, 12)
          .then((hashedPassword) => {
            updatedUser.password = hashedPassword;
            updatedUser.resetToken = undefined;
            updatedUser.resetTokenExpiration = undefined;
            return updatedUser.save();
          })
          .then((passwordResetResult) => {
            console.log(passwordResetResult);
            res.redirect("/login");
          });
      }
      req.flash(
        "error",
        "Unable to find the user. Please check and try again.",
      );
      return res.redirect("/reset");
    })
    .catch((error) => {
      console.log(error);
    });
};

exports.postSignup = async (req, res, next) => {
  try {
    const result = validationResult(req);
    if (!result.isEmpty()) {
      console.log(result.array());
      return res.status(422).render("auth/signUp", {
        pageTitle: "SignUp",
        activeLink: "/signup",
        errorMessage: result.array(),
        enteredData: {
          email: req.body.email,
          password: req.body.password,
          confirmPassword: req.body.confirmPassword,
        },
        validationErrors: result.array(),
      });
    }
    const { email, password } = req.body;
    bcrypt
      .hash(password, 12)
      .then((encryptedPassword) => {
        const newUser = new User({
          email: email,
          password: encryptedPassword,
          cart: { items: [] },
        });
        return newUser.save();
      })
      .then((saveResult) => {
        console.log(saveResult);
        return transporter.sendMail({
          to: email,
          from: "rajnishbakariadocs@gmail.com",
          subject: "Signup Successful",
          html: "<h1>Successfully registered with Shop.com</h1>",
        });
      })
      .then((result) => {
        res.redirect("/login");
      });
  } catch (error) {
    console.log(error);
  }
};
