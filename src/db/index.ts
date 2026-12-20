import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool, type PoolConfig } from 'pg';
import * as schema from './schema.ts';
import { parseDatabaseUrl } from './parseDatabaseUrl.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

const rawPoolMax = Number.parseInt(process.env['DB_POOL_MAX'] ?? '20', 10);
const POOL_MAX = Number.isFinite(rawPoolMax) ? Math.min(40, Math.max(5, rawPoolMax)) : 20;

const POOL_RESILIENCE = {
  max: POOL_MAX,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 15_000,
  query_timeout: 20_000,
  keepAlive: true,
  keepAliveInitialDelayMillis: 10_000,
} as const;

const buildFallbackPoolConfig = (): PoolConfig => ({
  host: process.env['SQL_HOST'],
  user: process.env['SQL_USER'],
  password: process.env['SQL_PASSWORD'],
  database: process.env['SQL_DB_NAME'],
  ...POOL_RESILIENCE,
});

const hasCloudSqlFallback = (): boolean =>
  Boolean(
    process.env['SQL_HOST']?.trim() &&
      process.env['SQL_USER']?.trim() &&
      process.env['SQL_DB_NAME']?.trim(),
  );

export type ActiveDbMode = 'database-url' | 'cloudsql-fallback';

let activeDbMode: ActiveDbMode = 'cloudsql-fallback';

export const createPool = () => {
  if (!global._postgresPool) {
    const databaseUrl = process.env['DATABASE_URL']?.trim();
    const explicitRejectUnauthorized = process.env['DATABASE_SSL_REJECT_UNAUTHORIZED'] === 'true';

    let config: PoolConfig;
    if (databaseUrl) {
      const parsed = parseDatabaseUrl(databaseUrl, explicitRejectUnauthorized);
      if (parsed.ok) {
        activeDbMode = 'database-url';
        const resolved = { ...parsed.config };
        // Direct Supabase host db.<ref>.supabase.co is IPv6-only and fails with ECONNREFUSED in IPv4 containers.
        const poolerHost = process.env['SUPABASE_POOLER_HOST']?.trim();
        const projectRef = process.env['SUPABASE_PROJECT_REF']?.trim();
        const directMatch = resolved.host.match(/^db\.([a-z0-9]+)\.supabase\.co$/i);
        const matchedRef = directMatch?.[1];
        if (matchedRef && (poolerHost || (projectRef && matchedRef === projectRef))) {
          resolved.host = poolerHost || 'aws-0-eu-west-2.pooler.supabase.com';
          resolved.port = 5432;
          if (resolved.user === 'postgres') {
            resolved.user = `postgres.${matchedRef}`;
          }
          console.log(
            `[db] Routed IPv6 direct host through IPv4 Supabase Session pooler (${resolved.host}:${resolved.port}).`,
          );
        }
        config = {
          ...resolved,
          ...POOL_RESILIENCE,
        };
      } else if (hasCloudSqlFallback()) {
        activeDbMode = 'cloudsql-fallback';
        console.warn(
          `[db] Ignoring invalid DATABASE_URL (${parsed.reason}) Falling back to Cloud SQL until DATABASE_URL is fixed.`,
        );
        config = buildFallbackPoolConfig();
      } else {
        throw new Error(parsed.reason);
      }
    } else {
      activeDbMode = 'cloudsql-fallback';
      config = buildFallbackPoolConfig();
    }

    global._postgresPool = new Pool(config);

    global._postgresPool.on('error', (err) => {
      const code = (err as { code?: string })?.code ?? '';
      console.warn('[db] Idle pool client reset:', code || err.message);
    });
  }
  return global._postgresPool;
};

const pool = createPool();
export const db = drizzle(pool, { schema });
export const getActiveDbMode = (): ActiveDbMode => activeDbMode;

export async function closePool(): Promise<void> {
  if (global._postgresPool) {
    const p = global._postgresPool;
    global._postgresPool = undefined;
    await p.end();
  }
}



