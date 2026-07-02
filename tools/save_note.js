import db from "../lib/db"
import schema from "../lib/schema"
import getGeminiEmbedding from "../lib/text-to-vector"

export const metainfo = {
  description: "Menyimpan catatan kedalam database",
  inputSchema: {
    type: "object",
    properties: {
      content: {
        type: "string",
        description: "Isi teks catatan lengkap yang ingin disimpan.",
      },
    },
    required: ["content"],
  },
}

export default async function SaveNote({ content = null } = {}) {
  const insertContent = String(content).trim()
  const queryVector = await getGeminiEmbedding(insertContent)
  const returnid = await db.insert(schema).values({ content: insertContent, vector: queryVector }).returning({ id: schema.id })

  return { type: "text", text: `Success save note, ID: ${returnid[0].id}` }
}