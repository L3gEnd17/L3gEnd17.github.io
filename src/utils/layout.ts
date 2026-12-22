export function computeBalancedRowSizes(count: number, maxCols: number): number[] {
  if (count <= 0) return [];
  const safeMaxCols = Math.max(1, Math.min(Math.floor(maxCols), count));
  const rowCount = Math.ceil(count / safeMaxCols);
  const baseSize = Math.floor(count / rowCount);
  const remainder = count % rowCount;

  return Array.from({ length: rowCount }, (_, idx) => (idx < remainder ? baseSize + 1 : baseSize));
}

export function splitBalancedRows<T>(items: readonly T[], maxCols: number): T[][] {
  const sizes = computeBalancedRowSizes(items.length, maxCols);
  const rows: T[][] = [];
  let cursor = 0;

  for (const size of sizes) {
    rows.push(items.slice(cursor, cursor + size));
    cursor += size;
  }

  return rows;
}

export function computeMaxColumns(containerWidth: number, minCardWidth = 270, gap = 20, hardCap = 6): number {
  if (containerWidth <= 0) return 1;
  const fitting = Math.floor((containerWidth + gap) / (minCardWidth + gap));
  return Math.max(1, Math.min(hardCap, fitting));
}

export function formatNameList(names: readonly string[]): string {
  if (names.length === 0) return '';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} & ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

export function formatProseNameList(names: readonly string[]): string {
  if (names.length === 0) return '';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `both ${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

export function formatPrefixBadge(prefix: string): string {
  const clean = prefix.trim();
  return clean ? `${clean} · /` : '/';
}
