
const mongoose = require("mongoose");
const asyncHandler = require("../../utils/asyncHandler");

const Cart = require("../../models/cart.model");
const Gemstone = require("../../models/adminModel/gemsstone.model");


class CartController {
    static addToCart = asyncHandler(async (req, res) => {

        console.log("CART CONTROLLER HIT");
        console.log("USER:", req.user);
        const userId = req.user.id;
        const { gemstoneId, quantity } = req.body;

        const gemstone = await Gemstone.findOne({
            _id: gemstoneId,
            status: "active",
            isDeleted: false
        });

        if (!gemstone) {
            return res.status(404).json({
                success: false,
                message: "Gemstone not found or unavailable"
            });
        }

        let cart = await Cart.findOne({ user: userId });

        if (!cart) {
            cart = await Cart.create({
                user: userId,
                items: [{
                    gemstone: gemstoneId,
                    quantity
                }]
            });
        } else {
            const existingItem = cart.items.find(
                item => item.gemstone.toString() === gemstoneId
            );

            if (existingItem) {
                existingItem.quantity += quantity;
            } else {
                cart.items.push({
                    gemstone: gemstoneId,
                    quantity
                });
            }

            await cart.save();
        }

        return res.status(200).json({
            success: true,
            message: "Gemstone added to cart successfully",
            data: cart
        });
    });

    static getCart = asyncHandler(async (req, res) => {
        const userId = req.user.id;

        const cart = await Cart.findOne({ user: userId })
            .populate({
                path: "items.gemstone",
                match: {
                    status: "active",
                    isDeleted: false
                },
                select: "name slug image price category planet"
            });

        if (!cart) {
            return res.status(200).json({
                success: true,
                message: "Your cart is empty",
                data: {
                    items: [],
                    totalItems: 0,
                    subtotal: 0
                }
            });
        }

        const validItems = cart.items.filter(
            item => item.gemstone !== null
        );

        const items = validItems.map(item => ({
            _id: item._id,
            gemstone: item.gemstone,
            quantity: item.quantity,
            itemTotal: item.gemstone.price * item.quantity
        }));

        const totalItems = items.reduce(
            (sum, item) => sum + item.quantity,
            0
        );

        const subtotal = items.reduce(
            (sum, item) => sum + item.itemTotal,
            0
        );

        return res.status(200).json({
            success: true,
            message: "Cart fetched successfully",
            data: {
                items,
                totalItems,
                subtotal
            }
        });
    });

    static updateCartItem = asyncHandler(async (req, res) => {
        const userId = req.user.id;
        const { itemId } = req.validated.params;
        const { quantity } = req.body;

        const cart = await Cart.findOne({ user: userId });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        const item = cart.items.id(itemId);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found"
            });
        }

        const gemstone = await Gemstone.findOne({
            _id: item.gemstone,
            status: "active",
            isDeleted: false
        });

        if (!gemstone) {
            return res.status(404).json({
                success: false,
                message: "Gemstone is no longer available"
            });
        }

        item.quantity = quantity;
        await cart.save();

        return res.status(200).json({
            success: true,
            message: "Cart quantity updated successfully",
            data: cart
        });
    });

    static removeCartItem = asyncHandler(async (req, res) => {
        const userId = req.user.id;
        const { itemId } = req.validated.params;

        const cart = await Cart.findOne({ user: userId });

        if (!cart) {
            return res.status(404).json({
                success: false,
                message: "Cart not found"
            });
        }

        const item = cart.items.id(itemId);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found"
            });
        }

        item.deleteOne();
        await cart.save();

        return res.status(200).json({
            success: true,
            message: "Cart item removed successfully"
        });
    });

    static clearCart = asyncHandler(async (req, res) => {
        await Cart.findOneAndUpdate(
            { user: req.user.id },
            { $set: { items: [] } }
        );

        return res.status(200).json({
            success: true,
            message: "Cart cleared successfully"
        });
    });
}

module.exports = CartController;
