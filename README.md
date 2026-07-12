# Sabi Core - Software Engineer (AI & Research Platforms) Assessment

This repository contains my solutions for the Sabi Core Take-Home Assessment.
Per the instructions, I have selected one question from each of the three
distinct tracks to demonstrate my approach to frontend development, backend
architecture, and AI integration.

## Selected Tracks & Questions

- **Track 1: Frontend** -> `\F1`: Study Screener Interface
- **Track 2: Backend & APIs** -> `\B3`: Per-Client Data Isolation Architecture
- **Track 3: AI Integration** -> `\A2`: Semantic Search Over a Document Corpus

---

## Repository Structure

The project is structured into self-contained directories with dedicated
configurations:

```text
├── F1/                      # Track 1: React + Vite Frontend UI
├── B3/                      # Track 2: Prisma Schema & SQL DDL Isolation Layer
├── A2/                      # Track 3: Node.js + Express Semantic Search API
├── docker-compose.yml       # Shared PostgreSQL 17 + pgvector Infrastructure
└── README.md                # This Parent Layout Document
└── mock_data.json           # Mock data for the entire assessment
```

## Infrastructure Setup

To ensure consistent runtime environments and robust testing for the database
layers (specifically the Row-Level Security in B3 and vector storage in A2), a
local multi-container environment is provided.

### Prerequisites

- Node.js: v24 or higher
- npm: v11 or higher
- Docker & Docker Compose

## Spin Up the Database

From the root directory, execute the following command to initialize PostgreSQL
17 equipped with the pgvector extension:

```bash
docker compose up -d

### verify the container is running
docker container list -f name=sabicore-postgres
```

## NOTE:

This container uses port 5432, which is the default port for PostgreSQL. If you
have a PostgreSQL server running on your machine, you will need to stop it
before running this command or you can change the port in the
`docker-compose.yml` file. Note also to change the entire port in the B3 and A2
applications .env files to match.
