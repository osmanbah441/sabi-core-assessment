import express, { json } from "express";
import cors from "cors";
import { prisma } from "./db.js";
import { search } from "./lib/search.js";
import { embedText } from "./lib/embedder.js";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(cors());
app.use(json());

// ─────────────────────────────────────────────────────────────────────────────
// Health
// ─────────────────────────────────────────────────────────────────────────────

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "a2-semantic-search" });
});

// ─────────────────────────────────────────────────────────────────────────────
// Abstracts
// ─────────────────────────────────────────────────────────────────────────────

/**
 * GET /api/abstracts
 * Returns all abstracts (without the embedding vectors for payload size).
 */
app.get("/api/abstracts", async (_req, res, next) => {
  try {
    const abstracts = await prisma.abstract.findMany({
      select: {
        id: true,
        externalId: true,
        title: true,
        authors: true,
        year: true,
        abstract: true,
        synthesisTitle: true,
      },
      orderBy: [{ synthesisTitle: "asc" }, { year: "desc" }, { title: "asc" }],
    });

    return res.json({
      meta: { total: abstracts.length },
      data: abstracts,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/abstracts
 * Adds a new abstract to the corpus and automatically embeds it.
 *
 * Body: { externalId, title, authors, year, abstract, synthesisTitle }
 */
app.post("/api/abstracts", async (req, res, next) => {
  try {
    const { externalId, title, authors, year, abstract: abstractText, synthesisTitle } = req.body;

    if (!externalId || !title || !authors || !year || !abstractText || !synthesisTitle) {
      return res.status(400).json({
        error: "Missing required fields: externalId, title, authors, year, abstract, synthesisTitle",
      });
    }

    // Auto-embed on insert using the local model
    const textToEmbed = `${title}\n${authors}\n${abstractText}`;
    const embedding = await embedText(textToEmbed);

    const created = await prisma.abstract.create({
      data: {
        externalId,
        title,
        authors,
        year: parseInt(year, 10),
        abstract: abstractText,
        synthesisTitle,
      },
    });

    await prisma.$executeRawUnsafe(
      `UPDATE abstracts SET embedding = $1::vector WHERE id = $2::uuid`,
      JSON.stringify(embedding),
      created.id
    );

    return res.status(201).json({
      id: created.id,
      externalId: created.externalId,
      title: created.title,
      authors: created.authors,
      year: created.year,
      abstract: created.abstract,
      synthesisTitle: created.synthesisTitle,
      embedded: true,
    });
  } catch (err) {
    next(err);
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// Semantic Search
// ─────────────────────────────────────────────────────────────────────────────

/**
 * GET /api/search?q=<query>
 * Embeds the query using the local model, computes cosine similarity against
 * all stored abstract embeddings, and returns the top-5 most relevant results.
 */
app.get("/api/search", async (req, res, next) => {
  try {
    const q = req.query.q;
    if (!q || typeof q !== "string" || q.trim().length === 0) {
      return res.status(400).json({ error: "Query parameter `q` is required." });
    }

    const result = await search(q.trim());
    return res.json(result);
  } catch (err) {
    next(err);
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// Error handler
// ─────────────────────────────────────────────────────────────────────────────

app.use((err, _req, res, _next) => {
  console.error("API Error:", err);
  return res.status(500).json({
    error: "Internal Server Error",
    message: err.message,
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// Bootstrap
// ─────────────────────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 3001;
app.listen(PORT, () =>
  console.log(`A2 Semantic Search API listening on port ${PORT}`)
);
