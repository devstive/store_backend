require("dotenv").config();

const env = require("./env");

const databaseConfig = {
  username: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  host: env.DB_HOST,
  port: env.DB_PORT,
  dialect: "postgres",
  logging: false,
};

module.exports = {
  development: { ...databaseConfig },
  test: { ...databaseConfig },
  production: { ...databaseConfig },
};
