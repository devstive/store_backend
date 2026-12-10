const { DataTypes } = require("sequelize");
const { sequelize } = require("../Config/database");

const ProductVariant = sequelize.define("ProductVariant", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  productId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  size: DataTypes.STRING,
  color: DataTypes.STRING,
  sku: {
    type: DataTypes.STRING,
    unique: true,
  },
  price: DataTypes.DECIMAL(10, 2),
  stock: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
}, { timestamps: true });

module.exports = ProductVariant;