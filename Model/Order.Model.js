const { DataTypes } = require("sequelize");
const { sequelize } = require("../Config/database");

const Order = sequelize.define("Order", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  addressId: DataTypes.INTEGER,
  couponId: DataTypes.INTEGER,
  orderNumber: {
    type: DataTypes.STRING,
    unique: true,
  },
  totalAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  discountAmount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  finalAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM(
      "pending", "confirmed", "processing",
      "shipped", "delivered", "cancelled"
    ),
    defaultValue: "pending",
  },
}, { timestamps: true });

module.exports = Order;