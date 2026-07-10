import { prisma } from "../db.js";
import { existsSync, readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function main() {
  console.log("Starting A2 database seeding...");

  // 1. Load the dataset from F1
  const datasetPath = resolve(__dirname, "../../F1/study-screener/src/data/dataset.json");
  if (!existsSync(datasetPath)) {
    throw new Error(`Dataset file not found at ${datasetPath}`);
  }
  const dataset = JSON.parse(readFileSync(datasetPath, "utf8"));

  // 2. Clear existing data
  console.log("Clearing existing abstracts...");
  await prisma.abstract.deleteMany({});

  // 3. Flatten all studies from every synthesis into individual abstract rows
  let count = 0;
  for (const synthesis of dataset) {
    for (const study of synthesis.studies) {
      await prisma.abstract.create({
        data: {
          externalId: study.id,
          title: study.title,
          authors: study.authors,
          year: study.year,
          abstract: study.abstract,
          synthesisTitle: synthesis.title,
        },
      });
      count++;
    }
  }

  console.log(`Seeded ${count} abstracts successfully.`);
}

main()
  .catch((e) => {
    console.error("Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
