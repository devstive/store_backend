const { DataTypes } = require("sequelize");
const { sequelize } = require("../Config/database");

const ProductImage = sequelize.define(
  "ProductImage",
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

    imageUrl: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    isPrimary: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    timestamps: true,
    tableName: "product_images",
    underscored: true,
  }
);

module.exports = ProductImage;
