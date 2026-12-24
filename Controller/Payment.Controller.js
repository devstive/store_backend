const { Payment } = require("../Model");

// GET ALL PAYMENTS
const getAll = async (req, res, next) => {
  try {
    const payments = await Payment.findAll({
      order: [["createdAt", "DESC"]]
    });

    return res.status(200).json({
      success: true,
      message: "Payments fetched successfully",
      data: payments
    });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE PAYMENT
const getOne = async (req, res, next) => {
  try {
    const payment = await Payment.findByPk(req.params.id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: payment
    });
  } catch (error) {
    next(error);
  }
};

// CREATE PAYMENT
const create = async (req, res, next) => {
  try {
    const { orderId, paymentMethod, transactionId, amount, status } = req.body;

    const allowedStatuses = ["pending", "paid", "failed", "refunded"];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status"
      });
    }

    const payment = await Payment.create({
      orderId,
      paymentMethod,
      transactionId,
      amount,
      status: status || "pending",
      paidAt: status === "paid" ? new Date() : null
    });

    return res.status(201).json({
      success: true,
      message: "Payment created successfully",
      data: payment
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE PAYMENT STATUS
const update = async (req, res, next) => {
  try {
    const payment = await Payment.findByPk(req.params.id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found"
      });
    }

    const { status } = req.body;

    const allowedStatuses = ["pending", "paid", "failed", "refunded"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status"
      });
    }

    const paidAt =
      status === "paid"
        ? payment.paidAt || new Date()
        : null;

    await payment.update({
      status,
      paidAt
    });

    return res.status(200).json({
      success: true,
      message: "Payment status updated successfully",
      data: payment
    });
  } catch (error) {
    next(error);
  }
};

// DELETE PAYMENT
const remove = async (req, res, next) => {
  try {
    const payment = await Payment.findByPk(req.params.id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found"
      });
    }

    await payment.destroy();

    return res.status(200).json({
      success: true,
      message: "Payment deleted successfully"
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
  remove
};
