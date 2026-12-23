const { DataTypes } = require("sequelize");
const { sequelize } = require("../Config/database");

const ProductVideo = sequelize.define(
  "ProductVideo",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    productId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    variantId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    videoUrl: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  {
    timestamps: true,
    tableName: "ProductVideos",
    underscored: true,
  }
);

module.exports = ProductVideo;
