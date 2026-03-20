/**
 * Adds two numbers together.
 */
export function add(a: number, b: number): number {
  return a + b;
}

/**
 * Capitalizes the first letter of a string.
 */
export function capitalize(s: string): string {
  if (s.length === 0) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}
