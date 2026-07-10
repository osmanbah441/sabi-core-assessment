import { prisma } from "../db.js";
import { embedText } from "../lib/embedder.js";

async function main() {
  console.log("Fetching abstracts without embeddings...");

  const abstracts = await prisma.$queryRawUnsafe(
    `SELECT id, title, authors, abstract FROM abstracts WHERE embedding IS NULL ORDER BY external_id ASC`
  );

  if (abstracts.length === 0) {
    console.log("All abstracts already have embeddings. Nothing to do.");
    return;
  }

  console.log(`Found ${abstracts.length} abstracts to embed.`);
  console.log("Using local model: Xenova/all-MiniLM-L6-v2 (384 dimensions)\n");

  for (let i = 0; i < abstracts.length; i++) {
    const a = abstracts[i];
    const text = `${a.title}\n${a.authors}\n${a.abstract}`;

    process.stdout.write(`  Embedding ${i + 1}/${abstracts.length}: ${a.title.substring(0, 50)}...`);
    const embedding = await embedText(text);

    await prisma.$executeRawUnsafe(
      `UPDATE abstracts SET embedding = $1::vector WHERE id = $2::uuid`,
      JSON.stringify(embedding),
      a.id
    );

    console.log(" ✓");
  }

  console.log(`\n✅ All ${abstracts.length} abstracts embedded successfully.`);
}

main()
  .catch((e) => {
    console.error("Error during embedding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
