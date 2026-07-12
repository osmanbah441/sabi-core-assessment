# A2: Local Semantic Search Engine over Document Corpus

This directory implements a localized Semantic Search engine running on a
dedicated database subsystem (`sabicore_semantic`) on port `3001`.

I currently do not have a debit card available or the budget to spend on OpenAI
API. Using Gemini API in this assessment. You can get an api key from google AI
Studio

---

## Environment Setup

Create a `.env` file in the `A2` directory:

```env
GEMINI_API_KEY="replace with your own gemini api key from https://aistudio.google.com/api-keys"
DATABASE_URL="postgresql://sabicore_admin:password123@localhost:5432/sabicore_semantic?schema=public"
PORT=3001
```

---

## How to Start & Run

```bash
cd A2
npm install
npx prisma migrate dev
npm run seed
npm run start
npm run test

# optional launch prisma studio to see the data.
npx prisma studio
```

---

## Manual Testing & Search Evaluation

### 1. Execute Free-Text Semantic Query via Postman / Insomnia

Note: use the evaluation queries from the `test.js` file to test the search
functionality. You'll see the results in the terminal when you run
`npm run test`.

- **Method:** `GET`
- **URL:** `http://localhost:3001/api/search?q="replace with search term"`
- **Headers:** `Content-Type: application/json`

- **Expected Response:** A JSON array containing exactly the **top-5** closest
  research abstracts, calculated natively via PostgreSQL and sorted descending
  by relevance.

---
