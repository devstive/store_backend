
const { DataTypes } = require("sequelize");
const { sequelize } = require("../Config/database");

const Inventory = sequelize.define("Inventory", {

  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },

  productId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },

  // Supplier relationship
  supplierId: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },

  variantId: DataTypes.INTEGER,

  quantity: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },

  reservedQuantity: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },

  lowStockLimit: {
    type: DataTypes.INTEGER,
    defaultValue: 5,
  },

}, {
  timestamps: true
});

module.exports = Inventory;
