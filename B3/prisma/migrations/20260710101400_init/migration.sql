-- CreateEnum
CREATE TYPE "Role" AS ENUM ('OWNER', 'EDITOR', 'VIEWER');

-- CreateTable
CREATE TABLE "clients" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "clients_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "client_id" UUID NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "syntheses" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "title" TEXT NOT NULL,
    "is_priority" BOOLEAN NOT NULL,
    "client_id" UUID NOT NULL,

    CONSTRAINT "syntheses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "studies" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "title" TEXT NOT NULL,
    "authors" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "abstract" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'undecided',
    "synthesis_id" UUID NOT NULL,
    "client_id" UUID NOT NULL,

    CONSTRAINT "studies_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "syntheses" ADD CONSTRAINT "syntheses_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "studies" ADD CONSTRAINT "studies_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "clients"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "studies" ADD CONSTRAINT "studies_synthesis_id_fkey" FOREIGN KEY ("synthesis_id") REFERENCES "syntheses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- 1. Create a restricted database user 'sabi_app' if it does not already exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'sabi_app') THEN
    CREATE USER sabi_app WITH PASSWORD 'sabi_secure_pass123';
  END IF;
END
$$;

-- Grant permissions to the restricted app user
GRANT CONNECT ON DATABASE postgres TO sabi_app;
GRANT USAGE ON SCHEMA public TO sabi_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO sabi_app;
GRANT USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA public TO sabi_app;

-- Apply default privileges so future tables/sequences are also accessible to sabi_app
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO sabi_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT, UPDATE ON SEQUENCES TO sabi_app;

-- 2. Enable ROW LEVEL SECURITY on all target tables
ALTER TABLE "clients" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "syntheses" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "studies" ENABLE ROW LEVEL SECURITY;

-- Force RLS on all target tables so it applies even to the table owner
ALTER TABLE "clients" FORCE ROW LEVEL SECURITY;
ALTER TABLE "users" FORCE ROW LEVEL SECURITY;
ALTER TABLE "syntheses" FORCE ROW LEVEL SECURITY;
ALTER TABLE "studies" FORCE ROW LEVEL SECURITY;

-- 3. Create security policies for 'syntheses' table
DROP POLICY IF EXISTS select_syntheses_policy ON "syntheses";
CREATE POLICY select_syntheses_policy ON "syntheses"
  FOR SELECT
  USING (client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid);

DROP POLICY IF EXISTS insert_syntheses_policy ON "syntheses";
CREATE POLICY insert_syntheses_policy ON "syntheses"
  FOR INSERT
  WITH CHECK (
    client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    AND NULLIF(current_setting('app.current_user_role', true), '') IN ('OWNER', 'EDITOR')
  );

DROP POLICY IF EXISTS update_syntheses_policy ON "syntheses";
CREATE POLICY update_syntheses_policy ON "syntheses"
  FOR UPDATE
  USING (client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid)
  WITH CHECK (
    client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    AND NULLIF(current_setting('app.current_user_role', true), '') IN ('OWNER', 'EDITOR')
  );

DROP POLICY IF EXISTS delete_syntheses_policy ON "syntheses";
CREATE POLICY delete_syntheses_policy ON "syntheses"
  FOR DELETE
  USING (
    client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    AND NULLIF(current_setting('app.current_user_role', true), '') = 'OWNER'
  );

-- Create security policies for 'studies' table
DROP POLICY IF EXISTS select_studies_policy ON "studies";
CREATE POLICY select_studies_policy ON "studies"
  FOR SELECT
  USING (client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid);

DROP POLICY IF EXISTS insert_studies_policy ON "studies";
CREATE POLICY insert_studies_policy ON "studies"
  FOR INSERT
  WITH CHECK (
    client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    AND NULLIF(current_setting('app.current_user_role', true), '') IN ('OWNER', 'EDITOR')
    AND EXISTS (
      SELECT 1 FROM "syntheses"
      WHERE id = synthesis_id
      AND client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    )
  );

DROP POLICY IF EXISTS update_studies_policy ON "studies";
CREATE POLICY update_studies_policy ON "studies"
  FOR UPDATE
  USING (client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid)
  WITH CHECK (
    client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    AND NULLIF(current_setting('app.current_user_role', true), '') IN ('OWNER', 'EDITOR')
    AND EXISTS (
      SELECT 1 FROM "syntheses"
      WHERE id = synthesis_id
      AND client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    )
  );

DROP POLICY IF EXISTS delete_studies_policy ON "studies";
CREATE POLICY delete_studies_policy ON "studies"
  FOR DELETE
  USING (
    client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    AND NULLIF(current_setting('app.current_user_role', true), '') = 'OWNER'
  );

-- Create security policies for 'users' table (to allow auth lookup when no client_id is set, then restrict to client_id)
DROP POLICY IF EXISTS select_users_policy ON "users";
CREATE POLICY select_users_policy ON "users"
  FOR SELECT
  USING (
    client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    OR current_setting('app.current_client_id', true) IS NULL
    OR current_setting('app.current_client_id', true) = ''
  );

DROP POLICY IF EXISTS insert_users_policy ON "users";
CREATE POLICY insert_users_policy ON "users"
  FOR INSERT
  WITH CHECK (
    client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    AND NULLIF(current_setting('app.current_user_role', true), '') IN ('OWNER', 'EDITOR')
  );

DROP POLICY IF EXISTS update_users_policy ON "users";
CREATE POLICY update_users_policy ON "users"
  FOR UPDATE
  USING (client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid)
  WITH CHECK (
    client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    AND NULLIF(current_setting('app.current_user_role', true), '') IN ('OWNER', 'EDITOR')
  );

DROP POLICY IF EXISTS delete_users_policy ON "users";
CREATE POLICY delete_users_policy ON "users"
  FOR DELETE
  USING (
    client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    AND NULLIF(current_setting('app.current_user_role', true), '') = 'OWNER'
  );

-- Create security policies for 'clients' table
DROP POLICY IF EXISTS select_clients_policy ON "clients";
CREATE POLICY select_clients_policy ON "clients"
  FOR SELECT
  USING (
    id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    OR current_setting('app.current_client_id', true) IS NULL
    OR current_setting('app.current_client_id', true) = ''
  );

DROP POLICY IF EXISTS update_clients_policy ON "clients";
CREATE POLICY update_clients_policy ON "clients"
  FOR UPDATE
  USING (id = NULLIF(current_setting('app.current_client_id', true), '')::uuid)
  WITH CHECK (
    id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    AND NULLIF(current_setting('app.current_user_role', true), '') = 'OWNER'
  );

DROP POLICY IF EXISTS delete_clients_policy ON "clients";
CREATE POLICY delete_clients_policy ON "clients"
  FOR DELETE
  USING (
    id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    AND NULLIF(current_setting('app.current_user_role', true), '') = 'OWNER'
  );

