-- 1. Create a restricted database user 'sabi_app' if it does not already exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'sabi_app') THEN
    CREATE USER sabi_app WITH PASSWORD 'sabi_secure_pass123';
  END IF;
END
$$;

-- Enable RLS on your table
ALTER TABLE "Posts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Posts" FORCE ROW LEVEL SECURITY;

-- Create a policy that restricts rows by userId
CREATE POLICY tenant_isolation_policy ON "Posts"
USING (
    "Posts"."orgId"::text = current_setting('user.userId', true)::text
);

-- Optional: Allow admins to bypass RLS
CREATE POLICY admin_isolation_policy ON "Posts"
USING (
    current_setting('user.admin', true) = 'true'
);


-- Grant permissions to the restricted app user
GRANT CONNECT ON DATABASE postgres TO sabi_app;
GRANT USAGE ON SCHEMA public TO sabi_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO sabi_app;
GRANT USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA public TO sabi_app;

-- Apply default privileges so future tables/sequences are also accessible to sabi_app
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO sabi_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT, UPDATE ON SEQUENCES TO sabi_app;

-- 2. Enable ROW LEVEL SECURITY on all target tables
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.syntheses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.studies ENABLE ROW LEVEL SECURITY;

-- Force RLS on all target tables so it applies even to the table owner
ALTER TABLE public.clients FORCE ROW LEVEL SECURITY;
ALTER TABLE public.users FORCE ROW LEVEL SECURITY;
ALTER TABLE public.syntheses FORCE ROW LEVEL SECURITY;
ALTER TABLE public.studies FORCE ROW LEVEL SECURITY;

-- 3. Create security policies for 'syntheses' table
DROP POLICY IF EXISTS select_syntheses_policy ON public.syntheses;
CREATE POLICY select_syntheses_policy ON public.syntheses
  FOR SELECT
  USING (client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid);

DROP POLICY IF EXISTS insert_syntheses_policy ON public.syntheses;
CREATE POLICY insert_syntheses_policy ON public.syntheses
  FOR INSERT
  WITH CHECK (
    client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    AND NULLIF(current_setting('app.current_user_role', true), '') IN ('OWNER', 'EDITOR')
  );

DROP POLICY IF EXISTS update_syntheses_policy ON public.syntheses;
CREATE POLICY update_syntheses_policy ON public.syntheses
  FOR UPDATE
  USING (client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid)
  WITH CHECK (
    client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    AND NULLIF(current_setting('app.current_user_role', true), '') IN ('OWNER', 'EDITOR')
  );

DROP POLICY IF EXISTS delete_syntheses_policy ON public.syntheses;
CREATE POLICY delete_syntheses_policy ON public.syntheses
  FOR DELETE
  USING (
    client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    AND NULLIF(current_setting('app.current_user_role', true), '') = 'OWNER'
  );

-- Create security policies for 'studies' table
DROP POLICY IF EXISTS select_studies_policy ON public.studies;
CREATE POLICY select_studies_policy ON public.studies
  FOR SELECT
  USING (client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid);

DROP POLICY IF EXISTS insert_studies_policy ON public.studies;
CREATE POLICY insert_studies_policy ON public.studies
  FOR INSERT
  WITH CHECK (
    client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    AND NULLIF(current_setting('app.current_user_role', true), '') IN ('OWNER', 'EDITOR')
    AND EXISTS (
      SELECT 1 FROM public.syntheses
      WHERE id = synthesis_id
      AND client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    )
  );

DROP POLICY IF EXISTS update_studies_policy ON public.studies;
CREATE POLICY update_studies_policy ON public.studies
  FOR UPDATE
  USING (client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid)
  WITH CHECK (
    client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    AND NULLIF(current_setting('app.current_user_role', true), '') IN ('OWNER', 'EDITOR')
    AND EXISTS (
      SELECT 1 FROM public.syntheses
      WHERE id = synthesis_id
      AND client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    )
  );

DROP POLICY IF EXISTS delete_studies_policy ON public.studies;
CREATE POLICY delete_studies_policy ON public.studies
  FOR DELETE
  USING (
    client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    AND NULLIF(current_setting('app.current_user_role', true), '') = 'OWNER'
  );

-- Create security policies for 'users' table (to allow auth lookup when no client_id is set, then restrict to client_id)
DROP POLICY IF EXISTS select_users_policy ON public.users;
CREATE POLICY select_users_policy ON public.users
  FOR SELECT
  USING (
    client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    OR current_setting('app.current_client_id', true) IS NULL
    OR current_setting('app.current_client_id', true) = ''
  );

DROP POLICY IF EXISTS insert_users_policy ON public.users;
CREATE POLICY insert_users_policy ON public.users
  FOR INSERT
  WITH CHECK (
    client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    AND NULLIF(current_setting('app.current_user_role', true), '') IN ('OWNER', 'EDITOR')
  );

DROP POLICY IF EXISTS update_users_policy ON public.users;
CREATE POLICY update_users_policy ON public.users
  FOR UPDATE
  USING (client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid)
  WITH CHECK (
    client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    AND NULLIF(current_setting('app.current_user_role', true), '') IN ('OWNER', 'EDITOR')
  );

DROP POLICY IF EXISTS delete_users_policy ON public.users;
CREATE POLICY delete_users_policy ON public.users
  FOR DELETE
  USING (
    client_id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    AND NULLIF(current_setting('app.current_user_role', true), '') = 'OWNER'
  );

-- Create security policies for 'clients' table
DROP POLICY IF EXISTS select_clients_policy ON public.clients;
CREATE POLICY select_clients_policy ON public.clients
  FOR SELECT
  USING (
    id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    OR current_setting('app.current_client_id', true) IS NULL
    OR current_setting('app.current_client_id', true) = ''
  );

DROP POLICY IF EXISTS update_clients_policy ON public.clients;
CREATE POLICY update_clients_policy ON public.clients
  FOR UPDATE
  USING (id = NULLIF(current_setting('app.current_client_id', true), '')::uuid)
  WITH CHECK (
    id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    AND NULLIF(current_setting('app.current_user_role', true), '') = 'OWNER'
  );

DROP POLICY IF EXISTS delete_clients_policy ON public.clients;
CREATE POLICY delete_clients_policy ON public.clients
  FOR DELETE
  USING (
    id = NULLIF(current_setting('app.current_client_id', true), '')::uuid
    AND NULLIF(current_setting('app.current_user_role', true), '') = 'OWNER'
  );
