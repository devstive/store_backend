const { DataTypes } = require("sequelize");
const { sequelize } = require("../Config/database");

const Order = sequelize.define("Order",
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

    addressId: DataTypes.INTEGER,
    couponId: DataTypes.INTEGER,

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
        "pending","confirmed",
        "processing","shipped","delivered","cancelled"
      ),
      defaultValue: "pending",
    },
  },
  {
    timestamps: true,

    hooks: {
      beforeCreate: async (order) => {
        if (!order.orderNumber) {
          // Temporary unique identifier based on UUID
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
