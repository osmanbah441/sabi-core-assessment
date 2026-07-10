# Sabi Core Multi-Tenant Backend

Welcome to the backend codebase for **Sabi Core**, a multi-tenant research data platform. This application enforces rigorous data isolation at the database layer using PostgreSQL **Row-Level Security (RLS)** driven by modern **Prisma Client Extensions** (`$extends`).

---

## Architecture & Security Model

Sabi Core isolates tenant data using a combination of application session contexts and PostgreSQL RLS:

1. **Authentication Boundary:** Users log in via `POST /api/auth/login` and receive a JWT. The JWT contains their `userId`, `email`, `role` (`OWNER`, `EDITOR`, or `VIEWER`), and `clientId`.

2. **Session Context Injection (Prisma Client Extensions):** 
   Instead of keeping transactions open during the entire request lifecycle, we use Prisma Client Extensions (`$extends`) on a request-scoped client instance. For every query on this client:
   - The extension intercepts the operation using `$allOperations`.
   - It starts a short-lived transaction on the unextended connection pool.
   - It runs `SELECT set_config(...)` to inject `app.current_client_id` and `app.current_user_role` as transaction-local session settings.
   - It executes the query within the transaction and immediately releases it.
   - This ensures safe connection reuse, high performance, and prevents session leak across different concurrent requests.

3. **Database-Level Policies (Migrations-Driven):** 
   Row-Level Security policies are applied directly in the database migration (`20260710101400_init/migration.sql`), ensuring that all tables created are secured from inception. The policies enforce:
   - **Tenant Isolation:** Users can only query or modify records matching their `client_id` (retrieved from `app.current_client_id`).
   - **Role-Based Permissions:**
     - `OWNER` & `EDITOR` roles can perform writes (`INSERT` / `UPDATE`).
     - Only the `OWNER` role can delete records (`DELETE`).
     - `VIEWER` roles are restricted from all database modifications (returning an RLS violation error).
   - **Referential Integrity:** Study insertions validate that the targeted `synthesis_id` also belongs to the same client, preventing cross-tenant logical linkage injection attacks.
   - **Bootstrap Exception:** The `users` and `clients` tables allow read access when `app.current_client_id` is empty, allowing the login authentication process to find a user's details before they are authenticated.

---

## Codebase Map

- **[prisma/schema.prisma](file:///c:/Users/osman/code/sabi-core-assessment/B3/prisma/schema.prisma)**: Database schema, models (`Client`, `User`, `Synthesis`, `Study`), and cascading deletes.
- **[prisma/migrations/20260710101400_init/migration.sql](file:///c:/Users/osman/code/sabi-core-assessment/B3/prisma/migrations/20260710101400_init/migration.sql)**: Contains the initial DDL table schemas combined with raw DDL statements creating the restricted `sabi_app` user and all RLS policies.
- **[db.js](file:///c:/Users/osman/code/sabi-core-assessment/B3/db.js)**: Instantiates `prisma` (superuser connection for database seed/auth bypass) and `rlsPrisma` (restricted connection using `sabi_app` database user).
- **[middleware.js](file:///c:/Users/osman/code/sabi-core-assessment/B3/middleware.js)**: Refactored request-scoped RLS context middleware (`rlsContext`) which extends the `rlsPrisma` client on `req.tx`.
- **[server.js](file:///c:/Users/osman/code/sabi-core-assessment/B3/server.js)**: Express server containing routing logic, handlers, and centralized database error mapping (translating RLS violations to `403 Forbidden` statuses).
- **[test_api.js](file:///c:/Users/osman/code/sabi-core-assessment/B3/test_api.js)**: Integration test suite executing full tenant isolation and role restriction flows.

---

## Prerequisites

- **Node.js** (v18+)
- **PostgreSQL** (v17+) running locally on port `5432`

---

## Installation & Setup

### 1. Install Dependencies

Run the following command in the `/B3` folder:

```bash
npm install
```

### 2. Configure Environment Variables

Create a file named `.env` in the `/B3` directory.

> [!CAUTION]
> **NEVER DO THIS IN A PRODUCTION APP**
> The values below contain plaintext database usernames, passwords, and a secret JWT signature key. Storing plaintext secrets in a `.env` file within your source repository presents a major security risk (e.g. key leakage, unauthorized DB access). Always use secure environment management systems or secret vaults in production.

Copy and paste the following keys and values:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/postgres?schema=public"
APP_DATABASE_URL="postgresql://sabi_app:sabi_secure_pass123@localhost:5432/postgres?schema=public"
JWT_SECRET="sabi_super_secure_secret_token_key_12345"
PORT=3000
```

- **`DATABASE_URL`**: Connects as the database superuser (`postgres`). Used for migrations and database seeding.
- **`APP_DATABASE_URL`**: Connects as the restricted user (`sabi_app`). Used for tenant-scoped HTTP requests where RLS policies must be strictly enforced.

### 3. Reset and Apply Migrations

Apply the migration schema and configure the policies in the local database:

```bash
npx prisma migrate reset --force
```

This will drop the local schema, re-run `20260710101400_init/migration.sql` (creating tables, applying RLS policies, and establishing the restricted `sabi_app` user), and automatically seed the database.

---

## Running the Project

### Start the API Server

```bash
npm start
```

The Express server will start listening on port `3000`.

### Run Verification & Integration Tests

While the Express server is running, open a separate terminal and run:

```bash
npm test
```

This executes the automated integration tests which assert that:
- **Scenario 1:** Owner of Tenant 1 can read only their own tenant data and successfully perform writes.
- **Scenario 2:** Viewer of Tenant 1 can read data but gets blocked (`403 Forbidden`) upon attempting write operations.
- **Scenario 3:** Owner of Tenant 2 cannot access Tenant 1's data, and attempts to logically link records across tenants are rejected by the database policies.

---

## Limitations & Scope Constraints

As a demonstration platform focused on multi-tenant database-level RLS, this application purposely omits several standard production features:
- **No Pagination**: The API endpoints return all matching records in a single payload and do not support offset-based or cursor-based pagination.
- **No Throttling or Rate Limiting**: There is no protection against API abuse or brute-force requests.
- **No Detailed Logging & APM**: Structured request logging, performance metrics, and audit logs are not implemented.
- **Basic Input Validation**: Payloads are checked for presence, but strict schema validation (e.g. using Zod) is omitted.

---

## Steps to Make This Production-Ready

To move this backend implementation from a local demo into a secure, production-grade environment, implement the following steps:

1. **Secure Secret Management**:
   - Replace the local `.env` configuration with a dedicated secrets vault (such as HashiCorp Vault, AWS Secrets Manager, or GCP Secret Manager).
   - Inject database credentials and JWT keys into the application environment at startup, rotating passwords automatically.

2. **Strict Database Least-Privilege**:
   - Ensure the application connection role (`sabi_app`) only has access to database tables it directly utilizes.
   - Enforce strong network-level isolation (e.g., placing the database in a private subnet, allowing connections only from the API server cluster's VPC security groups).

3. **Enforce SSL/TLS Connections**:
   - Update `DATABASE_URL` and `APP_DATABASE_URL` to enforce SSL encryption (e.g. appending `&sslmode=verify-full` or `&ssl=true`) to protect credentials and payloads in transit.

4. **Connection Pooling Hardening**:
   - In production environments with high request volumes, use database connection pooling utilities like **PgBouncer** or **Prisma Accelerate**.
   - Ensure that pgBouncer is configured in **Session mode** or that transaction variables are carefully managed if using transaction-level pooling.

5. **JWT Token Best Practices**:
   - Replace the single long-lived JWT token with a pair of short-lived JWT Access Tokens (e.g. 15 minutes) and secure, HTTP-only, SameSite=Strict Refresh Tokens.
   - Perform signature verification and payload audits using robust cryptographic keys.

6. **Comprehensive Security Auditing**:
   - Enable PostgreSQL audit logging (`pgaudit`) to track when database variables are changed and to capture unauthorized policy violation logs (`42501` database errors) to a central security monitoring tool.
