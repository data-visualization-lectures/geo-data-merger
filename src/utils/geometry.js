const isPosition = (value) => Array.isArray(value)
  && value.length >= 2
  && Number.isFinite(value[0])
  && Number.isFinite(value[1]);

const isListOf = (isItem) => (value) => Array.isArray(value) && value.every(isItem);

// a line or ring without any position can not be converted to topojson
const isLine = (value) => isListOf(isPosition)(value) && value.length > 0;
const isPolygon = isListOf(isLine);

const COORDINATE_CHECKS = new Map([
  ['Point', isPosition],
  ['MultiPoint', isListOf(isPosition)],
  ['LineString', isLine],
  ['MultiLineString', isListOf(isLine)],
  ['Polygon', isPolygon],
  ['MultiPolygon', isListOf(isPolygon)]
]);

// Features without a geometry are valid, broken geometries are not: they
// would make the conversion to the download formats fail later on.
export function isValidGeometry(geometry) {
  if (geometry === null || geometry === undefined) {
    return true;
  }

  if (geometry.type === 'GeometryCollection') {
    return isListOf(isValidGeometry)(geometry.geometries);
  }

  const hasValidCoordinates = COORDINATE_CHECKS.get(geometry.type);

  return Boolean(hasValidCoordinates && hasValidCoordinates(geometry.coordinates));
}
