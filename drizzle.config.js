import "./lib/dotenv";
import { defineConfig } from "drizzle-kit";
import configdb from "./lib/init";

export default defineConfig({
  out: "./migrate",
  schema: "./lib/schema.js",
  dialect: "postgresql",
  dbCredentials: {
    ...configdb,
    ssl: configdb.ssl || false,
  },
});