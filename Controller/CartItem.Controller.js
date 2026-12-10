const { CartItem } = require("../Model");

// GET ALL CART ITEMS
const getAll = async (req, res, next) => {
  try {
    const cartItems = await CartItem.findAll();

    res.status(200).json({
      success: true,
      message: "Cart items fetched successfully",
      data: cartItems
    });

  } catch (error) {
    next(error);
  }
};


// GET SINGLE CART ITEM
const getOne = async (req, res, next) => {
  try {
    const { id } = req.params;

    const cartItem = await CartItem.findByPk(id);

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Cart item fetched successfully",
      data: cartItem
    });

  } catch (error) {
    next(error);
  }
};


// CREATE CART ITEM
const create = async (req, res, next) => {
  try {
    const {
      cartId,
      productId,
      variantId,
      quantity,
      unitPrice
    } = req.body;

    if (!cartId || !productId || !unitPrice) {
      return res.status(400).json({
        success: false,
        message: "Cart ID, Product ID and Unit Price are required"
      });
    }

    if (
      !Number.isInteger(Number(quantity ?? 1)) ||
      Number(quantity ?? 1) < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer"
      });
    }

    if (!Number.isFinite(Number(unitPrice)) || Number(unitPrice) < 0) {
      return res.status(400).json({
        success: false,
        message: "Unit price must be a valid non-negative number"
      });
    }

    const cartItem = await CartItem.create({
      cartId,
      productId,
      variantId: variantId || null,
      quantity: quantity ?? 1,
      unitPrice
    });

    res.status(201).json({
      success: true,
      message: "Cart item created successfully",
      data: cartItem
    });

  } catch (error) {
    next(error);
  }
};


// UPDATE CART ITEM
const update = async (req, res, next) => {
  try {
    const { id } = req.params;

    const cartItem = await CartItem.findByPk(id);

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found"
      });
    }

    const allowedFields = [
      "cartId",
      "productId",
      "variantId",
      "quantity",
      "unitPrice"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (
      updates.quantity !== undefined &&
      (!Number.isInteger(Number(updates.quantity)) ||
        Number(updates.quantity) < 1)
    ) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer"
      });
    }

    if (
      updates.unitPrice !== undefined &&
      (!Number.isFinite(Number(updates.unitPrice)) ||
        Number(updates.unitPrice) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid unit price"
      });
    }

    await cartItem.update(updates);

    res.status(200).json({
      success: true,
      message: "Cart item updated successfully",
      data: cartItem
    });

  } catch (error) {
    next(error);
  }
};


// DELETE CART ITEM
const remove = async (req, res, next) => {
  try {
    const { id } = req.params;

    const cartItem = await CartItem.findByPk(id);

    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found"
      });
    }

    await cartItem.destroy();

    res.status(200).json({
      success: true,
      message: "Cart item deleted successfully"
    });

  } catch (error) {
    next(error);
  }
};


// EXPORT FUNCTIONS
module.exports = {
  getAll,
  getOne,
  create,
  update,
  remove
};
