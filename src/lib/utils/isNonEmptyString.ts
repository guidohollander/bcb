// CHG-0001: Utility to enforce non-empty string inputs across forms
/**
 * Validate that a value is a non-empty string once trimmed.
 * Used for quickly asserting that required textual fields were captured.
 */
export function isNonEmptyString(value: unknown): value is string {
  if (typeof value !== 'string') {
    return false;
  }

  return value.trim().length > 0;
}
