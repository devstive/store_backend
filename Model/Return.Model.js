const { DataTypes } = require("sequelize");
const { sequelize } = require("../Config/database");

const Return = sequelize.define("Return", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  orderId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  orderItemId: DataTypes.INTEGER,
  reason: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM(
      "requested", "approved", "rejected",
      "received", "refunded"
    ),
    defaultValue: "requested",
  },
}, { timestamps: true });

module.exports = Return;