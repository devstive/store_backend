const { DataTypes } = require("sequelize");
const { sequelize } = require("../Config/database");

const Product = sequelize.define(
  "Product",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    name: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },

    slug: {
      type: DataTypes.STRING,
      unique: true,
    },

    description: {
      type: DataTypes.TEXT,
    },

    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },

    salePrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },

    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    brandId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    collectionId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    supplierId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    sku: {
      type: DataTypes.STRING,
      unique: true,
    },

    status: {
      type: DataTypes.ENUM("active", "inactive", "draft"),
      defaultValue: "active",
    },

    isFeatured: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    timestamps: true,
    tableName: "Products",
    underscored: true,
  }
);

module.exports = Product;

