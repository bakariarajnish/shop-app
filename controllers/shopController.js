const Product = require("../models/product");
const Cart = require("../models/cart");

//This controller function is to get all products
exports.getAllProducts = (req, res, next) => {
  Product.findAll().then(products => {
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
  Product.findAll().then(products => {
    res.render("shop/index", {
      products: products,
      hasProducts: products.length > 0,
      pageTitle: "Shop Home",
      activeLink: "/home",
    });
  }).catch(error => {
    console.log(error);
  });
};

//This controller is for handing product details page
exports.getProduct = (req, res, next) => {
  const productId = req.params.productId;
  Product.findByPk(productId).then(product => {
     res.render('shop/product-detail', {
      product: product,
      pageTitle: product.productName,
      activeLink: "/products"
    });
  }).catch(error => {
    console.log(error);
  }) 
}

//Shopping Cart controller - get cart data
exports.cart = (req, res, next) => {
  req.user.getCart().then(cart => {
    return cart.getProducts().then(products => {
      console.log('PRO', products);
      res.render("shop/cart", {
        products: products,
        pageTitle: "Cart",
        activeLink: "/cart",
    }); 
    }).catch(error => console.log(error));
    
  }).catch(error => console.log(error))
};

//shopping  Cart - post data to cart
exports.postCart= (req, res, next) => {
  const productId = req.body.productId;
  let quantity = 1;
  let fetchedCart;
  req.user.getCart()
  .then(cart => {
    fetchedCart = cart;
    return cart.getProducts({where: {id: productId}})
  })
  .then(products => {
    let product;
    if(products.length > 0) {
      product = products[0];
      quantity = product.cartItem.quantity + 1;
      return product;
    }
    return Product.findByPk(productId)
  })
  .then(product => {
    return fetchedCart.addProduct(product, {through: {quantity: quantity}})
  })
  .then(() => {
    res.redirect('/cart');
  })
  .catch(error => {
    console.log(error);
  })
}

exports.deleteCartProduct = (req, res, next) => {
  const productId = req.body.productId;
  let fetchedCart;
  req.user.getCart()
  .then(cart => {
    fetchedCart = cart;
    return cart.getProducts({where: {id: productId}});
  })
  .then(products => {
    let product = products[0];
    if(product.cartItem.quantity > 1) {
        let updatedQuantity = product.cartItem.quantity - 1;
        return fetchedCart.addProduct(product, {through: {quantity: updatedQuantity}})
    } 
    return product.cartItem.destroy();
  })
  .then(result => {
    console.log('deleted Cart Item Result', result);
    res.redirect('/cart');
  })
  .catch(error => {
    console.log(error);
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


