import { eq } from "drizzle-orm"
import db from "../lib/db"
import schema from "../lib/schema"

export const metainfo = {
  description: "Menghapus catatan dari database",
  inputSchema: {
    type: "object",
    properties: {
      id: {
        type: "number",
        description: "ID catatan yang ingin dihapus",
      },
    },
    required: ["id"],
  },
}

export default async function DeleteNote({ id = null } = {}) {
  await db.delete(schema).where(eq(schema.id, id))

  return { type: "text", text: "Success delete note!" }
}