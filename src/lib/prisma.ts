import "dotenv/config";
import { PrismaClient } from "../../generated/client/index.js";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import mariadb from "mariadb";

const pool = mariadb.createPool({
  host: process.env.DATABASE_HOST || "localhost",
  user: process.env.DATABASE_USER || "root",
  password: process.env.DATABASE_PASSWORD || "",
  database: process.env.DATABASE_NAME || "labcontrol",
  connectionLimit: 5,
});

const adapter = new PrismaMariaDb(pool as any);

export const prisma = new PrismaClient({ adapter });

