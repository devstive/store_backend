const { DataTypes } = require("sequelize");
const { sequelize } = require("../Config/database");

const Payment = sequelize.define("Payment", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  orderId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  paymentMethod: {
    type: DataTypes.ENUM("cod", "card", "bank_transfer"),
    allowNull: false,
  },
  transactionId: DataTypes.STRING,
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM("pending", "paid", "failed", "refunded"),
    defaultValue: "pending",
  },
}, { timestamps: true });

module.exports = Payment;