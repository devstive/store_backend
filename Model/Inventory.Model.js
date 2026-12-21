const { DataTypes } = require("sequelize");
const { sequelize } = require("../Config/database");

const Inventory = sequelize.define(
  "Inventory",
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
  },
  {
    timestamps: true,
    underscored: true,
    tableName: "inventories",
  }
);

module.exports = Inventory;

