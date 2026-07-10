import { existsSync, readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { Client } from 'pg';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function main() {
  console.log('Reading setup.sql...');
  const sqlPath = resolve(__dirname, './rls.sql');
  if (!existsSync(sqlPath)) {
    throw new Error(`setup.sql file not found at ${sqlPath}`);
  }
  const sql = readFileSync(sqlPath, 'utf8');

  console.log('Connecting to database using pg client...');
  const client = new Client({
    connectionString: process.env.DATABASE_URL
  });

  await client.connect();
  console.log('Executing SQL setup...');
  await client.query(sql);
  console.log('SQL setup and RLS policies applied successfully!');
  await client.end();
}

main().catch((e) => {
  console.error('Error applying SQL setup:', e);
  process.exit(1);
});
