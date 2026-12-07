
const express = require("express");
const router = express.Router();

const CartController = require("../controllers/astrology/cart.controller");

router.post("/add", CartController.addToCart);

router.get("/", CartController.getCart);

router.patch("/update/:itemId", CartController.updateCartItem);

router.delete("/remove/:itemId", CartController.removeCartItem);

router.delete("/clear", CartController.clearCart);

module.exports = router;
