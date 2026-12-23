"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    console.log(
      "Baseline: Existing database schema acknowledged."
    );
  },

  async down(queryInterface, Sequelize) {
    console.log(
      "Baseline rollback: Existing database remains unchanged."
    );
  },
};
