const { DataTypes } = require("sequelize");
const { sequelize } = require("../Config/database");

const Order = sequelize.define(
  "Order",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    addressId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    couponId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    orderNumber: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: true,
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
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled"
      ),
      defaultValue: "pending",
    },
  },
  {
    timestamps: true,
    tableName: "orders",
    underscored: true,

    hooks: {
      beforeCreate: async (order) => {
        if (!order.orderNumber) {
          const uniquePart = require("crypto")
            .randomUUID()
            .replace(/-/g, "")
            .slice(0, 12)
            .toUpperCase();

          order.orderNumber = `KIS-${new Date()
            .getFullYear()}-${uniquePart}`;
        }
      },
    },
  }
);

module.exports = Order;

