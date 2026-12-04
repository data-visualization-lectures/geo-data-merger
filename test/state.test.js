import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { parseFile } from '~/utils/import-utils';
import createActions from '~/state/Actions';
import { createAppStore } from '~/state/Store';
import {
  mergedDataSelector, isBaseDataGeo, outputFileNameSelector
} from '~/state/Selectors';

const geoJSON = '{"type":"FeatureCollection","features":[{"type":"Feature","id":"a","properties":{"code":"01"},"geometry":null}]}';

const file = (text, fileName = '') => ({ ...parseFile(text), fileName });

// a store whose actions can be called like the props of a connected component
function setup() {
  const store = createAppStore();
  const actions = Object.fromEntries(
    Object.entries(createActions(store)).map(([name, action]) => [name, store.action(action)])
  );

  return { store, ...actions };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('window', globalThis);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('setData', () => {
  it('preselects the key that comes with a file, if the file has that column', () => {
    const { store, setData } = setup();

    setData('base', { ...file('a,b\n1,2', 'base.csv'), key: 'b' });
    expect(store.getState().base.key).toBe('b');

    setData('base', { ...file('a,b\n1,2', 'base.csv'), key: 'missing' });
    expect(store.getState().base.key).toBe('a');
  });

  it('stores a file, selects its first column as key and the base type as download format', () => {
    const { store, setData } = setup();

    setData('base', file(geoJSON, 'base.geojson'));
    setData('merge', file('id,pop\n01,500', 'merge.csv'));

    const { base, merge, downloadFormat } = store.getState();
    expect(base.fileName).toBe('base.geojson');
    expect(base.key).toBe('code');
    expect(base.rawData).toBe(geoJSON);
    expect(merge.key).toBe('id');
    expect(merge.data.rows).toEqual([{ id: '01', pop: '500' }]);
    expect(downloadFormat).toBe('geojson');
  });

  it('removes a file', () => {
    const { store, setData } = setup();
    const initialState = store.getState();

    setData('base', file('a\n1', 'base.csv'));
    setData('base', null);

    expect(store.getState()).toEqual(initialState);
  });

  it('keeps the current file and shows an error for data without a type', () => {
    const { store, setData } = setup();

    setData('base', file('a\n1', 'base.csv'));
    setData('base', file('[]', 'empty.json'));

    expect(store.getState().base.fileName).toBe('base.csv');
    expect(store.getState().downloadFormat).toBe('csv');
    expect(store.getState().errors).toEqual({ base: true, merge: false });
  });
});

describe('setError', () => {
  it('hides the error after a while, counted from the last error', () => {
    const { store, setError } = setup();

    setError('merge');
    vi.advanceTimersByTime(4000);
    setError('merge');
    vi.advanceTimersByTime(4000);
    expect(store.getState().errors.merge).toBe(true);

    vi.advanceTimersByTime(500);
    expect(store.getState().errors.merge).toBe(false);
  });
});

describe('swapData', () => {
  it('swaps the files with their keys and options', () => {
    const { store, setData, setKey, toggleFirstRowHeader, swapData } = setup();

    setData('base', file('a,b\n1,2', 'base.csv'));
    setData('merge', file('c,d\n1,3', 'merge.csv'));
    setKey('merge', 'd');
    toggleFirstRowHeader('merge');
    const before = store.getState();

    swapData();

    expect(store.getState().base).toBe(before.merge);
    expect(store.getState().merge).toBe(before.base);
    expect(store.getState().downloadFormat).toBe('csv');
  });

  it('replaces a geo download format when the new base file has no geometries', () => {
    const { store, setData, setDownloadFormat, swapData } = setup();

    setData('base', file(geoJSON));
    setData('merge', file('code,pop\n01,500'));
    setDownloadFormat('topojson');

    swapData();
    expect(store.getState().downloadFormat).toBe('csv');

    setDownloadFormat('json');
    swapData();
    expect(store.getState().downloadFormat).toBe('json');
  });
});

describe('toggleFirstRowHeader', () => {
  it('parses the csv again with generated column names and back', () => {
    const { store, setData, toggleFirstRowHeader } = setup();

    setData('base', file('a;b\n1;2'));
    toggleFirstRowHeader('base');

    expect(store.getState().base.firstRowHeader).toBe(false);
    expect(store.getState().base.data).toEqual({
      type: 'csv',
      columns: ['column_1', 'column_2'],
      rows: [{ column_1: 'a', column_2: 'b' }, { column_1: '1', column_2: '2' }]
    });

    expect(store.getState().base.key).toBe('column_1');

    toggleFirstRowHeader('base');
    expect(store.getState().base.data.columns).toEqual(['a', 'b']);
    expect(store.getState().base.key).toBe('a');
  });

  it('starts with a header row again for a new file', () => {
    const { store, setData, toggleFirstRowHeader } = setup();

    setData('base', file('a\n1'));
    toggleFirstRowHeader('base');
    setData('base', file('b\n2'));

    expect(store.getState().base.firstRowHeader).toBe(true);
  });
});

describe('toggleExcludeField', () => {
  it('adds and removes a field', () => {
    const { store, toggleExcludeField } = setup();

    toggleExcludeField('a');
    toggleExcludeField('b');
    toggleExcludeField('a');

    expect(store.getState().excludeFields).toEqual(['b']);
  });
});

describe('mergedDataSelector', () => {
  const merged = (baseText, mergeText, baseKey, mergeKey) => {
    const { store, setData, setKey } = setup();

    setData('base', file(baseText));
    if (mergeText) setData('merge', file(mergeText));
    if (baseKey) setKey('base', baseKey);
    if (mergeKey) setKey('merge', mergeKey);

    return mergedDataSelector(store.getState());
  };

  it('adds the columns of the matching merge row to each base row', () => {
    expect(merged('code,name\n01,A\n02,B\n03,C', 'id;pop\n02;120\n01;500', 'code', 'id')).toEqual({
      type: 'csv',
      columns: ['code', 'name', 'id', 'pop'],
      rows: [
        { code: '01', name: 'A', id: '01', pop: '500' },
        { code: '02', name: 'B', id: '02', pop: '120' },
        { code: '03', name: 'C' }
      ]
    });
  });

  it('matches numbers of a json file with the text of a csv file', () => {
    expect(merged('[{"id":1},{"id":2}]', 'id,pop\n1,500').rows).toEqual([
      { id: 1, pop: '500' },
      { id: 2 }
    ]);
  });

  it('ignores leading zeros and surrounding spaces of numeric keys', () => {
    const base = '[{"id":1},{"id":13},{"id":"047"},{"id":10}]';
    const { rows } = merged(base, 'id,pop\n01,100\n 13 ,200\n47,300\n010,400');

    expect(rows.map((row) => row.pop)).toEqual(['100', '200', '300', '400']);
  });

  it('keeps zeros that are not leading and keys that are not numbers', () => {
    const { rows } = merged('id\n10\n0\nA01\n1.0', 'id,pop\n1,100\n00,200\nA1,300\n1,400');

    expect(rows.map((row) => row.pop)).toEqual([undefined, '200', undefined, undefined]);
  });

  it('keeps the key of the base row when the merge file has a column of the same name', () => {
    expect(merged('[{"id":1,"name":"a"}]', 'id,name\n01,b').rows).toEqual([{ id: 1, name: 'b' }]);
  });

  it('uses the last merge row of a duplicated key', () => {
    expect(merged('id\n1', 'id,pop\n1,500\n1,600').rows).toEqual([{ id: '1', pop: '600' }]);
  });

  it('keeps the type and the geometries of the base file', () => {
    const { type, columns, rows } = merged(geoJSON, 'code,pop\n01,500');
    expect(type).toBe('geojson');
    expect(columns).toEqual(['code', 'pop']);
    expect(rows).toEqual([{ code: '01', pop: '500', __id: 'a', __geometry: null }]);
  });

  it('returns the base rows while there is nothing to merge', () => {
    expect(merged('code\n01').rows).toEqual([{ code: '01' }]);
  });

  it('is empty without base data', () => {
    expect(mergedDataSelector(createAppStore().getState())).toEqual({ type: '', columns: [], rows: [] });
  });
});

describe('isBaseDataGeo', () => {
  it('is true only for geojson and topojson', () => {
    const { store, setData } = setup();
    expect(isBaseDataGeo(store.getState())).toBe(false);

    setData('base', file('a\n1'));
    expect(isBaseDataGeo(store.getState())).toBe(false);

    setData('base', file(geoJSON));
    expect(isBaseDataGeo(store.getState())).toBe(true);
  });
});

describe('outputFileNameSelector', () => {
  it.each([
    ['', '', 'output'],
    ['prefectures.geojson', 'population.csv', 'merge__prefecture__population'],
    ['base.csv', '', 'merge__base.csv'],
    ['', 'merge.csv', 'merge__merge.csv']
  ])('names the output of %j and %j %j', (baseFileName, mergeFileName, expected) => {
    const state = { base: { fileName: baseFileName }, merge: { fileName: mergeFileName } };
    expect(outputFileNameSelector(state)).toBe(expected);
  });
});
