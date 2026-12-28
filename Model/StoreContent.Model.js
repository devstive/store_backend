const { DataTypes } = require("sequelize");
const { sequelize } = require("../Config/database");

const StoreContent = sequelize.define(
  "StoreContent",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },

    heroTitle: {
      type: DataTypes.STRING(255),
      allowNull: false,
      defaultValue: "Discover Your Style",
    },

    heroSubtitle: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    announcement: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    bannerImage: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    timestamps: true,
    tableName: "store_contents",
    underscored: true,
  }
);

module.exports = StoreContent;