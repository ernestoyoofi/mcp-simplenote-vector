import { cosineDistance, sql, gte } from "drizzle-orm";
import db from "../lib/db"
import schema from "../lib/schema"
import getGeminiEmbedding from "../lib/text-to-vector"

export const metainfo = {
  description: "Mencari catatan yang telah disimpan ke database",
  inputSchema: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "Kalimat pertanyaan atau topik yang ingin dicari informasinya.",
      },
    },
    required: ["query"],
  },
}

export default async function SearchNote({ query = null } = {}) {
  const querys = String(query).trim()
  const queryVector = await getGeminiEmbedding(querys)
  const vectorString = `[${queryVector.join(",")}]`
  const similaritySearchResults = await db.select({
    id: schema.id,
    content: schema.content,
    created_at: schema.created_at,
    similarity: sql`1 - (${cosineDistance(schema.vector, queryVector)})`,
  })
    .from(schema)
    .orderBy(sql`${schema.vector} <=> ${vectorString}::vector`)
    // .orderBy(cosineDistance(schema.vector, queryVector))
    .limit(5)
  
  const listNote = similaritySearchResults.map((item, i) => (`[NoteIndex: ${i}, ID: ${item.id}, Date: ${item.created_at}, Similarity: ${item.similarity}]: ${item.content}`)).join("\n\n")
  return {
    type: "text",
    text: listNote || "There are no relevant entries on that topic"
  }
}