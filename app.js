const path = require("path");
const mongoose = require("mongoose");
const express = require("express");
const bodyParser = require("body-parser");

const User = require("./models/user");

const adminRoutes = require("./routes/admin");
const shopRoutes = require("./routes/shop");
const pageNotFoundController = require("./controllers/pageNotFound");

const app = express();
const rootDir = require("./util/path");

app.use((req, res, next) => {
  User.findById("6b1b13e79f11ce2c11e9006b")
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

app.use(pageNotFoundController.pageNotFound);

mongoose
  .connect(
    "mongodb+srv://rajnishbakariadocs_db_user:@cluster0.jszhr4x.mongodb.net/shop_app",
  )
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
