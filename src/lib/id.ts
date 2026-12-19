/**
 * Generate a collision-resistant identifier without crashing in environments
 * where global `crypto` or `crypto.randomUUID` is unavailable.
 */
export function safeRandomId(prefix = 'id'): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
  } catch {
    // Fall back to timestamp + random suffix below
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
