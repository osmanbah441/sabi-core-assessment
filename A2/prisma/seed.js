import { prisma } from "./client.js";
import { getGeminiEmbedding } from "../utils.js";

import { existsSync, readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function main() {
  console.log("Starting A2 database seeding via Schema-Aligned Raw SQL...");

  // 1. Load the dataset from F1
  const datasetPath = resolve(__dirname, "../../mock_data.json");
  if (!existsSync(datasetPath)) {
    throw new Error(`Dataset file not found at ${datasetPath}`);
  }
  const dataset = JSON.parse(readFileSync(datasetPath, "utf8"));

  // 2. Clear existing data using the mapped database table name
  console.log("Clearing existing abstracts...");
  await prisma.$executeRawUnsafe(`TRUNCATE TABLE "abstracts" RESTART IDENTITY CASCADE;`);

  // 3. Flatten, embed, and insert
  console.log("Generating embeddings via Gemini API and executing database writes...");
  console.log("Using model: gemini-embedding-2 (768 dimensions)\n");

  let count = 0;
  const totalStudies = dataset.reduce((acc, synthesis) => acc + synthesis.studies.length, 0);

  for (const synthesis of dataset) {
    for (const study of synthesis.studies) {
      count++;
      
      const textToEmbed = `${study.title}\n${study.authors}\n${study.abstract}`;
      process.stdout.write(`  Embedding & Saving [${count}/${totalStudies}]: ${study.title.substring(0, 40)}...`);

      // 1. Get the 768-dimensional float array from your fixed Gemini utility
      const embeddingArray = await getGeminiEmbedding(textToEmbed);

      // Convert the array into the standard PostgreSQL vector literal format: '[0.12,0.34,...]'
      const pgVectorString = `[${embeddingArray.join(",")}]`;

      // 2. Execute unsafe raw statement matching your exact database schema layout
      await prisma.$executeRawUnsafe(
        `INSERT INTO "abstracts" (
          "id", 
          "external_id", 
          "title", 
          "authors", 
          "year", 
          "abstract", 
          "synthesis_title", 
          "embedding"
        ) VALUES (
          gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7::vector
        )`,
        study.id,
        study.title,
        study.authors,
        study.year,
        study.abstract,
        synthesis.title,
        pgVectorString
      );

      console.log(" ✓");
    }
  }

  console.log(`\n✅ Success! Seeded and embedded all ${count} abstracts into the "abstracts" table.`);
}

main()
  .catch((e) => {
    console.error("\n❌ Error during seeding:", e.message);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });