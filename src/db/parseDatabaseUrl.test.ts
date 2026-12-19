import assert from 'node:assert/strict';
import test from 'node:test';
import { parseDatabaseUrl } from './parseDatabaseUrl.ts';

test('parses standard URL-encoded Supabase session pooler URI with TLS', () => {
  const res = parseDatabaseUrl(
    'postgresql://postgres.vlzygarvcbpnqijohqfz:p%40ss%23word@aws-0-eu-west-2.pooler.supabase.com:5432/postgres?sslmode=require',
  );
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.config.host, 'aws-0-eu-west-2.pooler.supabase.com');
    assert.equal(res.config.port, 5432);
    assert.equal(res.config.user, 'postgres.vlzygarvcbpnqijohqfz');
    assert.equal(res.config.password, 'p@ss#word');
    assert.equal(res.config.database, 'postgres');
    assert.deepEqual(res.config.ssl, { rejectUnauthorized: false });
  }
});

test('parses Supabase URI with unencoded special characters in password', () => {
  const res = parseDatabaseUrl(
    'postgresql://postgres.vlzygarvcbpnqijohqfz:p@ss#w?rd/100%![x]@aws-0-eu-west-2.pooler.supabase.com:6543/postgres',
  );
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.config.host, 'aws-0-eu-west-2.pooler.supabase.com');
    assert.equal(res.config.port, 6543);
    assert.equal(res.config.password, 'p@ss#w?rd/100%![x]');
    assert.equal(res.config.database, 'postgres');
    assert.deepEqual(res.config.ssl, { rejectUnauthorized: false });
  }
});

test('strips accidental DATABASE_URL= prefix and wrapping quotes', () => {
  const res = parseDatabaseUrl(
    'DATABASE_URL="postgresql://postgres.ref:secret@aws-0-eu-west-2.pooler.supabase.com:5432/postgres"',
  );
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.config.user, 'postgres.ref');
    assert.equal(res.config.password, 'secret');
  }
});

test('rejects unreplaced Supabase placeholder password without echoing value', () => {
  const res = parseDatabaseUrl(
    'postgresql://postgres.vlzygarvcbpnqijohqfz:[YOUR-DATABASE-PASSWORD]@aws-0-eu-west-2.pooler.supabase.com:5432/postgres',
  );
  assert.equal(res.ok, false);
  if (!res.ok) {
    assert.match(res.reason, /placeholder password/i);
    assert.equal(res.reason.includes('vlzygarvcbpnqijohqfz'), false);
  }
});

test('rejects non-postgres URLs without leaking raw input', () => {
  const secretLike = 'my-raw-secret-password-only';
  const res = parseDatabaseUrl(secretLike);
  assert.equal(res.ok, false);
  if (!res.ok) {
    assert.equal(res.reason.includes(secretLike), false);
    assert.match(res.reason, /postgresql:\/\//i);
  }
});

test('disables SSL on localhost unless sslmode requires it and honors verify-full', () => {
  const local = parseDatabaseUrl('postgresql://postgres:dev@127.0.0.1:5432/platerank');
  assert.equal(local.ok, true);
  if (local.ok) assert.equal(local.config.ssl, false);

  const strict = parseDatabaseUrl(
    'postgresql://postgres.ref:secret@aws-0-eu-west-2.pooler.supabase.com:5432/postgres?sslmode=verify-full',
  );
  assert.equal(strict.ok, true);
  if (strict.ok) assert.deepEqual(strict.config.ssl, { rejectUnauthorized: true });
});
