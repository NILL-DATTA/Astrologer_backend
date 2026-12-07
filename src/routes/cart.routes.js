
const express = require("express");
const router = express.Router();

const CartController = require("../controllers/astrology/cart.controller");
const AuthMiddleware = require("../middlewares/auth.middleware");

router.use(AuthMiddleware.protect);

router.post("/add", CartController.addToCart);

router.get("/", CartController.getCart);

router.patch("/update/:itemId", CartController.updateCartItem);

router.delete("/remove/:itemId", CartController.removeCartItem);

router.delete("/clear", CartController.clearCart);

module.exports = router;
