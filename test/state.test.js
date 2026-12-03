import { describe, expect, it } from 'vitest';

import { parseFile } from '~/utils/import-utils';
import {
  mergedDataSelector, isBaseDataGeo, outputFileNameSelector
} from '~/state/Selectors';

const load = (text) => parseFile(text).data;

const state = (overrides) => ({
  baseData: [],
  mergeData: [],
  baseKey: null,
  mergeKey: null,
  baseFileName: '',
  mergeFileName: '',
  ...overrides
});

describe('mergedDataSelector', () => {
  it('adds the columns of the matching merge row to each base row', () => {
    const merged = mergedDataSelector(state({
      baseData: load('code,name\n01,A\n02,B\n03,C'),
      mergeData: load('id;pop\n02;120\n01;500'),
      baseKey: 'code',
      mergeKey: 'id'
    }));

    expect([...merged]).toEqual([
      { code: '01', name: 'A', id: '01', pop: '500' },
      { code: '02', name: 'B', id: '02', pop: '120' },
      { code: '03', name: 'C' }
    ]);
    expect(merged.columns).toEqual(['code', 'name', 'id', 'pop']);
  });

  it('returns the base rows while there is nothing to merge', () => {
    const merged = mergedDataSelector(state({ baseData: load('code\n01'), baseKey: 'code' }));
    expect([...merged]).toEqual([{ code: '01' }]);
  });

  it('is empty without base data', () => {
    const merged = mergedDataSelector(state());
    expect(merged).toHaveLength(0);
    expect(merged.columns).toEqual([]);
  });
});

describe('isBaseDataGeo', () => {
  it('is true only for geojson and topojson', () => {
    const geo = load('{"type":"FeatureCollection","features":[{"type":"Feature","properties":{"a":1},"geometry":null}]}');
    expect(isBaseDataGeo(state({ baseData: geo }))).toBe(true);
    expect(isBaseDataGeo(state({ baseData: load('a\n1') }))).toBe(false);
    expect(isBaseDataGeo(state())).toBe(false);
  });
});

describe('outputFileNameSelector', () => {
  it.each([
    ['', '', 'output'],
    ['prefectures.geojson', 'population.csv', 'merge__prefecture__population'],
    ['base.csv', '', 'merge__base.csv'],
    ['', 'merge.csv', 'merge__merge.csv']
  ])('names the output of %j and %j %j', (baseFileName, mergeFileName, expected) => {
    expect(outputFileNameSelector(state({ baseFileName, mergeFileName }))).toBe(expected);
  });
});
