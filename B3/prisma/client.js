import { PrismaClient } from "./generated/client.js";
import { PrismaPg } from "@prisma/adapter-pg";

import dotenv from 'dotenv';
dotenv.config();

const appConnectionString = process.env.APP_DATABASE_URL;
const adminConnectionString = process.env.DATABASE_URL;

if (!appConnectionString && !adminConnectionString) {
  throw new Error("CRITICAL: APP_DATABASE_URL or DATABASE_URL variable is missing from your environment setup.");
}
const adapter = new PrismaPg({ connectionString: appConnectionString });
const adminAdapter = new PrismaPg({ connectionString: adminConnectionString });

// Enforce RLS and the express app uses this.
export const prisma = new PrismaClient({ adapter: adapter });

// Bypass RLS for admin tasks, e.g. seeding.
export const prismaAdmin = new PrismaClient({ adapter: adminAdapter });
