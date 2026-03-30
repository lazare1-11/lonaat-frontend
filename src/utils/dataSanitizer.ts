/**
 * DATA SANITIZER - ENTERPRISE LEVEL DEFENSIVE PROGRAMMING
 * Ensures arrays and objects are never undefined/null
 */

/**
 * Ensure array is always a valid array, never undefined/null
 */
export function ensureArray<T>(data: T[] | undefined | null): T[] {
  return Array.isArray(data) ? data : [];
}

/**
 * Ensure object is always a valid object, never undefined/null
 */
export function ensureObject<T>(data: T | undefined | null, fallback: T): T {
  return data !== null && data !== undefined ? data : fallback;
}

/**
 * Ensure string is always a valid string, never undefined/null
 */
export function ensureString(data: string | undefined | null, fallback: string = ''): string {
  return data !== null && data !== undefined ? data : fallback;
}

/**
 * Ensure number is always a valid number, never undefined/null
 */
export function ensureNumber(data: number | undefined | null, fallback: number = 0): number {
  return data !== null && data !== undefined ? data : fallback;
}

/**
 * Defensive length check - always returns number, never undefined
 */
export function safeLength<T>(data: T[] | undefined | null): number {
  return Array.isArray(data) ? data.length : 0;
}

/**
 * Defensive array access with bounds checking
 */
export function safeArrayAccess<T>(data: T[] | undefined | null, index: number): T | null {
  if (!Array.isArray(data) || index < 0 || index >= data.length) {
    return null;
  }
  return data[index];
}

/**
 * Defensive object property access
 */
export function safeProperty<T, K extends keyof T>(
  obj: T | undefined | null, 
  property: K, 
  fallback: T[K]
): T[K] {
  return (obj && obj[property] !== undefined) ? obj[property] : fallback;
}

/**
 * Debug helper to identify undefined variables
 */
export function debugVariable(name: string, value: any): void {
  console.log(`DEBUG: ${name}:`, {
    value,
    type: typeof value,
    isArray: Array.isArray(value),
    isNull: value === null,
    isUndefined: value === undefined,
    length: Array.isArray(value) ? value.length : 'N/A'
  });
}
