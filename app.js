const path = require("path");
const sequelize = require("./util/database");

const express = require("express");
const bodyParser = require("body-parser");
const engineHbs = require("express-handlebars");

const Product = require("./models/product");
const User = require("./models/user");
const Cart = require("./models/cart");
const CartItem = require("./models/cart-item");

const adminRoutes = require("./routes/admin");
const shopRoutes = require("./routes/shop");
const pageNotFoundController = require("./controllers/pageNotFound");

const app = express();
const db = require("./util/database");
const rootDir = require("./util/path");


app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.static(path.join(rootDir, "public")));

app.set("view engine", "ejs");
app.set("views", "views");

app.use((req, res, next) => {
    User.findByPk(1).then((user) => { 
        req.user = user;
        next();
    }).catch(error => console.log(error))
})

app.use("/admin", adminRoutes);
app.use(shopRoutes);



app.use(pageNotFoundController.pageNotFound);

Product.belongsTo(User, {constraints: true, onDelete: "CASCADE"});
User.hasMany(Product);
User.hasOne(Cart);
Product.belongsToMany(Cart, {through: CartItem});
Cart.belongsToMany(Product, {through: CartItem});

sequelize
//.sync({force: true})
.sync()
.then(result => {
    return User.findByPk(1)
})
.then(user => {
    if(!user) {
       return User.create({name: "Rajnish", address: "London", email: "rajnish@gmail.com"})
    }
    return user;
})
.then(user => {
    return user.createCart();
})
.then(cart => {
     app.listen(3000);
})
.catch(error => {
    console.log(error);
})


