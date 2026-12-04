import { describe, expect, it } from 'vitest';

import { getDownloadFileData } from '~/utils/export-utils';

const point = (x) => ({ type: 'Point', coordinates: [x, 0] });
const rows = [
  { code: '01', name: 'A', __id: 'a', __geometry: point(1) },
  { code: '02', name: 'B, C', __id: 'b', __geometry: point(2) }
];

describe('getDownloadFileData', () => {
  it('exports csv without internal columns', () => {
    expect(getDownloadFileData(rows, 'csv', [], 'out')).toEqual({
      data: 'code,name\n01,A\n02,"B, C"',
      type: 'text/csv;charset=utf-8',
      name: 'out.csv'
    });
  });

  it('exports json without internal columns', () => {
    const res = getDownloadFileData(rows, 'json', [], 'out');
    expect(res.name).toBe('out.json');
    expect(res.type).toBe('text/json;charset=utf-8');
    expect(JSON.parse(res.data)).toEqual([{ code: '01', name: 'A' }, { code: '02', name: 'B, C' }]);
  });

  it('exports geojson with geometry and id restored', () => {
    const res = getDownloadFileData(rows, 'geojson', [], 'out');
    expect(res.name).toBe('out.geojson');
    expect(JSON.parse(res.data)).toEqual({
      type: 'FeatureCollection',
      features: [
        { type: 'Feature', id: 'a', properties: { code: '01', name: 'A' }, geometry: point(1) },
        { type: 'Feature', id: 'b', properties: { code: '02', name: 'B, C' }, geometry: point(2) }
      ]
    });
  });

  it('exports topojson', () => {
    const res = getDownloadFileData(rows, 'topojson', [], 'out');
    const topo = JSON.parse(res.data);
    expect(res.name).toBe('out.topo.json');
    expect(topo.type).toBe('Topology');
    expect(topo.objects.data.geometries.map((g) => g.properties)).toEqual([
      { code: '01', name: 'A' }, { code: '02', name: 'B, C' }
    ]);
    // quantized, so that the file does not grow with every decimal of the coordinates
    expect(topo.transform).toBeDefined();
  });

  it('leaves out excluded fields', () => {
    expect(getDownloadFileData(rows, 'csv', ['name']).data).toBe('code\n01\n02');
    expect(getDownloadFileData(rows, 'csv', ['name']).name).toBe('output.csv');
  });

  it('returns null for an unknown format', () => {
    expect(getDownloadFileData(rows, null)).toBeNull();
  });
});
