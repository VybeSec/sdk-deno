const SCRUB_PATTERNS: [RegExp, string][] = [
  [/sk-[a-zA-Z0-9]{20,}/g, "[api-key]"],
  [/pk_live_[a-zA-Z0-9]{20,}/g, "[stripe-key]"],
  [/whsec_[a-zA-Z0-9]{20,}/g, "[webhook-secret]"],
  [/Bearer\s+[a-zA-Z0-9\-_.]{20,}/g, "Bearer [token]"],
  [/eyJ[a-zA-Z0-9_-]{10,}\.[a-zA-Z0-9_-]{10,}/g, "[jwt]"],
  [/\b[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}\b/g, "[email]"],
  [/\b\d{4}[\s\-]?\d{4}[\s\-]?\d{4}[\s\-]?\d{4}\b/g, "[card]"],
  [/\b\d{3}-\d{2}-\d{4}\b/g, "[ssn]"],
  [/"password"\s*:\s*"[^"]+"/gi, '"password":"[redacted]"'],
  [/"secret"\s*:\s*"[^"]+"/gi, '"secret":"[redacted]"'],
  [/"token"\s*:\s*"[^"]+"/gi, '"token":"[redacted]"']
];

export function scrubSensitiveData(input: string): string {
  if (!input) return input;
  return SCRUB_PATTERNS.reduce(
    (str, [pattern, replacement]) => str.replace(pattern, replacement),
    input
  );
}
