import { defineConfig } from 'drizzle-kit';
import * as dotenv from 'dotenv';
import { parseDatabaseUrl } from './parseDatabaseUrl.ts';

dotenv.config();

const resolveDbCredentials = () => {
  const databaseUrl = process.env['DATABASE_URL']?.trim();
  if (databaseUrl) {
    const parsed = parseDatabaseUrl(
      databaseUrl,
      process.env['DATABASE_SSL_REJECT_UNAUTHORIZED'] === 'true',
    );
    if (!parsed.ok) {
      throw new Error(parsed.reason);
    }
    return parsed.config;
  }

  const sqlHost = process.env['SQL_HOST'];
  const sqlDbName = process.env['SQL_DB_NAME'];
  const user = process.env['SQL_ADMIN_USER'];
  const password = process.env['SQL_ADMIN_PASSWORD'];

  if (!sqlHost || !sqlDbName || !user || !password) {
    throw new Error(
      'Set DATABASE_URL (Supabase PostgreSQL) or SQL_HOST, SQL_DB_NAME, SQL_ADMIN_USER, and SQL_ADMIN_PASSWORD.',
    );
  }

  return {
    host: sqlHost,
    user,
    password,
    database: sqlDbName,
    ssl: false,
  };
};

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  schemaFilter: ['public'],
  dbCredentials: resolveDbCredentials(),
  verbose: true,
});


