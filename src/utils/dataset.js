// A dataset is the common shape every imported file is converted to:
// { rows: [{ column: value }], columns: ['column'], type: 'csv' | 'json' | 'geojson' | 'topojson' | '' }
// Geometry and feature id of geo files travel with each row in internal columns.

export const GEOMETRY_COLUMN = '__geometry';
export const ID_COLUMN = '__id';
export const GEO_FORMATS = ['geojson', 'topojson'];

export const isGeoFormat = (format) => GEO_FORMATS.includes(format);

export const isInternalColumn = (column) => column.startsWith('__');

export function getColumns(rows) {
  const columns = new Set();

  rows.forEach((row) => {
    Object.keys(row).forEach((column) => columns.add(column));
  });

  return [...columns].filter((column) => !isInternalColumn(column));
}

export function createDataset(rows = [], type = '') {
  return { rows, columns: getColumns(rows), type };
}

// Keys are compared as text, so that the number 1 of a json file matches the "1" of a csv file.
// Codes made of digits only are compared without leading zeros: spreadsheets tend to drop
// them, which would keep "01" from matching 1.
export function normalizeKey(value) {
  const text = String(value).trim();

  return /^\d+$/.test(text) ? text.replace(/^0+(?=\d)/, '') : text;
}

export function omit(obj, props = []) {
  return Object.fromEntries(
    Object.entries(obj).filter(([key]) => !props.includes(key))
  );
}
