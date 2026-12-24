"use strict";

const seedMissing = async (queryInterface, table, records) => {
  const [existingRows] = await queryInterface.sequelize.query(
    `SELECT name FROM "${table}"`
  );

  const existingNames = new Set(
    existingRows.map((row) => row.name.trim().toLowerCase())
  );

  const now = new Date();

  const missingRecords = records
    .filter((record) => !existingNames.has(record.name.trim().toLowerCase()))
    .map((record) => ({
      ...record,
      created_at: now,
      updated_at: now,
    }));

  if (missingRecords.length > 0) {
    await queryInterface.bulkInsert(table, missingRecords);
    console.log(`${table}: ${missingRecords.length} records inserted.`);
  } else {
    console.log(`${table}: All records already exist.`);
  }
};

module.exports = {
  async up(queryInterface) {
    await seedMissing(queryInterface, "categories", [
      {
        name: "Men Clothing",
        slug: "men-clothing",
        description: "Men clothing collection",
        image: "men.jpg",
        is_active: true,
      },
      {
        name: "Fabric Clothing",
        slug: "fabric-clothing",
        description: "Fabric clothing products",
        image: null,
        is_active: true,
      },
      {
        name: "Women Clothing",
        slug: "women-clothing",
        description: "Women clothing collection",
        image: "women.jpg",
        is_active: true,
      },
      {
        name: "Kizarr Clothing",
        slug: "kizarr-clothing",
        description: "Kizarr clothing collection",
        image: "kizar.jpg",
        is_active: true,
      },
      {
        name: "Both Clothing",
        slug: "both-clothing",
        description: "Clothing collection",
        image: "women.jpg",
        is_active: true,
      },
    ]);

    await seedMissing(queryInterface, "brands", [
      { name: "Nike", slug: "nike", description: "Nike brand", logo: null, is_active: true },
      { name: "Kizarr", slug: "kizarr", description: "Kizarr brand", logo: null, is_active: true },
      { name: "Rado", slug: "rado", description: "Rado brand", logo: null, is_active: true },
      { name: "Laim Lat", slug: "laim-lat", description: "Laim Lat brand", logo: null, is_active: true },
    ]);

    await seedMissing(queryInterface, "collections", [
      { name: "Summer Collection", slug: "summer-collection", description: "Summer collection", image: null, is_active: true },
      { name: "Winter Collection", slug: "winter-collection", description: "Winter collection", image: null, is_active: true },
      { name: "Kizarr Collection", slug: "kizarr-collection", description: "Kizarr collection", image: null, is_active: true },
      { name: "Mubeem Collection", slug: "mubeem-collection", description: "Mubeem collection", image: null, is_active: true },
    ]);
  },

  async down() {
    console.log("Initial data is preserved during rollback.");
  },
};
