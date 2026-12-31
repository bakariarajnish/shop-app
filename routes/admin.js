const path = require("path");
const express = require("express");
const isAuth = require("../middleware/is-auth");
const csrfTokenAuth = require("../middleware/csrf");
const { body } = require("express-validator");

const adminController = require("../controllers/adminController.js");

const router = express.Router();

const rootPath = require("../util/path");

// /admin/add-product => GET
router.get("/add-product", isAuth, adminController.getAddProduct);

// //admin/edit-product  => GET
router.get("/edit-product/:productId", isAuth, adminController.getEditProduct);

// /admin/add-product =>POST
router.post(
  "/add-product",
  csrfTokenAuth,
  isAuth,
  [
    body(
      "productName",
      "Product name should be atleast 3 characters long and alphanumeric.",
    )
      .trim()
      .isString()
      .isLength({ min: 3 }),
    body("price").isNumeric().withMessage("Price should be numeric."),
    body("imageUrl").isURL().withMessage("Please enter product image URL."),
    body("description")
      .isLength({ min: 10 })
      .withMessage(
        "Please enter atleast 10 characters in product description.",
      ),
  ],
  adminController.postAddProduct,
);

// // /admin/edit-product. => POST
router.post(
  "/edit-product",
  csrfTokenAuth,
  isAuth,
  [
    body(
      "productName",
      "Product name should be atleast 3 characters long and alphanumeric.",
    )
      .trim()
      .isString()
      .isLength({ min: 3 }),
    body("price").isNumeric().withMessage("Price should be numeric."),
    body("imageUrl").isURL().withMessage("Please enter product image URL."),
    body("description")
      .isLength({ min: 10 })
      .withMessage(
        "Please enter atleast 10 characters in product description.",
      ),
  ],
  adminController.postEditProduct,
);

// // /admin/delete-product. => delete
router.post(
  "/delete-product",
  csrfTokenAuth,
  isAuth,
  adminController.deleteProduct,
);

// // /admin/product-list => GET

router.get("/product-list", isAuth, adminController.adminProductList);

module.exports = router;
