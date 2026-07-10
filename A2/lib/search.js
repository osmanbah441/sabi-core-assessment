import { prisma } from "../db.js";
import { embedText } from "./embedder.js";

const TOP_K = 5;

/**
 * Search the abstract corpus for the top-K most relevant results.
 *
 * 1. Embed the query text using the local all-MiniLM-L6-v2 model
 * 2. Query PostgreSQL using pgvector's cosine distance operator (<=>)
 * 3. Return the top-K results sorted by similarity (descending)
 *
 * @param {string} queryText - Free-text search query
 * @param {number} [topK=5]  - Number of results to return
 * @returns {Promise<{ query: string, results: Array }>}
 */
export async function search(queryText, topK = TOP_K) {
  // 1. Embed the query using the local model
  const queryEmbedding = await embedText(queryText);

  // 2. Query Postgres using pgvector cosine distance: <=>
  // 1 - (embedding <=> :vector) is the cosine similarity.
  const rawResults = await prisma.$queryRawUnsafe(
    `SELECT 
       id, 
       external_id as "externalId", 
       title, 
       authors, 
       year, 
       abstract, 
       synthesis_title as "synthesisTitle",
       1 - (embedding <=> $1::vector) as similarity
     FROM abstracts
     WHERE embedding IS NOT NULL
     ORDER BY embedding <=> $1::vector ASC
     LIMIT $2`,
    JSON.stringify(queryEmbedding),
    topK
  );

  const results = rawResults.map((r) => ({
    ...r,
    similarity: parseFloat(parseFloat(r.similarity).toFixed(4)),
  }));

  return { query: queryText, results };
}

