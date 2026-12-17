import { Sequelize } from "sequelize-typescript";
import { User } from "../models/User";
import dotenv from "dotenv";

dotenv.config();

const databaseUrl = process.env.DATABASE_URL;
const models = [User];

export const sequelize = databaseUrl
  ? new Sequelize(databaseUrl, { dialect: "postgres", models })
  : createSequelizeFromEnvironment();

function createSequelizeFromEnvironment(): Sequelize {
  const password = process.env.DB_PASSWORD;

  if (!password) {
    throw new Error(
      "Set DATABASE_URL or DB_PASSWORD in real-estate-backend/.env."
    );
  }

  return new Sequelize({
    database: process.env.DB_NAME || "real_estate_db",
    username: process.env.DB_USER || "postgres",
    password,
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 5432),
    dialect: "postgres",
    models,
  });
}
