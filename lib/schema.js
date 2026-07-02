import { pgTable, serial, text, vector, timestamp } from "drizzle-orm/pg-core";

const notes = pgTable("notes", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  vector: vector("vector", { dimensions: 3072 }).notNull(),
  created_at: timestamp("created_at", { withTimezone: true }).defaultNow(),
})
export default notes;