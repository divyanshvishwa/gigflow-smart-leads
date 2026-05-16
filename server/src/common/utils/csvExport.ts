type CsvValue = string | number | boolean | Date | null | undefined;
type CsvRow = Record<string, CsvValue>;

function escapeCell(value: CsvValue): string {
  if (value === null || value === undefined) return '';
  let str: string;
  if (value instanceof Date) str = value.toISOString();
  else str = String(value);
  if (/[",\n\r]/.test(str)) {
    str = `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function toCSV<T extends CsvRow>(rows: T[], headers?: (keyof T)[]): string {
  if (rows.length === 0 && !headers) return '';
  const cols = (headers ?? (Object.keys(rows[0]!) as (keyof T)[])) as (keyof T)[];
  const headerLine = cols.map((c) => escapeCell(String(c))).join(',');
  const lines = rows.map((row) => cols.map((c) => escapeCell(row[c])).join(','));
  return [headerLine, ...lines].join('\r\n');
}
