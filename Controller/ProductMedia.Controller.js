
const {
  Product,
  ProductImage,
  ProductVideo,
} = require("../Model");

const checkProductAccess = (product, user) => {
  if (user.role === "admin") return true;

  if (
    user.role === "supplier" &&
    Number(product.supplierId) === Number(user.id)
  ) {
    return true;
  }

  return false;
};

// Upload multiple images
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
        message: "You cannot manage this product",
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please upload at least one image",
      });
    }

    const existingImages = await ProductImage.count({
      where: { productId: product.id },
    });

    if (existingImages + req.files.length > 20) {
      return res.status(400).json({
        success: false,
        message: "A product can have a maximum of 20 images",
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

// Upload multiple videos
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
        message: "You cannot manage this product",
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please upload at least one video",
      });
    }

    const existingVideos = await ProductVideo.count({
      where: { productId: product.id },
    });

    if (existingVideos + req.files.length > 10) {
      return res.status(400).json({
        success: false,
        message: "A product can have a maximum of 10 videos",
      });
    }

    const videos = await Promise.all(
      req.files.map((file) =>
        ProductVideo.create({
          productId: product.id,
          videoUrl: `/uploads/products/videos/${file.filename}`,
        })
      )
    );

    return res.status(201).json({
      success: true,
      message: "Product videos uploaded successfully",
      data: videos,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadProductImages,
  uploadProductVideo,
};
