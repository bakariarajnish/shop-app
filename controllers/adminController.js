const Product = require("../models/product");

exports.getAddProduct = (req, res, next) => {
  res.render("admin/add-or-edit-product", {
    pageTitle: "Add Products",
    activeLink: "/add-product",
    editing: false,
  });
};

//controller to show edit product data
exports.getEditProduct = (req, res, next) => {
  const productId = req.params.productId;
  const isEditing = req.query.editing;
  if(!isEditing) {
    res.redirect('/');
  }

  //Product.findByPk(productId)
  req.user.getProducts({where: {id: productId}})
  .then(products => {
     if(!products) {
      return res.redirect('/')
    }
    res.render('admin/add-or-edit-product', {
      pageTitle: "Edit Product",
      activeLink: "",
      editing: isEditing,
      product: products[0]
    })
  })
  .catch(error => console.log(error))
  
}

exports.postEditProduct = (req, res, next) => {
  const productId = req.body.productId;
  const updatedProductName = req.body.productName;
  const updatedProductPrice= req.body.price;
  const updatedProductImageUrl = req.body.imageUrl;
  const updatedProductDescription = req.body.description;
  Product.findByPk(productId)
  .then(product => {
    product.productName = updatedProductName;
    product.price = updatedProductPrice;
    product.description = updatedProductDescription;
    product.imageUrl = updatedProductImageUrl;
    return product.save();
  })
  .then(result =>{
    res.redirect("/admin/product-list");
  })
  .catch(error => {
    console.log(error);
  })
  
}


exports.postAddProduct = (req, res, next) => {
  const productName = req.body.productName;
  const imageUrl = req.body.imageUrl;
  const price = req.body.price;
  const description = req.body.description;
  
  req.user.createProduct({
    productName: productName,
    price: price,
    description: description,
    imageUrl: imageUrl,
  }).then(result => {
    res.redirect("/");
  }).catch(error => {
    console.log(error);
  })  

  // Product.create({
  //   productName: productName,
  //   price: price,
  //   description: description,
  //   imageUrl: imageUrl,
  //   userId: req.user.id
  // }).then(result => {
  //   res.redirect("/");
  // }).catch(error => {
  //   console.log(error);
  // })  
};

//Admin Product list controller
exports.adminProductList = (req, res, next) => {
  //Product.findAll()
  req.user.getProducts()
  .then(products => {
    res.render("admin/product-list", {
      products: products,
      hasProducts: products.length > 0,
      pageTitle: "Admin Product List",
      activeLink: "/admin/product-list",
    });
  }).catch(error => console.log(error));

};

//Delete Product
exports.deleteProduct = (req, res, next) => {
  const productId = req.body.productId;
  Product.destroy({
    where: {id: productId}
  }).then(result =>{
    console.log(result);
    res.redirect("/admin/product-list");
  }).catch(error => {
    console.log(error);
  });
};
