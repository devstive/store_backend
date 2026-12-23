const { DataTypes } = require("sequelize");
const { sequelize } = require("../Config/database");

const Cart = sequelize.define(
  "Cart",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
    },
  },
  {
    timestamps: true,
    tableName: "carts",
    underscored: true,
  }
);

module.exports = Cart;
