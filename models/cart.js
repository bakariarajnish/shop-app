const fs = require("fs");
const path = require("path");

const pathToData = path.join(path.dirname(process.mainModule.filename), "data", "cart.json");

const readFileContent =  (cb) => {
    fs.readFile(pathToData, (error, fileContent) => {
        if(!error) {console.log('EE', error, fileContent)
            cb(fileContent)
        }
    })
}

module.exports = class Cart {

    //This function is to update the items to cart and totalPrice
    static addProductToCart(productId, productPrice) {

        readFileContent((fileContent) => {
            let cart = {products: [], totalPrice: 0};
            let existingProductIndex = -1;
             console.log('fileContent',  JSON.parse(fileContent));
            if(fileContent) {
                const cartProducts = JSON.parse(fileContent);
                cart = {...cartProducts};
                existingProductIndex = cartProducts.products.findIndex(product => product.id === productId);
                if(existingProductIndex > -1) {
                    cart.products[existingProductIndex].qty =  cart.products[existingProductIndex].qty + 1;
                }
                cart.totalPrice = (+cart.totalPrice + +productPrice).toFixed(2);
            }
            if(fileContent && existingProductIndex < 0) {
                cart.products.push({id: productId, qty: 1});
            } 
           console.log('cart', cart);
            fs.writeFile(pathToData, JSON.stringify(cart), (error) => {
                console.log(error)
            })      
        })
    }

    //delete product from cart
    //Only scenario which is covered if product is deleted 
    //Need to handle scenario when customer drop product from cart
    static deleteCartProduct(pId, productPrice) {
        readFileContent((fileContent) => {
            if(fileContent) {
                const cartProducts = JSON.parse(fileContent);
                const cart = {...cartProducts};
                const productToDeleteIndex = cart.products.findIndex(product => product.id === pId);
                if(productToDeleteIndex > -1) {
                    const productToDeleteQty = cart.products[productToDeleteIndex].qty;
                    cart.totalPrice = (+cart.totalPrice - (+productPrice * productToDeleteQty)).toFixed(2);
                    cart.products = cart.products.filter(product => product.id !== pId);
                    fs.writeFile(pathToData, JSON.stringify(cart), (error) => {
                        console.log(error)
                    }) 
                }
                
            }
           
        })
    }

    //get all products from cart
    //passing callback function when we have response
    //passing cart data
    static getProductsFromCart(cb) {
        readFileContent((fileContent) => {
            let cartProducts = {};
            if(fileContent) {
                cartProducts = {...JSON.parse(fileContent)};
                const Product = require("./product");
                Product.fetchAllProducts((products) => {
                    for(let product of products){
                        const productIndex = cartProducts.products.findIndex(cartProduct =>cartProduct.id === product.id);
                        if(productIndex > -1) {
                            cartProducts.products[productIndex] = {qty: cartProducts.products[productIndex].qty, ...product};
                        }
                    }
                     cb(cartProducts);
                })
            }
        });
    }

    static deleteProductFromCart(productId, cb) {   
         const Product = require("./product");
        readFileContent((fileContent) => {
            let cartProducts = {};
            if(fileContent) {
                cartProducts = {...JSON.parse(fileContent)};
                const productIndex = cartProducts.products.findIndex(cartProduct =>cartProduct.id === productId);
                
                Product.fetchAllProducts((products) => {
                    for(let product of products){
                        if(productIndex > -1 && cartProducts.products[productIndex].id === product.id) {
                            if(cartProducts.products[productIndex].qty > 1) {
                                cartProducts.products[productIndex].qty = +cartProducts.products[productIndex].qty -1;
                            } else {
                                cartProducts.products.splice(productIndex, 1);
                            }
                            cartProducts.totalPrice = (+cartProducts.totalPrice - product.price).toFixed(2);
                             break;
                        }              
                    }
                    fs.writeFile(pathToData, JSON.stringify(cartProducts), (error) => {
                        console.log('ERROR',error);
                        cb();
                    })  
                   
                });
                
            }
        })
    }
}