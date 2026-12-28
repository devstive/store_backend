const { Address } = require("../Model");
const createCrudController = require("./Base.Controller");

const controller = createCrudController(Address, "Address");

// CREATE ADDRESS
controller.create = async (req, res, next) => {
  try {
    const {
      fullName,
      phone,
      address,
      city,
      state,
      postalCode,
      country,
      isDefault,
    } = req.body;

    const newAddress = await Address.create({
      userId: req.user.id,
      fullName,
      phone,
      address,
      city,
      state,
      postalCode,
      country,
      isDefault: isDefault || false,
    });

    return res.status(201).json({
      success: true,
      message: "Address created successfully",
      data: newAddress,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = controller;