import { createSelector } from 'reselect';

import { createDataset, isGeoFormat, normalizeKey } from '~/utils/dataset';

const baseDataSelector = (state) => state.base.data;
const baseKeySelector = (state) => state.base.key;
const baseFileNameSelector = (state) => state.base.fileName;
const mergeDataSelector = (state) => state.merge.data;
const mergeKeySelector = (state) => state.merge.key;
const mergeFileNameSelector = (state) => state.merge.fileName;

const mergeRowsByKeySelector = createSelector(
  [mergeDataSelector, mergeKeySelector],
  (mergeData, mergeKey) => new Map(
    mergeKey ? mergeData.rows.map((row) => [normalizeKey(row[mergeKey]), row]) : []
  )
);

export const mergedDataSelector = createSelector(
  [baseDataSelector, baseKeySelector, mergeRowsByKeySelector],
  (baseData, baseKey, mergeRowsByKey) => createDataset(
    baseData.rows.map((row) => {
      const mergeRow = mergeRowsByKey.get(normalizeKey(row[baseKey]));

      // The base row keeps its own key: a merge column of the same name holds the
      // same code, but possibly written differently ("01" instead of 1).
      return mergeRow ? { ...row, ...mergeRow, [baseKey]: row[baseKey] } : row;
    }),
    baseData.type
  )
);

export const isBaseDataGeo = createSelector(
  [baseDataSelector],
  (baseData) => isGeoFormat(baseData.type)
);

export const outputFileNameSelector = createSelector(
  [baseFileNameSelector, mergeFileNameSelector],
  (baseFileName, mergeFileName) => {
    const names = [baseFileName, mergeFileName]
      .filter(Boolean)
      .map((name) => name.substring(0, 10));

    return names.length ? ['merge', ...names].join('__') : 'output';
  }
);
