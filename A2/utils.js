import { prisma } from "./prisma/client.js";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({});


export async function getGeminiEmbedding(text, isQuery = false) {
  const formattedContent = isQuery 
    ? `task: search result | query: ${text}`
    : `task: search result | text: ${text}`;

  try {
    const response = await ai.models.embedContent({
      model: "gemini-embedding-2",
      contents: formattedContent,
      config: {
        outputDimensionality: 768
      }
    });

    return response.embeddings[0].values;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
}


export async function search(queryText, topK = 5) {
  const queryEmbedding = await getGeminiEmbedding(queryText, true);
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

