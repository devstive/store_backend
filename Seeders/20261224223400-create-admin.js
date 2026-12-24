"use strict";

const bcrypt = require("bcrypt");

module.exports = {
  async up(queryInterface) {
    const fullName = process.env.ADMIN_FULL_NAME;
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!fullName || !email || !password || password.length < 12) {
      throw new Error(
        "Set ADMIN_FULL_NAME, ADMIN_EMAIL and ADMIN_PASSWORD (minimum 12 characters) in .env"
      );
    }

    const [existing] = await queryInterface.sequelize.query(
      'SELECT id, role FROM "Users" WHERE email = :email LIMIT 1',
      { replacements: { email } }
    );

    if (existing.length > 0) {
      if (existing[0].role !== "admin") {
        throw new Error(
          "Admin email already belongs to a non-admin account. Use a different email."
        );
      }

      console.log("Admin account already exists. No duplicate created.");
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const now = new Date();

    await queryInterface.bulkInsert("Users", [{
      full_name: fullName,
      email,
      password: hashedPassword,
      phone: null,
      role: "admin",
      status: "active",
      is_active: true,
      supplier_status: null,
      created_at: now,
      updated_at: now,
    }]);

    console.log("Admin account created successfully.");
  },

  async down() {
    console.log("Admin account is preserved during rollback.");
  },
};
