"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sequelize = void 0;
const sequelize_typescript_1 = require("sequelize-typescript");
const User_1 = require("../models/User");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const databaseUrl = process.env.DATABASE_URL;
const models = [User_1.User];
exports.sequelize = databaseUrl
    ? new sequelize_typescript_1.Sequelize(databaseUrl, { dialect: "postgres", models })
    : createSequelizeFromEnvironment();
function createSequelizeFromEnvironment() {
    const password = process.env.DB_PASSWORD;
    if (!password) {
        throw new Error("Set DATABASE_URL or DB_PASSWORD in real-estate-backend/.env.");
    }
    return new sequelize_typescript_1.Sequelize({
        database: process.env.DB_NAME || "real_estate_db",
        username: process.env.DB_USER || "postgres",
        password,
        host: process.env.DB_HOST || "127.0.0.1",
        port: Number(process.env.DB_PORT || 5432),
        dialect: "postgres",
        models,
    });
}
