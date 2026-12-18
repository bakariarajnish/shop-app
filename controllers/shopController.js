const Product = require("../models/product");
const Order = require("../models/order");
const User = require("../models/user");

//This controller function is to get all products
exports.getAllProducts = (req, res, next) => {
  console.log(req.session.isLoggedIn);
  Product.find()
    .then((products) => {
      res.render("shop/product-list", {
        products: products,
        hasProducts: products.length > 0,
        pageTitle: "Shop",
        activeLink: "/products",
        isAuthenticated: req.session.isLoggedIn,
      });
    })
    .catch((error) => {
      console.log(error);
    });
};

//This is to get few products which will show on home page
exports.getProducts = (req, res, next) => {
  Product.find()
    .then((products) => {
      res.render("shop/index", {
        products: products,
        hasProducts: products.length > 0,
        pageTitle: "Shop Home",
        activeLink: "/home",
        isAuthenticated: req.session.isLoggedIn,
      });
    })
    .catch((error) => {
      console.log(error);
    });
};

//This controller is for handing product details page
exports.getProduct = (req, res, next) => {
  const productId = req.params.productId;
  Product.findById(productId)
    .then((product) => {
      res.render("shop/product-detail", {
        product: product,
        pageTitle: product.productName,
        activeLink: "/products",
        isAuthenticated: req.session.isLoggedIn,
      });
    })
    .catch((error) => {
      console.log(error);
    });
};

//Shopping Cart controller - get cart data
exports.cart = (req, res, next) => {
  //User.findById(req.session.user._id)
  req.user
    .populate("cart.items.productId")
    .then((products) => {
      res.render("shop/cart", {
        products: products.cart.items,
        pageTitle: "Cart",
        activeLink: "/cart",
        isAuthenticated: req.session.isLoggedIn,
      });
    })
    .catch((error) => console.log(error));
};

//shopping  Cart - post data to cart
exports.postCart = (req, res, next) => {
  const productId = req.body.productId;
  return Product.findById(productId)
    .then(async (product) => {
      //user = await User.findById(req.session.user._id);
      return req.user.addToCart(product);
    })
    .then((result) => {
      res.redirect("/cart");
    })
    .catch((error) => console.log(error));
};

exports.deleteCartProduct = (req, res, next) => {
  const productId = req.body.productId;
  req.user
    .removeProductFromCart(productId)
    .then(() => {
      res.redirect("/cart");
    })
    .catch((error) => console.log(error));
};

//Shopping Orders controller
exports.orders = (req, res, next) => {
  Order.find({ "user.userId": req.session.user._id })
    .then((orders) => {
      res.render("shop/orders", {
        orders: orders,
        pageTitle: "Your Orders",
        activeLink: "/orders",
        isAuthenticated: req.session.isLoggedIn,
      });
    })
    .catch((error) => console.log(error));
};

//Create Order - Post
exports.createOrder = (req, res, next) => {
  // User.findById(req.session.user._id)
  req.user
    .populate("cart.items.productId")
    .then((products) => {
      const productData = products.cart.items.map((item) => {
        return {
          product: {
            productId: item.productId._id,
            productName: item.productId.productName,
            price: item.productId.price,
          },
          quantity: item.quantity,
        };
      });
      const order = new Order({
        user: {
          userName: req.user.userName,
          userId: req.user,
        },
        products: productData,
      });
      return order.save();
    })
    .then(async (result) => {
      const user = await User.findById(req.user._id);
      user.clearCart();
      res.redirect("/orders");
    })
    .catch((error) => console.log(error));
};
