
const express = require("express");
const router = express.Router();

const CartController = require("../controllers/astrology/cart.controller");
const verifyAccessToken = require("../middlewares/verify.middleware");

router.post("/add", (req, res, next) => {
    console.log("CART ROUTE HIT");
    next();
}, verifyAccessToken, CartController.addToCart);
router.get("/", verifyAccessToken, CartController.getCart);

router.patch("/update/:itemId", verifyAccessToken, CartController.updateCartItem);

router.delete("/remove/:itemId", verifyAccessToken, CartController.removeCartItem);

router.delete("/clear", verifyAccessToken, CartController.clearCart);

module.exports = router;
