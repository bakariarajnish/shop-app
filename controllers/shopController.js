const Product = require("../models/product");
const Cart = require("../models/cart");

//This controller function is to get all products
exports.getAllProducts = (req, res, next) => {
  Product.fetchAllProducts().then(([products, rowsFields]) => {
    res.render("shop/product-list", {
      products: products,
      hasProducts: products.length > 0,
      pageTitle: "Shop",
      activeLink: "/products",
    });

  }).catch(error => {
    console.log(error);
  });
};

//This is to get few products which will show on home page
exports.getProducts = (req, res, next) => {
  Product.fetchAllProducts().then(([products, rowsFields]) => {
    res.render("shop/index", {
      products: products,
      hasProducts: products.length > 0,
      pageTitle: "Shop Home",
      activeLink: "/home",
    });
  }).catch(error => console.log(error));
};

//This controller is for handing product details page
exports.getProduct = (req, res, next) => {
  const productId = req.params.productId;
  Product.getproductById(productId).then(([product]) => {
    res.render('shop/product-detail', {
      product: product[0],
      pageTitle: product.productName,
      activeLink: "/products"
    });
  }).catch(error => {
    console.log(error);
  })
  
  
}

//Shopping Cart controller - get cart data
exports.cart = (req, res, next) => {
  Cart.getProductsFromCart((products) => {
    res.render("shop/cart", {
      products: products,
      pageTitle: "Cart",
      activeLink: "/cart",
    }); 
  })
};

//shopping  Cart - post data to cart
exports.postCart= (req, res, next) => {
  const productId = req.body.productId;
  Product.getproductById(productId, (product) => {
    Cart.addProductToCart(productId, product.price);
    res.redirect('/cart');
  })
}

exports.deleteCartProduct = (req, res, next) => {
  const productId = req.body.productId;
  Cart.deleteProductFromCart(productId, () => {
     res.redirect('/cart');
  })
}

//Shopping Orders controller
exports.orders = (req, res, next) => {
  res.render("shop/orders", {
    products: [],
    pageTitle: "Your Orders",
    activeLink: "/orders",
  });
};

//Checkout Controller

exports.checkout = (req, res, next) => {
  res.render("shop/checkout", {
    pageTitle: "Checkout",
  });
};
