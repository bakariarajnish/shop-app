const Cart = require("./cart");
const db = require("../util/database");

class Product {
  constructor(id, title, imageUrl, price, description) {
    this.id = id;
    this.productName = title;
    this.imageUrl = imageUrl;
    this.price = price;
    this.description = description;
  }

  //Save method will save new product and also the updated product
  saveProduct() {
    return db.execute("INSERT INTO products(productName, price, description, imageUrl) VALUES (?, ?, ?, ?)", [this.productName, this.price, this.description, this.imageUrl]);
  }

  static fetchAllProducts() {
    return db.execute("SELECT * from products");
  }

  static getproductById(productId) {
    return db.execute("SELECT * from products where id="+ productId);
  }

  static deleteProduct(pId) {
    
  }
};

module.exports = Product;
