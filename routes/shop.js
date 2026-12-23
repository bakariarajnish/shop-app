const path = require("path");

const shopController = require("../controllers/shopController");
const csrfTokenAuth = require("../middleware/csrf");

const express = require("express");

const router = express.Router();
const isAuth = require("../middleware/is-auth");

router.get("/", shopController.getProducts); // later one we will use this to load few products on home page
router.get("/products", shopController.getAllProducts); // This is for product list page to load all products
router.get("/products/:productId", shopController.getProduct);
router.get("/cart", isAuth, shopController.cart); //Get all cart items
router.post("/cart", csrfTokenAuth, isAuth, shopController.postCart); //Post item to cart
router.post(
  "/delete-cart-item",
  csrfTokenAuth,
  isAuth,
  shopController.deleteCartProduct,
); //Delete item from cart
router.get("/orders", isAuth, shopController.orders); //get all orders
router.post("/create-order", csrfTokenAuth, isAuth, shopController.createOrder); //Post Order-Will place the order
module.exports = router;
