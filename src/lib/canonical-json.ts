export function canonicalJson(value: unknown): string {
  const seen = new WeakSet<object>();

  function stringify(val: unknown): string {
    if (val === null) return 'null';
    if (val === undefined) return 'undefined';
    if (typeof val === 'string') return JSON.stringify(val);
    if (typeof val === 'number' || typeof val === 'boolean') return String(val);
    if (Array.isArray(val)) {
      return `[${val.map(stringify).join(',')}]`;
    }
    if (typeof val === 'object') {
      if (seen.has(val)) return '"[Circular]"';
      seen.add(val);
      const keys = Object.keys(val as Record<string, unknown>).sort();
      const pairs = keys.map(k => `${JSON.stringify(k)}:${stringify((val as Record<string, unknown>)[k])}`);
      return `{${pairs.join(',')}}`;
    }
    return '""';
  }

  return stringify(value);
}

export function stableStringify(value: unknown): string {
  return canonicalJson(value);
}