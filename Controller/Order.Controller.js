
const { Order, Payment, Address } = require("../Model");
const createCrudController = require("./Base.Controller");

// Existing CRUD methods
const controller = createCrudController(Order, "Order");

// CREATE ORDER + PAYMENT
controller.create = async (req, res, next) => {
  const transaction = await Order.sequelize.transaction();

  try {
    const {
      addressId,
      totalAmount,
      discountAmount = 0,
      finalAmount,
      paymentMethod = "cod",
    } = req.body;

    // Validate required fields
    if (
      !addressId ||
      totalAmount === undefined ||
      finalAmount === undefined
    ) {
      await transaction.rollback();

      return res.status(400).json({
        success: false,
        message: "Address, total amount and final amount are required",
      });
    }

    // Validate payment method
    const allowedMethods = ["cod", "card", "bank_transfer"];

    if (!allowedMethods.includes(paymentMethod)) {
      await transaction.rollback();

      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }
console.log("LOGGED IN USER ID:", req.user.id);
console.log("REQUEST ADDRESS ID:", addressId);
    // Check address belongs to logged-in customer
    const address = await Address.findOne({
      where: {
        id: addressId,
        userId: req.user.id,
      },
      transaction,
    });

    if (!address) {
      await transaction.rollback();

      return res.status(404).json({
        success: false,
        message: "Address not found for this customer",
      });
    }

    // Create Order
    const order = await Order.create(
      {
        userId: req.user.id,
        addressId,
        totalAmount,
        discountAmount,
        finalAmount,
        status: "pending",
      },
      { transaction }
    );

    // Automatically create Payment
    const payment = await Payment.create(
      {
        orderId: order.id,
        paymentMethod,
        amount: finalAmount,
        status: "pending",
        transactionId: null,
        paidAt: null,
      },
      { transaction }
    );

    await transaction.commit();

    return res.status(201).json({
      success: true,
      message: "Order and payment created successfully",
      data: {
        order,
        payment,
      },
    });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

module.exports = controller;