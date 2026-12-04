import { saveAs } from 'file-saver';
import { topology } from 'topojson-server';
import { csvFormat } from 'd3-dsv';

import { omit, GEOMETRY_COLUMN, ID_COLUMN } from './dataset';

const JSON_MIME_TYPE = 'text/json;charset=utf-8';

// Coordinates of a topojson file are rounded to a grid of this many steps per axis.
// It keeps the file about as small as a geojson file is large, at a precision of
// a millionth of the extent of the data.
const TOPOJSON_QUANTIZATION = 1e6;

const toPlainRow = (row) => omit(row, [GEOMETRY_COLUMN, ID_COLUMN]);

export function rows2GeoJSON(rows) {
  return {
    type: 'FeatureCollection',
    features: rows.map((row) => {
      const id = row[ID_COLUMN];

      return {
        type: 'Feature',
        ...(id || id === 0 ? { id } : {}),
        properties: toPlainRow(row),
        geometry: row[GEOMETRY_COLUMN]
      };
    })
  };
}

const FORMATS = {
  csv: {
    extension: 'csv',
    mimeType: 'text/csv;charset=utf-8',
    serialize: (rows) => csvFormat(rows.map(toPlainRow))
  },
  json: {
    extension: 'json',
    mimeType: JSON_MIME_TYPE,
    serialize: (rows) => JSON.stringify(rows.map(toPlainRow))
  },
  geojson: {
    extension: 'geojson',
    mimeType: JSON_MIME_TYPE,
    serialize: (rows) => JSON.stringify(rows2GeoJSON(rows))
  },
  topojson: {
    extension: 'topo.json',
    mimeType: JSON_MIME_TYPE,
    serialize: (rows) => JSON.stringify(topology({ data: rows2GeoJSON(rows) }, TOPOJSON_QUANTIZATION))
  }
};

// Returns { data, type, name } for a download, or null if the format is unknown.
export function getDownloadFileData(rows, format, excludeFields = [], fileName = 'output') {
  if (!Object.prototype.hasOwnProperty.call(FORMATS, format)) {
    return null;
  }

  const { extension, mimeType, serialize } = FORMATS[format];

  return {
    data: serialize(rows.map((row) => omit(row, excludeFields))),
    type: mimeType,
    name: `${fileName}.${extension}`
  };
}

export function downloadFile(rows, format, excludeFields, fileName) {
  const downloadData = getDownloadFileData(rows, format, excludeFields, fileName);

  if (downloadData) {
    saveAs(new Blob([downloadData.data], { type: downloadData.type }), downloadData.name);
  }
}
