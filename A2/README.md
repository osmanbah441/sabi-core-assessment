# A2 — Semantic Search over a Document Corpus

This project implements a local semantic search engine built on **Node.js, Express, PostgreSQL, and Prisma**. It embeds research abstracts using the open-source **`Xenova/all-MiniLM-L6-v2`** model (384 dimensions) running locally without needing any API keys.

---

## Architecture & Design Decisions

### 1. Vector Representation & Storage
- We store vectors using PostgreSQL's native `double precision[]` array type (represented in Prisma schema as `Float[]`).
- This makes the application completely portable and dependency-free, avoiding the need to compile or configure additional PostgreSQL extensions (like `pgvector`) in local development environments.

### 2. Application-Layer Cosine Similarity
- For small document corpora (such as our 50 abstracts), computing cosine similarity in the application layer takes **less than 1 millisecond**.
- We load the document embeddings from the database and compute similarity using a pure JavaScript vector dot-product/magnitude algorithm.

### 3. Scaling Path: The Case for `pgvector`
As the document corpus grows from 50 to millions of records, application-layer calculations become a bottleneck due to network I/O overhead (transferring millions of float arrays to Node) and CPU constraints. 

To transition this project to a production-scale vector search, the recommended path is:
1. **Enable pgvector**: Activate the extension on PostgreSQL: `CREATE EXTENSION IF NOT EXISTS vector;`.
2. **Store as Vector type**: Map the Prisma schema `embedding` to `Unsupported("vector(384)")`.
3. **Database-Level Similarity**: Use raw queries with pgvector distance operators:
   ```sql
   SELECT id, title, 1 - (embedding <=> $1::vector) as similarity
   FROM abstracts
   ORDER BY embedding <=> $1::vector ASC
   LIMIT 5;
   ```
4. **HNSW Indexing**: To avoid full-table scans, add a Hierarchical Navigable Small World (HNSW) index in Postgres:
   ```sql
   CREATE INDEX ON abstracts USING hnsw (embedding vector_cosine_ops);
   ```

---

## Prerequisites

- **Node.js** (v18+)
- **PostgreSQL** running locally on port `5432`

---

## Installation & Setup

### 1. Install Dependencies
Run in the `/A2` folder:
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the `/A2` directory:

> [!CAUTION]
> **NEVER DO THIS IN A PRODUCTION APP**
> The template below contains plaintext database credentials. Storing plaintext database URLs in a `.env` file inside a version-controlled repository exposes the database to severe compromise. Always use secret vaults or secure environment variables in production.

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/a2_semantic?schema=public"
PORT=3001
```

### 3. Run Migrations & Generate Client
Generate the table schema in your database:
```bash
npx prisma migrate dev --name init
```
This automatically generates the Prisma Client.

### 4. Seed the Database
Seed the 50 research abstracts from the dataset:
```bash
npm run db:seed
```

### 5. Generate Vector Embeddings
Compute embeddings for the seeded abstracts:
```bash
npm run embed
```
This will lazily download the open-source `all-MiniLM-L6-v2` model (cached locally) and populate all empty database embeddings.

---

## Running the Project

### Start the API Server
```bash
npm start
```
The server will start listening on port `3001`.

### API Endpoints
- **`GET /api/search?q=<query>`**: Computes query embedding and returns top-5 most similar abstracts.
- **`POST /api/abstracts`**: Inserts a new abstract, auto-generating and storing its embedding vector on the fly.
  - Body: `{ externalId, title, authors, year, abstract, synthesisTitle }`
- **`GET /api/abstracts`**: Returns all abstracts (vectors omitted for size).
- **`GET /api/health`**: Service status.

---

## Evaluation Results

We ran the evaluation script across 3 test queries. The results demonstrate precise semantic retrieval:

### Test Query 1: *"effects of sleep deprivation on memory and cognition"*
Surfaces abstracts addressing REM deprivation, sleep fragmentation, and cognitive correlates.
```
Rank  Similarity   Group                         Title
──────────────────────────────────────────────────────────────────────────────────────────
#1    0.5465       Q3 Clinical Trials            Neurological Patterns in REM Deprivation
#2    0.5425       Q3 Clinical Trials            Sleep Fragmentation in Neurodegenerative Cohorts
#3    0.5343       Q3 Clinical Trials            Obstructive Sleep Apnea Cognitive Correlates
#4    0.4839       Q3 Clinical Trials            Sleep spindles and Memory Consolidation
#5    0.4767       Q3 Clinical Trials            Cognitive Recovery via Slow-Wave Sleep Stimulation

✅ Top results look relevant (similarity > 0.3)
```

### Test Query 2: *"insulin resistance and glucose monitoring"*
Surfaces abstracts addressing continuous glucose monitoring, insulin sensitivity, and glycemic variability.
```
Rank  Similarity   Group                         Title
──────────────────────────────────────────────────────────────────────────────────────────
#1    0.5973       Metabolic Health Synthesis    Continuous Glucose Monitoring in Fasted States
#2    0.5608       Metabolic Health Synthesis    Insulin Sensitivity and High-Velocity Workloads
#3    0.5601       Metabolic Health Synthesis    Triglyceride-to-HDL Ratio as a Metabolic Marker
#4    0.5162       Metabolic Health Synthesis    Postprandial Glycemia in Type 2 Diabetics
#5    0.4709       Metabolic Health Synthesis    Circadian Aligning of Meal Times and Glycemic Excursions

✅ Top results look relevant (similarity > 0.3)
```

### Test Query 3: *"circadian rhythm and light exposure"*
Surfaces abstracts addressing melatonin syncing, circadian low periods, and blue light filters.
```
Rank  Similarity   Group                         Title
──────────────────────────────────────────────────────────────────────────────────────────
#1    0.6640       Q3 Clinical Trials            Melatonin Syncing via Narrow-Band Light
#2    0.5389       Q3 Clinical Trials            Circadian Rhythms and High Density Tasks
#3    0.4629       Metabolic Health Synthesis    Circadian Aligning of Meal Times and Glycemic Excursions
#4    0.4545       Q3 Clinical Trials            Blue Light Filtering and Sleep Quality Metrics
#5    0.3959       Metabolic Health Synthesis    Satiety Hormones under Sleep Deprived Conditions

✅ Top results look relevant (similarity > 0.3)
```

To run this evaluation harness manually, execute:
```bash
npm run evaluate
```
