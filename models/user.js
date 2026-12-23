const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const userSchema = new Schema({
  email: {
    type: String,
    required: true,
  },
  password: {
    type: String,
    required: true,
  },
  resetToken: String,
  resetTokenExpiration: Date,
  cart: {
    type: {
      items: [
        {
          productId: {
            type: Schema.Types.ObjectId,
            ref: "Product",
            required: true,
          },
          quantity: {
            type: String,
            required: true,
          },
        },
      ],
    },
  },
});

userSchema.methods.addToCart = function (product) {
  const updatedCartItem = [...this.cart.items];
  const productIndex = this.cart.items.findIndex(
    (item) => item.productId.toString() === product._id.toString(),
  );
  console.log("productIndex", productIndex);
  if (productIndex >= 0) {
    updatedCartItem[productIndex].quantity =
      +updatedCartItem[productIndex].quantity + 1;
  } else {
    updatedCartItem.push({ productId: product._id, quantity: 1 });
  }
  this.cart = { items: updatedCartItem };
  return this.save();
};

userSchema.methods.removeProductFromCart = function (productId) {
  const updatedCartItems = this.cart.items.filter(
    (item) => item.productId.toString() !== productId.toString(),
  );
  this.cart.items = updatedCartItems;
  return this.save();
};

userSchema.methods.clearCart = function () {
  this.cart = { items: [] };
  return this.save();
};

module.exports = mongoose.model("User", userSchema);
