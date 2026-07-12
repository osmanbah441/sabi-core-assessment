import { search } from "./utils.js";
import { prisma } from "./prisma/client.js";

// ─────────────────────────────────────────────────────────────────────────────
// Three test queries spanning both synthesis groups
// ─────────────────────────────────────────────────────────────────────────────

const TEST_QUERIES = [
  {
    query: "effects of sleep deprivation on memory and cognition",
    rationale:
      "Should surface Q3 Clinical Trials abstracts about REM deprivation, cognitive recovery, and sleep fragmentation.",
  },
  {
    query: "insulin resistance and glucose monitoring",
    rationale:
      "Should surface Metabolic Health abstracts about glucose monitoring, insulin sensitivity, and glycemic variability.",
  },
  {
    query: "circadian rhythm and light exposure",
    rationale:
      "Should surface Q3 Clinical Trials abstracts about circadian rhythms, melatonin syncing, and blue light filtering.",
  },
];

function printDivider() {
  console.log("─".repeat(90));
}

async function main() {
  console.log("╔══════════════════════════════════════════════════════════════════╗");
  console.log("║       A2 Semantic Search — Evaluation (3 Test Queries)          ║");
  console.log("╚══════════════════════════════════════════════════════════════════╝\n");

  let allPassed = true;

  for (let i = 0; i < TEST_QUERIES.length; i++) {
    const { query, rationale } = TEST_QUERIES[i];

    console.log(`\n📌 Test Query ${i + 1}: "${query}"`);
    console.log(`   Rationale: ${rationale}`);
    printDivider();

    try {
      const result = await search(query);

      console.log(
        `${"Rank".padEnd(6)}${"Similarity".padEnd(13)}${"Group".padEnd(30)}${"Title"}`
      );
      printDivider();

      for (let j = 0; j < result.results.length; j++) {
        const r = result.results[j];
        const rank = `#${j + 1}`.padEnd(6);
        const sim = r.similarity.toFixed(4).padEnd(13);
        const group = r.synthesisTitle.padEnd(30);
        console.log(`${rank}${sim}${group}${r.title}`);
      }

      // Basic sanity: top result should have similarity > 0.3
      if (result.results.length > 0 && result.results[0].similarity < 0.3) {
        console.log("\n⚠️  WARNING: Top result similarity is below 0.3 — results may not be relevant.");
        allPassed = false;
      } else {
        console.log("\n✅ Top results look relevant (similarity > 0.3)");
      }
    } catch (err) {
      console.error(`\n❌ Error running query: ${err.message}`);
      allPassed = false;
    }

    printDivider();
  }

  console.log("\n");
  if (allPassed) {
    console.log("══════════════════════════════════════════════════════════════════");
    console.log("✅ ALL 3 EVALUATION QUERIES RETURNED SENSIBLE RESULTS");
    console.log("══════════════════════════════════════════════════════════════════");
  } else {
    console.log("══════════════════════════════════════════════════════════════════");
    console.log("⚠️  SOME EVALUATION QUERIES HAD ISSUES — review output above");
    console.log("══════════════════════════════════════════════════════════════════");
    process.exitCode = 1;
  }
}

main()
  .catch((e) => {
    console.error("Evaluation failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
