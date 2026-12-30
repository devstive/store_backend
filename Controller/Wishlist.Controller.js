const { Wishlist, Product } = require("../Model");

// GET LOGGED-IN CUSTOMER'S WISHLIST
const getAll = async (req, res, next) => {
  try {
    const items = await Wishlist.findAll({
      where: { userId: req.user.id },
      include: [
        {
          model: Product,
          attributes: ["id", "name", "price", "salePrice", "status"],
        },
      ],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Wishlist fetched successfully",
      data: items,
    });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE WISHLIST ITEM
const getOne = async (req, res, next) => {
  try {
    const item = await Wishlist.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id,
      },
      include: [{ model: Product }],
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Wishlist item not found",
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

// ADD PRODUCT TO WISHLIST
const create = async (req, res, next) => {
  try {
    const productId = Number(req.body.productId);

    if (!Number.isInteger(productId) || productId < 1) {
      return res.status(400).json({
        success: false,
        message: "Valid product ID is required",
      });
    }

    const product = await Product.findByPk(productId);

    if (!product || product.status !== "active") {
      return res.status(404).json({
        success: false,
        message: "Product not found or unavailable",
      });
    }

    const [item, created] = await Wishlist.findOrCreate({
      where: {
        userId: req.user.id,
        productId,
      },
      defaults: {
        userId: req.user.id,
        productId,
      },
    });

    if (!created) {
      return res.status(409).json({
        success: false,
        message: "Product is already in your wishlist",
        data: item,
      });
    }

    return res.status(201).json({
      success: true,
      message: "Product added to wishlist successfully",
      data: item,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE WISHLIST ITEM
const update = async (req, res, next) => {
  return res.status(405).json({
    success: false,
    message: "Wishlist items cannot be updated",
  });
};

// REMOVE PRODUCT FROM WISHLIST
const remove = async (req, res, next) => {
  try {
    const item = await Wishlist.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id,
      },
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Wishlist item not found",
      });
    }

    await item.destroy();

    return res.status(200).json({
      success: true,
      message: "Product removed from wishlist successfully",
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
