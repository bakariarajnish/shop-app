const Tokens = require("csrf");

const tokens = new Tokens();

module.exports = (req, res, next) => {
  const secret = req.session.csrfSecret;
  const token = req.body._csrf;
  if (!secret || !token || !tokens.verify(secret, token)) {
    req.flash("error", "Some issue with your token. Please check");

    return req.session.save((error) => {
      if (error) {
        console.log(error);
      }
      res.redirect("/login");
    });
  }
  next();
};
