import { beforeEach, describe, expect, it } from 'vitest';

import { parseFile } from '~/utils/import-utils';
import { getDownloadFileData } from '~/utils/export-utils';
import installFileDropGuard from '~/utils/prevent-file-drop';

const geoJSON = (geometry) => JSON.stringify({
  type: 'FeatureCollection',
  features: [{ type: 'Feature', properties: { a: 1 }, geometry }]
});

const topoJSON = (geometry) => JSON.stringify({
  type: 'Topology',
  arcs: [],
  objects: { d: { type: 'GeometryCollection', geometries: [{ properties: { a: 1 }, ...geometry }] } }
});

const ring = [[0, 0], [1, 0], [1, 1], [0, 0]];

describe('files with broken geometries', () => {
  it.each([
    ['a point without coordinates', topoJSON({ type: 'Point' })],
    ['an empty ring', topoJSON({ type: 'Polygon', arcs: [[]] })],
    ['a missing arc', topoJSON({ type: 'Polygon', arcs: [[5]] })],
    ['a polygon without coordinates', geoJSON({ type: 'Polygon' })],
    ['coordinates of the wrong depth', geoJSON({ type: 'Polygon', coordinates: [1, 2] })],
    ['null coordinates', geoJSON({ type: 'Point', coordinates: null })],
    ['an empty line', geoJSON({ type: 'LineString', coordinates: [] })],
    ['a collection without geometries', geoJSON({ type: 'GeometryCollection' })],
    ['a text geometry', geoJSON('POINT(1 2)')],
    ['an unknown type', geoJSON({ type: 'constructor', coordinates: [1, 2] })]
  ])('rejects %s', (_, text) => {
    expect(parseFile(text)).toBe(false);
  });

  it.each([
    ['null', null],
    ['undefined', undefined],
    ['Point', { type: 'Point', coordinates: [1, 2, 3] }],
    ['MultiPoint', { type: 'MultiPoint', coordinates: [[1, 2]] }],
    ['LineString', { type: 'LineString', coordinates: [[1, 2], [3, 4]] }],
    ['MultiLineString', { type: 'MultiLineString', coordinates: [[[1, 2], [3, 4]]] }],
    ['Polygon', { type: 'Polygon', coordinates: [ring] }],
    ['empty Polygon', { type: 'Polygon', coordinates: [] }],
    ['MultiPolygon', { type: 'MultiPolygon', coordinates: [[ring]] }],
    ['GeometryCollection', { type: 'GeometryCollection', geometries: [{ type: 'Point', coordinates: [1, 2] }] }]
  ])('accepts and exports %s', (_, geometry) => {
    const { data } = parseFile(geoJSON(geometry));

    expect(data.type).toBe('geojson');
    expect(getDownloadFileData(data.rows, 'topojson').data).toContain('Topology');
  });
});

describe('values without a text representation', () => {
  it('rejects the file', () => {
    expect(parseFile('[{"a":{"toString":1}}]')).toBe(false);
  });

  it('still accepts nested values', () => {
    expect(parseFile('[{"a":{"b":1},"c":null,"d":[1]}]').data.type).toBe('json');
  });
});

describe('installFileDropGuard', () => {
  let target;

  beforeEach(() => {
    target = new EventTarget();
    installFileDropGuard(target);
  });

  const dispatch = (name, types) => {
    const evt = new Event(name, { cancelable: true });
    evt.dataTransfer = { types };
    target.dispatchEvent(evt);
    return evt.defaultPrevented;
  };

  it.each(['dragover', 'drop'])('keeps the browser from opening a file on %s', (name) => {
    expect(dispatch(name, ['Files'])).toBe(true);
    expect(dispatch(name, ['text/plain'])).toBe(false);
  });
});
