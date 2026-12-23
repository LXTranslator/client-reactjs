/**
 * Reads a value from session storage, tolerating storage being unavailable.
 *
 * @param key Storage key.
 * @returns Stored value, or null.
 */
export function readStored(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * Writes a value to session storage, tolerating storage being unavailable.
 *
 * @param key Storage key.
 * @param value Value, or null to remove it.
 */
export function writeStored(key: string, value: string | null): void {
  try {
    if (value === null) window.sessionStorage.removeItem(key);
    else window.sessionStorage.setItem(key, value);
  } catch {
    // Storage is a convenience here; callers also hold the value in memory.
  }
}
