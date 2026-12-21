const { Product, ProductImage, ProductVideo } = require("../Model");

// Check whether user can manage this product
const checkProductAccess = (product, user) => {
  if (user.role === "admin") {
    return true;
  }

  if (
    user.role === "supplier" &&
    Number(product.supplierId) === Number(user.id)
  ) {
    return true;
  }

  return false;
};

// Upload Product Images
const uploadProductImages = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (!checkProductAccess(product, req.user)) {
      return res.status(403).json({
        success: false,
        message: "You cannot upload media for this product",
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please upload at least one image",
      });
    }

    const images = await Promise.all(
      req.files.map((file) =>
        ProductImage.create({
          productId: product.id,
          imageUrl: `/uploads/products/images/${file.filename}`,
        })
      )
    );

    return res.status(201).json({
      success: true,
      message: "Product images uploaded successfully",
      data: images,
    });
  } catch (error) {
    next(error);
  }
};

// Upload Product Video
const uploadProductVideo = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (!checkProductAccess(product, req.user)) {
      return res.status(403).json({
        success: false,
        message: "You cannot upload media for this product",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a video",
      });
    }

    const video = await ProductVideo.create({
      productId: product.id,
      videoUrl: `/uploads/products/videos/${req.file.filename}`,
    });

    return res.status(201).json({
      success: true,
      message: "Product video uploaded successfully",
      data: video,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadProductImages,
  uploadProductVideo,
};

