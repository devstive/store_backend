const {
  Cart,
  CartItem,
  Address,
  Product,
  ProductVariant,
  Inventory,
  Coupon,
  Order,
  OrderItem,
  Payment,
} = require("../Model");

const { sequelize } = require("../Config/database");
const { Op } = require("sequelize");

const checkout = async (req, res, next) => {
  const transaction = await sequelize.transaction();

  try {
    const userId = req.user.id;
    const { addressId, paymentMethod, couponCode } = req.body;

    // 1. VALIDATE REQUEST
    const validPaymentMethods = ["cod", "card", "bank_transfer"];

    if (!addressId || !Number.isInteger(Number(addressId))) {
      const error = new Error("Valid addressId is required");
      error.statusCode = 400;
      throw error;
    }

    if (!validPaymentMethods.includes(paymentMethod)) {
      const error = new Error(
        "Payment method must be cod, card or bank_transfer"
      );
      error.statusCode = 400;
      throw error;
    }

    // 2. VERIFY CUSTOMER ADDRESS
    const address = await Address.findOne({
      where: {
        id: Number(addressId),
        userId,
      },
      transaction,
    });

    if (!address) {
      const error = new Error(
        "Address not found or does not belong to you"
      );
      error.statusCode = 404;
      throw error;
    }

    // 3. GET CUSTOMER CART
    const cart = await Cart.findOne({
      where: { userId },
      transaction,
    });

    if (!cart) {
      const error = new Error("Your cart is empty");
      error.statusCode = 400;
      throw error;
    }

    const cartItems = await CartItem.findAll({
      where: { cartId: cart.id },
      transaction,
    });

    if (cartItems.length === 0) {
      const error = new Error("Your cart is empty");
      error.statusCode = 400;
      throw error;
    }

    // Use integer cents to avoid decimal rounding problems
    const toCents = (value) => Math.round(Number(value) * 100);

    let totalCents = 0;
    const orderItemsData = [];
    const inventoryUpdates = [];

    // 4. VERIFY PRODUCTS, PRICES AND STOCK
    for (const item of cartItems) {
      const product = await Product.findByPk(item.productId, {
        transaction,
      });

      if (!product || product.status !== "active") {
        const error = new Error(
          `Product ${item.productId} is unavailable`
        );
        error.statusCode = 400;
        throw error;
      }

      let variant = null;

      if (item.variantId !== null) {
        variant = await ProductVariant.findOne({
          where: {
            id: item.variantId,
            productId: product.id,
          },
          transaction,
        });

        if (!variant) {
          const error = new Error(
            `Invalid variant for product ${product.name}`
          );
          error.statusCode = 400;
          throw error;
        }
      }

      const inventory = await Inventory.findOne({
        where: {
          productId: product.id,
          variantId: item.variantId,
        },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!inventory) {
        const error = new Error(
          `Inventory not found for ${product.name}`
        );
        error.statusCode = 409;
        throw error;
      }

      const availableStock =
        Number(inventory.quantity) -
        Number(inventory.reservedQuantity);

      if (availableStock < item.quantity) {
        const error = new Error(
          `Insufficient stock for ${product.name}. Available: ${Math.max(
            availableStock,
            0
          )}`
        );
        error.statusCode = 400;
        throw error;
      }

      // Use current database price, not cart's saved unitPrice
      const variantPrice = Number(variant?.price);
      const salePrice = Number(product.salePrice);
      const regularPrice = Number(product.price);

      let unitPrice;

      if (variant && variant.price !== null && variantPrice > 0) {
        unitPrice = variantPrice;
      } else if (
        product.salePrice !== null &&
        salePrice > 0
      ) {
        unitPrice = salePrice;
      } else {
        unitPrice = regularPrice;
      }

      if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
        const error = new Error(
          `Invalid price for ${product.name}`
        );
        error.statusCode = 400;
        throw error;
      }

      const priceCents = toCents(unitPrice);
      const subtotalCents = priceCents * item.quantity;

      totalCents += subtotalCents;

      orderItemsData.push({
        productId: product.id,
        supplierId: product.supplierId,
        variantId: item.variantId,
        productName: product.name,
        quantity: item.quantity,
        price: (priceCents / 100).toFixed(2),
        subtotal: (subtotalCents / 100).toFixed(2),
      });

      inventoryUpdates.push({
        inventory,
        quantity: item.quantity,
      });
    }

    // 5. APPLY OPTIONAL COUPON
    let coupon = null;
    let discountCents = 0;

    if (couponCode && String(couponCode).trim()) {
      const normalizedCode = String(couponCode)
        .trim()
        .toUpperCase();

      coupon = await Coupon.findOne({
        where: {
          code: normalizedCode,
          isActive: true,
        },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!coupon) {
        const error = new Error("Invalid or inactive coupon");
        error.statusCode = 400;
        throw error;
      }

      if (
        coupon.expiryDate &&
        new Date(coupon.expiryDate) < new Date()
      ) {
        const error = new Error("Coupon has expired");
        error.statusCode = 400;
        throw error;
      }

      if (
        coupon.maxUses !== null &&
        coupon.maxUses !== undefined &&
        Number(coupon.usedCount) >= Number(coupon.maxUses)
      ) {
        const error = new Error("Coupon usage limit reached");
        error.statusCode = 400;
        throw error;
      }

      if (totalCents < toCents(coupon.minOrderAmount || 0)) {
        const error = new Error(
          `Minimum order amount is ${coupon.minOrderAmount}`
        );
        error.statusCode = 400;
        throw error;
      }

      if (coupon.discountType === "percentage") {
        discountCents = Math.round(
          (totalCents * Number(coupon.discountValue)) / 100
        );
      } else {
        discountCents = toCents(coupon.discountValue);
      }

      // Discount cannot exceed order amount
      discountCents = Math.min(discountCents, totalCents);
    }

    const finalCents = totalCents - discountCents;

    // 6. CREATE ORDER
    const order = await Order.create(
      {
        userId,
        addressId: address.id,
        couponId: coupon ? coupon.id : null,
        totalAmount: (totalCents / 100).toFixed(2),
        discountAmount: (discountCents / 100).toFixed(2),
        finalAmount: (finalCents / 100).toFixed(2),
        status: "pending",
      },
      { transaction }
    );

    // 7. CREATE ORDER ITEMS
    for (const orderItem of orderItemsData) {
      await OrderItem.create(
        {
          orderId: order.id,
          ...orderItem,
        },
        { transaction }
      );
    }

    // 8. RESERVE INVENTORY
    for (const update of inventoryUpdates) {
      await update.inventory.update(
        {
          reservedQuantity:
            Number(update.inventory.reservedQuantity) +
            update.quantity,
        },
        { transaction }
      );
    }

    // 9. CREATE PAYMENT
    // Online payments remain pending until gateway confirmation
    await Payment.create(
      {
        orderId: order.id,
        paymentMethod,
        amount: (finalCents / 100).toFixed(2),
        status: "pending",
      },
      { transaction }
    );

    // 10. INCREMENT COUPON USAGE
    if (coupon) {
      await coupon.update(
        {
          usedCount: Number(coupon.usedCount || 0) + 1,
        },
        { transaction }
      );
    }

    // 11. CLEAR CART
    await CartItem.destroy({
      where: { cartId: cart.id },
      transaction,
    });

    // 12. COMMIT EVERYTHING
    await transaction.commit();

    return res.status(201).json({
      success: true,
      message: "Checkout completed successfully",
      data: {
        orderId: order.id,
        orderNumber: order.orderNumber,
        totalAmount: (totalCents / 100).toFixed(2),
        discountAmount: (discountCents / 100).toFixed(2),
        finalAmount: (finalCents / 100).toFixed(2),
        paymentMethod,
        paymentStatus: "pending",
        orderStatus: "pending",
        items: orderItemsData,
      },
    });
  } catch (error) {
    if (!transaction.finished) {
      await transaction.rollback();
    }

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};

module.exports = {
  checkout,
};
