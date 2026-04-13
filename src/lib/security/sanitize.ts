// CHG-0061: Traceability header added during drift remediation
export function sanitizeText(value: string) {
  return value.replace(/[<>]/g, '').trim();
}

export function sanitizeRecord(record: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(record).map(([key, value]) => {
      if (typeof value === 'string') {
        return [key, sanitizeText(value)];
      }

      return [key, value];
    }),
  );
}

export function assertHttpsUrl(url: string) {
  const parsed = new URL(url);
  if (parsed.protocol !== 'https:') {
    throw new Error('HTTPS_ONLY');
  }

  return parsed.toString();
}
