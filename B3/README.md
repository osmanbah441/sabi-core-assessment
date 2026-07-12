# B3: Per-Client Data Isolation Architecture

This directory implements database-level multi-tenant isolation using PostgreSQL
Row-Level Security (RLS). It ensures Client A can never access Client B's data,
even if an application-layer bug fails to filter by client. To maximize security
compliance, this architecture layers Role-Based Access Control (RBAC) directly
alongside RLS boundaries.

---

## Why Row-Level Security (RLS)?

- **Separate Databases/Schemas:** High operational cost, resource
  underutilization, and complex migration management routines.
- **Row-Level Security (RLS):** Maximum shared compute/resource efficiency
  paired with absolute structural data safety enforced natively by the database
  engine kernel.

---

## Environment Setup

Create a `.env` file in the root directory:

```env
# To use the provided database in docker-compose: 
# Change the docker-compose.yml file to point to your own database if needed
# Then run the application using docker-compose up

DATABASE_URL="postgresql://sabicore_admin:password123@localhost:5432/sabicore_dev?schema=public"
APP_DATABASE_URL="postgresql://sabi_app:sabi_secure_pass123@localhost:5432/sabicore_dev?schema=public"
JWT_SECRET="sabi_super_secure_secret_token_key_12345"
PORT=3000
```

---

## How to Start & Run

### 1. Initialize Infrastructure & Application

Assuming the docker container is running from the root `README.md` file
instructions.

Navigate to this directory, install local dependencies, and synchronize the
schema:

```bash
cd B3
npm install
npx prisma migrate dev
```

### 2. Seed and Start the Workspace

Initialize the dataset, launch the runtime system, and execute testing checks:

```bash
# Seed the database with multi-tenant data
npm run seed

# Start the application server
npm run start

# Run the automated test suite note new terminal needed for the test
npm run test
```

### 3. Database Tools & Introspection (Optional)

```bash
# Launch Prisma Studio to inspect the schema models visually
npx prisma studio

# Connect directly to the underlying PostgreSQL interactive shell via Docker
docker exec -it sabicore-postgres psql -U sabicore_admin -d sabicore_dev
```

---

## Useful Diagnostic SQL Commands

Execute these query snippets inside the database shell or your query runner to
analyze the seeded architecture state. _Note: The password for all generated
users is `password123`._

```sql
-- Inspect available users, assigned roles, and workspace client owners
SELECT id, email, role, client_id FROM users;

-- View total global raw studies in the database before tenant restrictions are applied
SELECT COUNT(*) FROM studies;
```

---

## Manual Testing Guide (Postman / Insomnia)

Follow these precise steps sequentially within your API client tool to verify
multi-tenant isolation guarantees.

### 1. Authenticate to Obtain Your Scoped JWT Token

- **Method:** `POST`
- **URL:** `http://localhost:3000/api/auth/login`
- **Headers:** `Content-Type: application/json`
- **Body (JSON):** _(Simulating an Alpha client analyst with a restricted viewer
  role)_

```json
{
  "email": "analyst@alpha.com",
  "password": "password123"
}
```

- **Action:** Copy the string value inside the `"token"` parameter from the JSON
  response object.

### 2. Fetch Isolated Workspace Resources (RLS Read Boundary Check)

- **Method:** `GET`
- **URL:** `http://localhost:3000/api/studies`
- **Auth / Headers:** In Postman/Insomnia, open the **Auth** tab, choose
  **Bearer Token**, and paste your token. _(Alternatively, add an
  `Authorization` header with the format `Bearer <YOUR_TOKEN>`)_
- **Expected Behavior:** The backend creates an ephemeral Prisma Client
  extension tied explicitly to an isolated database session. PostgreSQL applies
  the RLS policies natively, filtering the dataset at the kernel layer.
- **Verification Proof:** While there are **50 total studies** globally in the
  database, the returned array size is significantly lower, representing only
  the records matching your authenticated `clientId`.

### 3. Verify Active Blocking on Cross-Tenant Infiltration (RLS Leak Proof)

To acquire valid test targets across different client scopes, run this query:

```sql
SELECT DISTINCT ON (client_id) id AS study_id, client_id, title FROM studies;
```

This query will return unique studies id for each client. In our case, it will
return 2 studies id, one for client 1 and one for client 2. use this when you
need to target an out-of-bounds record for testing purposes. one studies will
success if the current user is an owner or viewer and fail it not so try out
both.

- **Method:** `GET`
- **URL:** `http://localhost:3000/api/studies/:id`
- **Action:** use the id fetched from the previous query

### 4. Verify Role-Based Mutation Limits (RBAC Policy Enforcement)

If the authenticated user logs in with a restricted `viewer` role, the system
prevents illegal resource modifications or deletions outside their authorization
grade.

- **Method:** `DELETE`
- **URL:** `http://localhost:3000/api/studies/:id` _(Targeting an ID that exists
  within their own client space)_
- **Expected Behavior:** RBAC validations guard the structural mutation
  endpoints. Even though the resource belongs to their client workspace, a
  viewer account lacks write privileges, terminating the workflow with a safe
  error layout:

```json
{
  "error": "Record not found."
}
```

Sample RLS-safe study payload for POST:

- **Method:** POST
- **URL:** `http://localhost:3000/api/studies`
- **Headers:** `Content-Type: application/json`,
  `Authorization: Bearer <YOUR_TOKEN>`
- **Body (JSON):**

```json
{
  "title": "REM Sleep Behavior Disorder Cohort Analysis",
  "authors": "L. Zhao",
  "year": 2024,
  "abstract": "A 10-year longitudinal study evaluating neurodegenerative disease conversion rates in a cohort of idiopathic REM sleep behavior disorder patients.",
  "status": "undecided",
  "synthesisId": "d6258bba-95c4-483d-80bf-2e7e73a1d3cd"
}
```

Expect if client has viewer role, the POST request to create a new study will be
rejected by the RLS policy.

- **Response:**

```json
{
  "error": "Forbidden: Action violates multi-tenant security policy or role permissions."
}
```
