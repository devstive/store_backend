const { DataTypes } = require("sequelize");
const { sequelize } = require("../Config/database");

const Shipping = sequelize.define("Shipping", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  orderId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  trackingNumber: DataTypes.STRING,
  courierName: DataTypes.STRING,
  shippingAddress: {
    type: DataTypes.JSONB,
    allowNull: false,
  },
  shippingCost: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
  },
  status: {
    type: DataTypes.ENUM(
      "pending", "packed", "shipped",
      "in_transit", "delivered"
    ),
    defaultValue: "pending",
  },
  shippedAt: DataTypes.DATE,
  deliveredAt: DataTypes.DATE,
}, { timestamps: true });

module.exports = Shipping;