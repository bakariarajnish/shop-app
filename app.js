const path = require("path");
const mongoose = require("mongoose");
const express = require("express");
const bodyParser = require("body-parser");

const User = require("./models/user");
const session = require("express-session");
const mongoDBStore = require("connect-mongodb-session")(session);
const MONGODB_URI = "";

const adminRoutes = require("./routes/admin");
const shopRoutes = require("./routes/shop");
const authRoutes = require("./routes/auth");
const pageNotFoundController = require("./controllers/pageNotFound");

const app = express();
const rootDir = require("./util/path");
const store = mongoDBStore({
  uri: MONGODB_URI,
  collection: "sessions",
});

app.use(
  session({
    secret: "My Secret",
    resave: false,
    saveUninitialized: false,
    store: store,
  }),
);

app.use((req, res, next) => {
  if (!req.session.user) {
    return next();
  }
  User.findById(req.session.user._id)
    .then((user) => {
      req.user = user;
      next();
    })
    .catch((error) => console.log(error));
});

app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.static(path.join(rootDir, "public")));

app.set("view engine", "ejs");
app.set("views", "views");

app.use("/admin", adminRoutes);
app.use(shopRoutes);
app.use(authRoutes);

app.use(pageNotFoundController.pageNotFound);

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    User.findOne().then((user) => {
      if (!user) {
        const newUser = new User({
          userName: "Rajnish",
          email: "rajnish@gmail.com",
          cart: { items: [] },
        });

        newUser.save();
      }
    });
    app.listen(3000);
  })
  .catch((error) => {
    console.log(error);
  });
