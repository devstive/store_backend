const { DataTypes } = require("sequelize");
const { sequelize } = require("../Config/database");

const Brand = sequelize.define(
  "Brand",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
    },
    slug: DataTypes.STRING,
    description: DataTypes.TEXT,
    logo: DataTypes.STRING,
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    timestamps: true,
    tableName: "brands",
    underscored: true,
  }
);

module.exports = Brand;
