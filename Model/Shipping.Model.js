const { DataTypes } = require("sequelize");
const { sequelize } = require("../Config/database");

const Shipping = sequelize.define(
  "Shipping",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    orderId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    trackingNumber: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    courierName: {
      type: DataTypes.STRING,
      allowNull: true,
    },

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
        "pending",
        "packed",
        "shipped",
        "in_transit",
        "delivered"
      ),
      defaultValue: "pending",
    },

    shippedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    deliveredAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    timestamps: true,
    tableName: "shippings",
    underscored: true,
  }
);

module.exports = Shipping;
