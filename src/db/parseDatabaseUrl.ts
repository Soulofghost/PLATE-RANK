export interface ParsedDatabaseConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  ssl: false | { rejectUnauthorized: boolean };
}

export type ParseDatabaseUrlResult =
  | { ok: true; config: ParsedDatabaseConfig }
  | { ok: false; reason: string };

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

const safeDecode = (value: string): string => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

const stripWrappingQuotes = (value: string): string => {
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1).trim();
  }
  return value;
};

const resolveSsl = (
  rawHostname: string,
  sslMode: string | null,
  explicitRejectUnauthorized: boolean,
): false | { rejectUnauthorized: boolean } => {
  const mode = sslMode?.toLowerCase();
  const isLocal = LOCAL_HOSTS.has(rawHostname);
  const requireVerified =
    explicitRejectUnauthorized || mode === 'verify-ca' || mode === 'verify-full';

  if (isLocal && mode !== 'require' && mode !== 'verify-ca' && mode !== 'verify-full') {
    return false;
  }

  return { rejectUnauthorized: requireVerified };
};

const looksLikePlaceholder = (value: string): boolean =>
  /YOUR[-_ ]?(DATABASE[-_ ]?)?PASSWORD/i.test(value) ||
  /<PASSWORD>/i.test(value) ||
  /^\[.*\]$/.test(value);

/**
 * Parses a PostgreSQL connection string safely without ever including the raw
 * secret in error messages. Handles accidental quotes, a pasted `DATABASE_URL=`
 * prefix, and unencoded special characters inside Supabase passwords.
 */
export const parseDatabaseUrl = (
  rawInput: string,
  explicitRejectUnauthorized = false,
): ParseDatabaseUrlResult => {
  let cleaned = stripWrappingQuotes(rawInput.trim());
  if (/^DATABASE_URL\s*=/i.test(cleaned)) {
    cleaned = stripWrappingQuotes(cleaned.replace(/^DATABASE_URL\s*=/i, '').trim());
  }

  if (!cleaned) {
    return { ok: false, reason: 'DATABASE_URL is empty.' };
  }

  const schemeMatch = cleaned.match(/^(postgres(?:ql)?):\/\//i);
  if (!schemeMatch) {
    return {
      ok: false,
      reason: 'DATABASE_URL must start with postgresql:// or postgres://.',
    };
  }

  const rest = cleaned.slice(schemeMatch[0].length);
  const lastAtIndex = rest.lastIndexOf('@');
  const userInfoBeforeLastAt = lastAtIndex === -1 ? '' : rest.slice(0, lastAtIndex);
  const hasAmbiguousPasswordChars =
    lastAtIndex !== -1 &&
    (userInfoBeforeLastAt.includes('@') || /[#?/\[\]]/.test(userInfoBeforeLastAt));

  // First try strict URL parsing only when credentials have no ambiguous unencoded delimiters.
  if (!hasAmbiguousPasswordChars) {
    try {
      const parsed = new URL(cleaned);
      const hostname = parsed.hostname.replace(/^\[|\]$/g, '');
      if (!hostname) {
        return { ok: false, reason: 'DATABASE_URL is missing a database host.' };
      }
      const password = safeDecode(parsed.password);
      if (looksLikePlaceholder(password)) {
        return {
          ok: false,
          reason: 'DATABASE_URL still contains a placeholder password instead of your real database password.',
        };
      }

      return {
        ok: true,
        config: {
          host: hostname,
          port: parsed.port ? Number(parsed.port) : 5432,
          user: safeDecode(parsed.username),
          password,
          database: safeDecode(parsed.pathname.replace(/^\//, '')) || 'postgres',
          ssl: resolveSsl(
            parsed.hostname,
            parsed.searchParams.get('sslmode'),
            explicitRejectUnauthorized,
          ),
        },
      };
    } catch {
      // Fall through to lenient parsing for malformed percent-escapes or unusual characters.
    }
  }
  if (lastAtIndex === -1) {
    return {
      ok: false,
      reason: 'DATABASE_URL is missing the "@" separator between credentials and host.',
    };
  }

  const userInfo = rest.slice(0, lastAtIndex);
  const hostPart = rest.slice(lastAtIndex + 1);
  if (!hostPart) {
    return { ok: false, reason: 'DATABASE_URL is missing a database host.' };
  }

  const firstColonIndex = userInfo.indexOf(':');
  const rawUser = firstColonIndex === -1 ? userInfo : userInfo.slice(0, firstColonIndex);
  const rawPassword = firstColonIndex === -1 ? '' : userInfo.slice(firstColonIndex + 1);
  const password = safeDecode(rawPassword);

  if (looksLikePlaceholder(password)) {
    return {
      ok: false,
      reason: 'DATABASE_URL still contains a placeholder password instead of your real database password.',
    };
  }

  let parsedHost: URL;
  try {
    parsedHost = new URL(`postgresql://${hostPart}`);
  } catch {
    return {
      ok: false,
      reason: 'DATABASE_URL host, port, or database path is malformed.',
    };
  }

  const hostname = parsedHost.hostname.replace(/^\[|\]$/g, '');
  if (!hostname) {
    return { ok: false, reason: 'DATABASE_URL is missing a database host.' };
  }

  return {
    ok: true,
    config: {
      host: hostname,
      port: parsedHost.port ? Number(parsedHost.port) : 5432,
      user: safeDecode(rawUser),
      password,
      database: safeDecode(parsedHost.pathname.replace(/^\//, '')) || 'postgres',
      ssl: resolveSsl(
        parsedHost.hostname,
        parsedHost.searchParams.get('sslmode'),
        explicitRejectUnauthorized,
      ),
    },
  };
};
