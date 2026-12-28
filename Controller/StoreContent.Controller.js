const { StoreContent } = require("../Model");

// GET PUBLIC STORE CONTENT
const getStoreContent = async (req, res, next) => {
  try {
    const [content] = await StoreContent.findOrCreate({
      where: { id: 1 },
      defaults: {
        heroTitle: "Discover Your Style",
        heroSubtitle: "Explore our latest collection.",
        announcement: "Welcome to KISZARA",
        bannerImage: null,
      },
    });

    return res.status(200).json({
      success: true,
      data: content,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE STORE CONTENT (ADMIN)
const updateStoreContent = async (req, res, next) => {
  try {
    const [content] = await StoreContent.findOrCreate({
      where: { id: 1 },
      defaults: {
        heroTitle: "Discover Your Style",
        heroSubtitle: "Explore our latest collection.",
        announcement: "Welcome to KISZARA",
        bannerImage: null,
      },
    });

    const { heroTitle, heroSubtitle, announcement } = req.body;

    if (heroTitle !== undefined) {
      content.heroTitle = heroTitle;
    }

    if (heroSubtitle !== undefined) {
      content.heroSubtitle = heroSubtitle;
    }

    if (announcement !== undefined) {
      content.announcement = announcement;
    }

    if (req.file) {
      content.bannerImage = `/uploads/store/banners/${req.file.filename}`;
    }

    await content.save();

    return res.status(200).json({
      success: true,
      message: "Store content updated successfully",
      data: content,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStoreContent,
  updateStoreContent,
};