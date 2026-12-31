const product = require("../models/product");
const Product = require("../models/product");
const { validationResult } = require("express-validator");

exports.getAddProduct = (req, res, next) => {
  res.render("admin/add-or-edit-product", {
    pageTitle: "Add Products",
    activeLink: "/add-product",
    editing: false,
    isAuthenticated: req.session.isLoggedIn,
    validationErrors: [],
    enteredData: {
      productName: "",
      price: "",
      imageUrl: "",
      description: "",
    },
  });
};

//controller to show edit product data
exports.getEditProduct = (req, res, next) => {
  const productId = req.params.productId;
  const isEditing = req.query.editing;
  if (!isEditing) {
    res.redirect("/");
  }

  Product.findById(productId)
    .then((product) => {
      if (!product) {
        return res.redirect("/");
      }
      res.render("admin/add-or-edit-product", {
        pageTitle: "Edit Product",
        activeLink: "",
        editing: isEditing,
        product: product,
        isAuthenticated: req.session.isLoggedIn,
        validationErrors: [],
      });
    })
    .catch((error) => console.log(error));
};

exports.postEditProduct = (req, res, next) => {
  const productId = req.body.productId;
  const updatedProductName = req.body.productName;
  const updatedProductPrice = req.body.price;
  const updatedProductImageUrl = req.body.imageUrl;
  const updatedProductDescription = req.body.description;
  const result = validationResult(req);
  console.log("HERE", result.array());
  if (!result.isEmpty()) {
    console.log("EE", result.array());
    return res.render("admin/add-or-edit-product", {
      pageTitle: "Edit Products",
      activeLink: "",
      editing: true,
      isAuthenticated: req.session.isLoggedIn,
      validationErrors: result.array(),
      errorMessage: result.array(),
      product: {
        productName: req.body.productName,
        price: req.body.price,
        imageUrl: req.body.imageUrl,
        description: req.body.description,
        _id: req.body.productId,
      },
    });
  }
  Product.findById(productId)
    .then((product) => {
      if (product.userId.toString() !== req.session.user._id.toString()) {
        console.log("SOME");
        return res.redirect("/");
      }
      product.productName = updatedProductName;
      product.price = updatedProductPrice;
      product.description = updatedProductDescription;
      product.imageUrl = updatedProductImageUrl;
      return product.save().then((result) => {
        res.redirect("/admin/product-list");
      });
    })
    .catch((error) => {
      console.log(error);
    });
};

exports.postAddProduct = (req, res, next) => {
  const productName = req.body.productName;
  const imageUrl = req.body.imageUrl;
  const price = req.body.price;
  const description = req.body.description;
  const result = validationResult(req);
  if (!result.isEmpty()) {
    console.log(result.array());
    return res.render("admin/add-or-edit-product", {
      pageTitle: "Add Products",
      activeLink: "/add-product",
      editing: false,
      isAuthenticated: req.session.isLoggedIn,
      validationErrors: result.array(),
      errorMessage: result.array(),
      product: {
        productName: req.body.productName,
        price: req.body.price,
        imageUrl: req.body.imageUrl,
        description: req.body.description,
      },
    });
  }
  const product = new Product({
    productName: productName,
    price: price,
    description: description,
    imageUrl: imageUrl,
    userId: req.session.user,
    isAuthenticated: req.session.isLoggedIn,
  });
  product
    .save()
    .then((result) => {
      console.log(result);
      res.redirect("/");
    })
    .catch((error) => {
      console.log(error);
    });
};

//Admin Product list controller
exports.adminProductList = (req, res, next) => {
  Product.find({ userId: req.session.user._id })
    .then((products) => {
      res.render("admin/product-list", {
        products: products,
        hasProducts: products.length > 0,
        pageTitle: "Admin Product List",
        activeLink: "/admin/product-list",
        isAuthenticated: req.session.isLoggedIn,
      });
    })
    .catch((error) => console.log(error));
};

//Delete Product
exports.deleteProduct = (req, res, next) => {
  const productId = req.body.productId;
  //Product.findByIdAndDelete(productId)
  Product.deleteOne({ _id: productId, userId: req.session.user._id })
    .then((result) => {
      console.log(result);
      res.redirect("/admin/product-list");
    })
    .catch((error) => {
      console.log(error);
    });
};
