"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    // Existing database already has initial data.
    // No duplicate records will be inserted.
  },

  async down(queryInterface, Sequelize) {
    // Existing records will not be deleted.
  },
};
