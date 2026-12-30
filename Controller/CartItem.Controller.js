const {
  Cart,
  CartItem,
  Product,
  ProductVariant,
  Inventory,
} = require("../Model");

// GET ALL ITEMS OF LOGGED-IN CUSTOMER
const getAll = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({
      where: { userId: req.user.id },
    });

    if (!cart) {
      return res.status(200).json({
        success: true,
        message: "Your cart is empty",
        data: [],
      });
    }

    const items = await CartItem.findAll({
      where: { cartId: cart.id },
      include: [
        { model: Product },
        { model: ProductVariant },
      ],
    });

    return res.status(200).json({
      success: true,
      message: "Cart items fetched successfully",
      data: items,
    });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE CART ITEM
const getOne = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({
      where: { userId: req.user.id },
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    const item = await CartItem.findOne({
      where: {
        id: req.params.id,
        cartId: cart.id,
      },
      include: [
        { model: Product },
        { model: ProductVariant },
      ],
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

// ADD PRODUCT TO CART
const create = async (req, res, next) => {
  try {
    const productId = Number(req.body.productId);
    const quantity = Number(req.body.quantity ?? 1);
    const variantId =
      req.body.variantId == null || req.body.variantId === ""
        ? null
        : Number(req.body.variantId);

    if (
      !Number.isInteger(productId) ||
      productId < 1 ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      (variantId !== null &&
        (!Number.isInteger(variantId) || variantId < 1))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid product, variant or quantity",
      });
    }

    const product = await Product.findByPk(productId);

    if (!product || product.status !== "active") {
      return res.status(404).json({
        success: false,
        message: "Product not found or unavailable",
      });
    }

    let variant = null;

    if (variantId !== null) {
      variant = await ProductVariant.findOne({
        where: {
          id: variantId,
          productId,
        },
      });

      if (!variant) {
        return res.status(400).json({
          success: false,
          message: "Invalid product variant",
        });
      }
    }

    // CHECK INVENTORY
    const inventory = await Inventory.findOne({
      where: {
        productId,
        variantId,
      },
    });

    if (!inventory) {
      return res.status(409).json({
        success: false,
        message: "Inventory record not found",
      });
    }

    const availableStock =
      Number(inventory.quantity) -
      Number(inventory.reservedQuantity);

    if (availableStock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Only ${Math.max(availableStock, 0)} items are available`,
      });
    }

    // SERVER-SIDE PRICE
    const unitPrice = Number(
      variant?.price ?? product.salePrice ?? product.price
    );

    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid product price",
      });
    }

    // GET OR CREATE CUSTOMER CART
    const [cart] = await Cart.findOrCreate({
      where: { userId: req.user.id },
      defaults: { userId: req.user.id },
    });

    // CHECK DUPLICATE PRODUCT
    const existingItem = await CartItem.findOne({
      where: {
        cartId: cart.id,
        productId,
        variantId,
      },
    });

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;

      if (newQuantity > availableStock) {
        return res.status(400).json({
          success: false,
          message: `Only ${Math.max(availableStock - existingItem.quantity, 0)} additional items are available`,
        });
      }

      await existingItem.update({
        quantity: newQuantity,
        unitPrice,
      });

      return res.status(200).json({
        success: true,
        message: "Cart quantity increased successfully",
        data: existingItem,
      });
    }

    const cartItem = await CartItem.create({
      cartId: cart.id,
      productId,
      variantId,
      quantity,
      unitPrice,
    });

    return res.status(201).json({
      success: true,
      message: "Product added to cart successfully",
      data: cartItem,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE QUANTITY
const update = async (req, res, next) => {
  try {
    if (
      Object.keys(req.body).some((key) => key !== "quantity")
    ) {
      return res.status(400).json({
        success: false,
        message: "Only quantity can be updated",
      });
    }

    const quantity = Number(req.body.quantity);

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer",
      });
    }

    const cart = await Cart.findOne({
      where: { userId: req.user.id },
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    const item = await CartItem.findOne({
      where: {
        id: req.params.id,
        cartId: cart.id,
      },
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    const inventory = await Inventory.findOne({
      where: {
        productId: item.productId,
        variantId: item.variantId,
      },
    });

    if (!inventory) {
      return res.status(409).json({
        success: false,
        message: "Inventory record not found",
      });
    }

    const availableStock =
      Number(inventory.quantity) -
      Number(inventory.reservedQuantity);

    if (quantity > availableStock) {
      return res.status(400).json({
        success: false,
        message: `Only ${Math.max(availableStock, 0)} items are available`,
      });
    }

    await item.update({ quantity });

    return res.status(200).json({
      success: true,
      message: "Cart quantity updated successfully",
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

// REMOVE CART ITEM
const remove = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({
      where: { userId: req.user.id },
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    const item = await CartItem.findOne({
      where: {
        id: req.params.id,
        cartId: cart.id,
      },
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    await item.destroy();

    return res.status(200).json({
      success: true,
      message: "Product removed from cart successfully",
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
