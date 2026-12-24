import { dsvFormat } from 'd3-dsv';
import { feature } from 'topojson-client';

import config from '~/config';
import { createDataset, GEOMETRY_COLUMN, ID_COLUMN } from './dataset';
import { isValidGeometry } from './geometry';

function regexEscape(str) {
  return str.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
}

export function guessDelimiter(text) {
  return config.defaultDelimiters.find((delimiter) => {
    const firstLineContainsDelimiter = new RegExp(`^[^\\n\\r]+${regexEscape(delimiter)}`);
    return firstLineContainsDelimiter.test(text);
  }) || ',';
}

export function parseCsv(text, isFirstRowHeader = true) {
  const dsv = dsvFormat(guessDelimiter(text));

  if (isFirstRowHeader) {
    return Array.from(dsv.parse(text));
  }

  return dsv.parseRows(text, (values) => Object.fromEntries(
    values.map((value, i) => [`column_${i + 1}`, value])
  ));
}

export function parseJSON(text) {
  try {
    return JSON.parse(text);
  } catch (e) {
    return undefined;
  }
}

export function geoJSON2Rows(geoJSON) {
  return geoJSON.features.map((feat) => ({
    ...feat.properties,
    [GEOMETRY_COLUMN]: feat.geometry,
    [ID_COLUMN]: feat.id
  }));
}

export function topoJSON2Rows(topoJSON) {
  const objectName = Object.keys(topoJSON.objects)[0];
  return geoJSON2Rows(feature(topoJSON, topoJSON.objects[objectName]));
}

const isRow = (value) => value !== null && typeof value === 'object';

export function datasetFromJSON(json) {
  if (json.type === 'FeatureCollection') {
    return createDataset(geoJSON2Rows(json), 'geojson');
  }

  if (json.type === 'Topology') {
    return createDataset(topoJSON2Rows(json), 'topojson');
  }

  if (Array.isArray(json) && json.length && json.every(isRow)) {
    return createDataset(json, 'json');
  }

  return createDataset();
}

export function datasetFromCsv(text, isFirstRowHeader = true) {
  const rows = parseCsv(text, isFirstRowHeader);
  return rows.length ? createDataset(rows, 'csv') : createDataset();
}

// Every column can become the key, and keys are compared as text. This throws for the rare
// objects without a text representation, e.g. { "toString": 1 }.
function assertTextValues({ rows, columns }) {
  rows.forEach((row) => columns.forEach((column) => String(row[column])));
}

// Returns { data, rawData } or false if the text can not be read at all
// or holds broken geometries.
// Text that can be read but holds no tabular data results in a dataset without a type.
export function parseFile(text) {
  try {
    const json = parseJSON(text);

    const data = json ? datasetFromJSON(json) : datasetFromCsv(text);

    if (!data.rows.every((row) => isValidGeometry(row[GEOMETRY_COLUMN]))) {
      return false;
    }

    assertTextValues(data);

    return { data, rawData: text };
  } catch (e) {
    return false;
  }
}
