const { Coupon } = require("../Model");

// GET ALL ACTIVE COUPONS
const getAll = async (req, res, next) => {
  try {
    const where =
      req.user.role === "admin" ? {} : { isActive: true };

    const coupons = await Coupon.findAll({
      where,
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Coupons fetched successfully",
      data: coupons,
    });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE COUPON
const getOne = async (req, res, next) => {
  try {
    const where = { id: req.params.id };

    if (req.user.role !== "admin") {
      where.isActive = true;
    }

    const coupon = await Coupon.findOne({ where });

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: coupon,
    });
  } catch (error) {
    next(error);
  }
};

// CREATE COUPON (ADMIN)
const create = async (req, res, next) => {
  try {
    const {
      code,
      discountType,
      discountValue,
      minOrderAmount,
      maxUses,
      expiryDate,
      isActive,
    } = req.body;

    if (
      !code ||
      !["percentage", "fixed"].includes(discountType)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid coupon code and discount type are required",
      });
    }

    const value = Number(discountValue);
    const minimum = Number(minOrderAmount ?? 0);

    if (
      !Number.isFinite(value) ||
      value <= 0 ||
      (discountType === "percentage" && value > 100) ||
      !Number.isFinite(minimum) ||
      minimum < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid discount value or minimum order amount",
      });
    }

    if (
      maxUses !== undefined &&
      maxUses !== null &&
      (!Number.isInteger(Number(maxUses)) || Number(maxUses) < 1)
    ) {
      return res.status(400).json({
        success: false,
        message: "Maximum uses must be a positive integer",
      });
    }

    if (
      expiryDate &&
      (!Number.isFinite(Date.parse(expiryDate)) ||
        new Date(expiryDate) <= new Date())
    ) {
      return res.status(400).json({
        success: false,
        message: "Expiry date must be a valid future date",
      });
    }

    const coupon = await Coupon.create({
      code: code.trim().toUpperCase(),
      discountType,
      discountValue: value,
      minOrderAmount: minimum,
      maxUses: maxUses ?? null,
      expiryDate: expiryDate || null,
      isActive: isActive ?? true,
    });

    return res.status(201).json({
      success: true,
      message: "Coupon created successfully",
      data: coupon,
    });
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        success: false,
        message: "Coupon code already exists",
      });
    }
    next(error);
  }
};

// UPDATE COUPON (ADMIN)
const update = async (req, res, next) => {
  try {
    const coupon = await Coupon.findByPk(req.params.id);

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found",
      });
    }

    const allowedFields = [
      "code",
      "discountType",
      "discountValue",
      "minOrderAmount",
      "maxUses",
      "expiryDate",
      "isActive",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided",
      });
    }

    if (updates.code !== undefined) {
      if (typeof updates.code !== "string" || !updates.code.trim()) {
        return res.status(400).json({
          success: false,
          message: "Invalid coupon code",
        });
      }
      updates.code = updates.code.trim().toUpperCase();
    }

    const discountType =
      updates.discountType ?? coupon.discountType;

    const discountValue = Number(
      updates.discountValue ?? coupon.discountValue
    );

    const minOrderAmount = Number(
      updates.minOrderAmount ?? coupon.minOrderAmount
    );

    if (
      !["percentage", "fixed"].includes(discountType) ||
      !Number.isFinite(discountValue) ||
      discountValue <= 0 ||
      (discountType === "percentage" && discountValue > 100) ||
      !Number.isFinite(minOrderAmount) ||
      minOrderAmount < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid coupon discount settings",
      });
    }

    if (
      updates.maxUses !== undefined &&
      updates.maxUses !== null &&
      (!Number.isInteger(Number(updates.maxUses)) ||
        Number(updates.maxUses) < Number(coupon.usedCount))
    ) {
      return res.status(400).json({
        success: false,
        message: "Maximum uses cannot be less than already used count",
      });
    }

    if (updates.expiryDate) {
      const expiry = new Date(updates.expiryDate);
      if (
        !Number.isFinite(expiry.getTime()) ||
        expiry <= new Date()
      ) {
        return res.status(400).json({
          success: false,
          message: "Expiry date must be a valid future date",
        });
      }
    }

    await coupon.update(updates);

    return res.status(200).json({
      success: true,
      message: "Coupon updated successfully",
      data: coupon,
    });
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        success: false,
        message: "Coupon code already exists",
      });
    }
    next(error);
  }
};

// DELETE COUPON (ADMIN)
const remove = async (req, res, next) => {
  try {
    const coupon = await Coupon.findByPk(req.params.id);

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found",
      });
    }

    await coupon.destroy();

    return res.status(200).json({
      success: true,
      message: "Coupon deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// VALIDATE COUPON (CUSTOMER)
const validateCoupon = async (req, res, next) => {
  try {
    const code = req.body.code?.trim().toUpperCase();
    const orderAmount = Number(req.body.orderAmount);

    if (
      !code ||
      !Number.isFinite(orderAmount) ||
      orderAmount <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid coupon code and order amount are required",
      });
    }

    const coupon = await Coupon.findOne({
      where: { code, isActive: true },
    });

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: "Invalid or inactive coupon",
      });
    }

    if (
      coupon.expiryDate &&
      new Date(coupon.expiryDate) <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "Coupon has expired",
      });
    }

    if (
      coupon.maxUses !== null &&
      coupon.maxUses !== undefined &&
      coupon.usedCount >= coupon.maxUses
    ) {
      return res.status(400).json({
        success: false,
        message: "Coupon usage limit reached",
      });
    }

    if (orderAmount < Number(coupon.minOrderAmount)) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount is ${coupon.minOrderAmount}`,
      });
    }

    let discountAmount =
      coupon.discountType === "percentage"
        ? (orderAmount * Number(coupon.discountValue)) / 100
        : Number(coupon.discountValue);

    discountAmount = Math.min(discountAmount, orderAmount);
    discountAmount = Number(discountAmount.toFixed(2));

    return res.status(200).json({
      success: true,
      message: "Coupon applied successfully",
      data: {
        couponId: coupon.id,
        code: coupon.code,
        discountType: coupon.discountType,
        discountAmount,
        orderAmount,
        finalAmount: Number(
          (orderAmount - discountAmount).toFixed(2)
        ),
      },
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
  validateCoupon,
};
