const { DataTypes } = require("sequelize");
const { sequelize } = require("../Config/database");

const User = sequelize.define(
  "User",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },

    fullName: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },

    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true,
      },
    },
    
    googleId: {
  type: DataTypes.STRING,
  allowNull: true,
  unique: true,
  field: "google_id",
},

    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    phone: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    role: {
      type: DataTypes.ENUM("customer", "admin", "supplier"),
      defaultValue: "customer",
      allowNull: false,
    },

    status: {
      type: DataTypes.ENUM("active", "blocked"),
      defaultValue: "active",
      allowNull: false,
    },

    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      allowNull: false,
    },

    supplierStatus: {
      type: DataTypes.ENUM("pending", "approved", "rejected"),
      defaultValue: "pending",
      allowNull: true,
    },
  },
  {
    timestamps: true,
    tableName: "Users",
      underscored: true,
  }
);

module.exports = User; 

