
"use strict";

const changes = [
  {
    table: "Addresses",
    constraint: "Addresses_userId_fkey",
    field: "userId",
    oldReference: "users",
    newReference: "Users",
  },
  {
    table: "carts",
    constraint: "carts_user_id_fkey",
    field: "user_id",
    oldReference: "users",
    newReference: "Users",
  },
  {
    table: "wishlists",
    constraint: "wishlists_user_id_fkey",
    field: "user_id",
    oldReference: "users",
    newReference: "Users",
  },
  {
    table: "product_variants",
    constraint: "product_variants_product_id_fkey",
    field: "product_id",
    oldReference: "products",
    newReference: "Products",
  },
  {
    table: "wishlists",
    constraint: "wishlists_product_id_fkey",
    field: "product_id",
    oldReference: "products",
    newReference: "Products",
  },
  {
    table: "reviews",
    constraint: "reviews_product_id_fkey",
    field: "product_id",
    oldReference: "products",
    newReference: "Products",
  },
];

async function replaceForeignKeys(queryInterface, direction) {
  for (const item of changes) {
    const reference =
      direction === "up" ? item.newReference : item.oldReference;

    await queryInterface.removeConstraint(
      item.table,
      item.constraint
    );

    await queryInterface.addConstraint(item.table, {
      fields: [item.field],
      type: "foreign key",
      name: item.constraint,
      references: {
        table: reference,
        field: "id",
      },
      onUpdate: "CASCADE",
      onDelete: "CASCADE",
    });
  }
}

module.exports = {
  async up(queryInterface) {
    await replaceForeignKeys(queryInterface, "up");
  },

  async down(queryInterface) {
    await replaceForeignKeys(queryInterface, "down");
  },
};
