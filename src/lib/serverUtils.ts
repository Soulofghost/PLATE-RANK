import { eq } from 'drizzle-orm';
import type { Request } from 'express';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';
import { localIsoDateForTz } from './intelligence.ts';

export const GEMINI_MODEL = process.env['GEMINI_MODEL'] || 'gemini-helium';

export async function getOrCreateUser(uid: string, email: string, displayName?: string) {
  const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
  if (existing[0]) {
    return existing[0];
  }
  const [inserted] = await db
    .insert(users)
    .values({
      uid,
      email,
      displayName: displayName || email.split('@')[0] || 'Athlete',
    })
    .onConflictDoUpdate({
      target: users.uid,
      set: { email },
    })
    .returning();
  return inserted;
}

/**
 * Resolves the caller's local YYYY-MM-DD date from ?today=, body.today,
 * or x-user-timezone header so IST/global users aren't bucketed into UTC days.
 */
export function resolveRequestToday(req: Request, explicit?: string | null): string {
  if (explicit && /^\d{4}-\d{2}-\d{2}$/.test(explicit)) return explicit;
  const qToday = typeof req.query['today'] === 'string' ? req.query['today'] : '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(qToday)) return qToday;
  const tzHeader = req.headers['x-user-timezone'];
  const tz = typeof tzHeader === 'string' ? tzHeader.trim() : undefined;
  return localIsoDateForTz(tz);
}
