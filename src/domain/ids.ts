export function slugifyId(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/--+/g, "-");
}

export function uniqueId(seed: string, existing: Iterable<string>): string {
  const base = slugifyId(seed) || "item";
  const taken = new Set(existing);

  if (!taken.has(base)) {
    return base;
  }

  let suffix = 2;
  while (taken.has(`${base}-${suffix}`)) {
    suffix += 1;
  }

  return `${base}-${suffix}`;
}

export function isoDate(value: Date): string {
  return value.toISOString().slice(0, 10);
}
