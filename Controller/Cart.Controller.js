const { Cart, CartItem, Product, ProductVariant } = require("../Model");

// GET LOGGED-IN USER'S CART
const getMyCart = async (req, res, next) => {
  try {
    const [cart] = await Cart.findOrCreate({
      where: { userId: req.user.id },
      defaults: { userId: req.user.id },
    });

    const items = await CartItem.findAll({
      where: { cartId: cart.id },
      include: [
        {
          model: Product,
          attributes: ["id", "name", "price", "salePrice", "status"],
        },
        {
          model: ProductVariant,
          attributes: ["id", "size", "color", "price", "stock"],
        },
      ],
    });

    const total = items.reduce(
      (sum, item) => sum + Number(item.unitPrice) * item.quantity,
      0
    );

    return res.status(200).json({
      success: true,
      message: "Your cart fetched successfully",
      data: {
        cart,
        items,
        total: Number(total.toFixed(2)),
        totalItems: items.reduce((sum, item) => sum + item.quantity, 0),
      },
    });
  } catch (error) {
    next(error);
  }
};

// CLEAR CART
const clearCart = async (req, res, next) => {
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

    await CartItem.destroy({
      where: { cartId: cart.id },
    });

    return res.status(200).json({
      success: true,
      message: "Cart cleared successfully",
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getMyCart, clearCart };
