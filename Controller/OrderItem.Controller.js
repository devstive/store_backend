
const { OrderItem, Order, Product, ProductVariant } = require("../Model");

// GET ALL ORDER ITEMS
const getAll = async (req, res, next) => {
  try {
    const orderItems = await OrderItem.findAll();

    return res.status(200).json({
      success: true,
      message: "Order items fetched successfully",
      data: orderItems,
    });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE ORDER ITEM
const getOne = async (req, res, next) => {
  try {
    const orderItem = await OrderItem.findByPk(req.params.id);

    if (!orderItem) {
      return res.status(404).json({
        success: false,
        message: "Order item not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Order item fetched successfully",
      data: orderItem,
    });
  } catch (error) {
    next(error);
  }
};

// CREATE ORDER ITEM
const create = async (req, res, next) => {
  try {
    const {
      orderId,
      productId,
      supplierId,
      variantId,
      productName,
      quantity,
      price,
    } = req.body;

    if (!orderId || !productId || quantity === undefined || price === undefined) {
      return res.status(400).json({
        success: false,
        message: "Order ID, Product ID, Quantity and Price are required",
      });
    }

    const validQuantity = Number(quantity);
    const validPrice = Number(price);

    if (!Number.isInteger(validQuantity) || validQuantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer",
      });
    }

    if (!Number.isFinite(validPrice) || validPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Price must be a valid non-negative number",
      });
    }

    const order = await Order.findByPk(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const product = await Product.findByPk(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (variantId) {
      const variant = await ProductVariant.findOne({
        where: { id: variantId, productId },
      });

      if (!variant) {
        return res.status(404).json({
          success: false,
          message: "Product variant not found for this product",
        });
      }
    }

    const calculatedSubtotal = Number(
      (validQuantity * validPrice).toFixed(2)
    );

    const orderItem = await OrderItem.create({
      orderId,
      productId,
      supplierId: supplierId || null,
      variantId: variantId || null,
      productName: productName || product.name,
      quantity: validQuantity,
      price: validPrice,
      subtotal: calculatedSubtotal,
    });

    return res.status(201).json({
      success: true,
      message: "Order item created successfully",
      data: orderItem,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE ORDER ITEM
const update = async (req, res, next) => {
  try {
    const orderItem = await OrderItem.findByPk(req.params.id);

    if (!orderItem) {
      return res.status(404).json({
        success: false,
        message: "Order item not found",
      });
    }

    const quantity =
      req.body.quantity !== undefined
        ? Number(req.body.quantity)
        : orderItem.quantity;

    const price =
      req.body.price !== undefined
        ? Number(req.body.price)
        : Number(orderItem.price);

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer",
      });
    }

    if (!Number.isFinite(price) || price < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid price",
      });
    }

    const allowedFields = [
      "orderId",
      "productId",
      "supplierId",
      "variantId",
      "productName",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    updates.quantity = quantity;
    updates.price = price;
    updates.subtotal = Number((quantity * price).toFixed(2));

    await orderItem.update(updates);

    return res.status(200).json({
      success: true,
      message: "Order item updated successfully",
      data: orderItem,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE ORDER ITEM
const remove = async (req, res, next) => {
  try {
    const orderItem = await OrderItem.findByPk(req.params.id);

    if (!orderItem) {
      return res.status(404).json({
        success: false,
        message: "Order item not found",
      });
    }

    await orderItem.destroy();

    return res.status(200).json({
      success: true,
      message: "Order item deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAll,
  getOne,
  create,
  update,
  remove,
};

