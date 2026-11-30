import type { QueryResult } from './types';

const DATABASE_QUERY_ID = 'db_name';

/** Normaliza un valor para usarlo como segmento seguro de nombre de archivo. */
export function sanitizeFileSegment(value: string): string {
  return value
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

/** Fecha local en formato YYYYMMDD. */
export function dateStamp(now: Date = new Date()): string {
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = String(now.getFullYear());
  return `${year}${month}${day}`;
}

/** Nombre de la base de datos conectada según la consulta `db_name`. */
export function databaseNameFromResults(results: QueryResult[]): string {
  const result = results.find((item) => (item.sourceId ?? item.id) === DATABASE_QUERY_ID);
  const value = result?.rows[0]?.DATABASE_NAME ?? '';
  return sanitizeFileSegment(String(value));
}

/** Nombre final del reporte: Validacion_Cruzada_{ETIQUETA}[_{BD}]_{YYYYMMDD}.{ext}. */
export function reportFilename(
  label: string,
  databaseName: string,
  stamp: string,
  extension: 'docx' | 'pdf',
): string {
  const parts = ['Validacion_Cruzada', sanitizeFileSegment(label)];
  const database = sanitizeFileSegment(databaseName);
  if (database) parts.push(database);
  parts.push(stamp);
  return `${parts.join('_')}.${extension}`;
}
