const {
  Product,
  ProductImage,
  ProductVideo,
} = require("../Model");

const createCrudController = require("./Base.Controller");

const productController = createCrudController(
  Product,
  "Product"
);

productController.create = async (req, res, next) => {
  let transaction;

  try {
    transaction = await Product.sequelize.transaction();

    console.log("PRODUCT REQUEST BODY:", req.body);
    console.log("PRODUCT FILES:", req.files);

    if (!req.body || !req.body.name || !req.body.price) {
      await transaction.rollback();

      return res.status(400).json({
        success: false,
        message: "Product name and price are required",
      });
    }

    const productData = { ...req.body };

    if (productData.isFeatured !== undefined) {
      productData.isFeatured =
        String(productData.isFeatured).toLowerCase() === "true";
    }

    if (req.user.role === "supplier") {
      productData.supplierId = req.user.id;
    }

    // Create product
    const product = await Product.create(productData, {
      transaction,
    });

    // Get all uploaded images and videos
    const uploadedImages = req.files?.images || [];
    const uploadedVideos = req.files?.video || [];

    // Save all images
    const images = await Promise.all(
      uploadedImages.map((file, index) =>
        ProductImage.create(
          {
            productId: product.id,
            imageUrl: `/uploads/products/images/${file.filename}`,
            isPrimary: index === 0,
          },
          { transaction }
        )
      )
    );

    // Save all videos
    const videos = await Promise.all(
      uploadedVideos.map((file) =>
        ProductVideo.create(
          {
            productId: product.id,
            videoUrl: `/uploads/products/videos/${file.filename}`,
          },
          { transaction }
        )
      )
    );

    await transaction.commit();

    return res.status(201).json({
      success: true,
      message: "Product, images and videos created successfully",
      data: {
        product,
        images,
        videos,
      },
    });
  } catch (error) {
    if (transaction && !transaction.finished) {
      await transaction.rollback();
    }

    next(error);
  }
};

module.exports = productController;
