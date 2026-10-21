g
require("dotenv").config();



const password = process.env.DB_PASSWORD;
const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl && !password) {
  throw new Error(
    "Set DATABASE_URL or DB_PASSWORD in real-estate-backend/.env."
  );
}

const common = {
  username: process.env.DB_USER || "postgres",
  password,
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 5432),
  dialect: "postgres",
};

const environment = (database) =>
  databaseUrl
    ? { use_env_variable: "DATABASE_URL", dialect: "postgres" }
    : { ...common, database };

module.exports = {
  development: environment(process.env.DB_NAME || "real_estate_db"),
  test: environment(process.env.DB_NAME_TEST || "real_estate_db_test"),
  production: environment(process.env.DB_NAME_PROD || "real_estate_db_prod"),
};
