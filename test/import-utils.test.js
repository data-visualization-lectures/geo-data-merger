import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { getColumns } from '~/utils/dataset';
import { guessDelimiter, parseCsv, parseFile } from '~/utils/import-utils';

const read = (file) => fs.readFileSync(path.resolve(import.meta.dirname, '..', file), 'utf8');

const geoJSON = JSON.stringify({
  type: 'FeatureCollection',
  features: [
    { type: 'Feature', id: 'a', properties: { code: '01' }, geometry: { type: 'Point', coordinates: [1, 2] } },
    { type: 'Feature', properties: { code: '02', extra: true }, geometry: { type: 'Point', coordinates: [3, 4] } }
  ]
});

const topoJSON = JSON.stringify({
  type: 'Topology',
  objects: {
    places: {
      type: 'GeometryCollection',
      geometries: [{ type: 'Point', id: 'a', properties: { code: '01' }, coordinates: [1, 2] }]
    }
  },
  arcs: []
});

describe('guessDelimiter', () => {
  it.each([
    ['a,b\n1,2', ','],
    ['a;b\n1;2', ';'],
    ['a\tb\n1\t2', '\t'],
    ['single', ',']
  ])('detects the delimiter of %j', (text, expected) => {
    expect(guessDelimiter(text)).toBe(expected);
  });
});

describe('parseCsv', () => {
  it('uses the first row as header by default', () => {
    expect(parseCsv('a;b\n1;2')).toEqual([{ a: '1', b: '2' }]);
  });

  it('generates column names when the first row is data', () => {
    expect(parseCsv('a,b\n1,2', false)).toEqual([
      { column_1: 'a', column_2: 'b' },
      { column_1: '1', column_2: '2' }
    ]);
  });
});

describe('getColumns', () => {
  it('collects the keys of all rows once and hides internal columns', () => {
    const rows = [{ a: 1, __geometry: {} }, { b: 2, a: 3, __id: 'x' }];
    expect(getColumns(rows)).toEqual(['a', 'b']);
  });
});

describe('parseFile', () => {
  it('reads csv', () => {
    const { data, rawData } = parseFile('code,pop\n01,500\n');
    expect(data).toEqual({
      type: 'csv',
      columns: ['code', 'pop'],
      rows: [{ code: '01', pop: '500' }]
    });
    expect(rawData).toBe('code,pop\n01,500\n');
  });

  it('reads a json array of objects', () => {
    const { data } = parseFile(read('public/data/sample.json'));
    expect(data.type).toBe('json');
    expect(data.columns).toEqual(['color', 'value']);
    expect(data.rows).toHaveLength(7);
  });

  it('reads geojson and keeps geometry and id in internal columns', () => {
    const { data } = parseFile(geoJSON);
    expect(data.type).toBe('geojson');
    expect(data.columns).toEqual(['code', 'extra']);
    expect(data.rows[0]).toEqual({ code: '01', __id: 'a', __geometry: { type: 'Point', coordinates: [1, 2] } });
  });

  it('reads the first object of a topojson file', () => {
    const { data } = parseFile(topoJSON);
    expect(data.type).toBe('topojson');
    expect(data.columns).toEqual(['code']);
    expect(data.rows[0].__id).toBe('a');
    expect(data.rows[0].__geometry).toEqual({ type: 'Point', coordinates: [1, 2] });
  });

  it.each([
    ['an empty json array', read('testdata/empty-array.json')],
    ['an empty json object', read('testdata/empty-object.json')],
    ['an empty csv', read('testdata/empty.csv')],
    ['a csv header without rows', 'a,b\n'],
    ['a json string', '"abc"'],
    ['a json number', '5'],
    ['a json array of values', '[1, null]']
  ])('reports %s as data without a type', (name, text) => {
    expect(parseFile(text).data).toEqual({ type: '', columns: [], rows: [] });
  });

  it('returns false for geo files it can not read', () => {
    expect(parseFile('{"type":"FeatureCollection"}')).toBe(false);
    expect(parseFile('{"type":"Topology"}')).toBe(false);
  });
});
