
"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("store_contents", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },

      hero_title: {
        type: Sequelize.STRING(255),
        allowNull: false,
        defaultValue: "Discover Your Style",
      },

      hero_subtitle: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      announcement: {
        type: Sequelize.TEXT,
        allowNull: true,
      },

      banner_image: {
        type: Sequelize.STRING,
        allowNull: true,
      },

      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },

      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("store_contents");
  },
};
