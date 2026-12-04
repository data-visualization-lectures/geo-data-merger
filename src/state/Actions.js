import { datasetFromCsv, isGeoFormat } from '~/utils';
import { EMPTY_SLOT } from './Store';

const ERROR_DURATION = 4500;
const errorTimers = {};

// "slot" is either 'base' or 'merge'
const updateSlot = (state, slot, changes) => ({
  [slot]: { ...state[slot], ...changes }
});

const withError = (state, slot, hasError) => ({
  errors: { ...state.errors, [slot]: hasError }
});

// shows the error of a slot for a few seconds
const setError = (store) => (state, slot) => {
  window.clearTimeout(errorTimers[slot]);
  errorTimers[slot] = window.setTimeout(() => {
    store.setState(withError(store.getState(), slot, false));
  }, ERROR_DURATION);

  return withError(state, slot, true);
};

// fileData is { data, rawData, fileName, key } or null to remove the file.
// "key" is optional and preselects the key column.
const setData = (store) => (state, slot, fileData) => {
  const isBase = slot === 'base';

  if (fileData === null) {
    return {
      [slot]: EMPTY_SLOT,
      ...(isBase ? { downloadFormat: null } : {})
    };
  }

  const { data, rawData, fileName, key } = fileData;

  if (!data.type) {
    return setError(store)(state, slot);
  }

  return {
    [slot]: {
      ...EMPTY_SLOT,
      data,
      rawData,
      fileName,
      key: data.columns.includes(key) ? key : data.columns[0]
    },
    ...(isBase ? { downloadFormat: data.type } : {})
  };
};

const setKey = (state, slot, key) => updateSlot(state, slot, { key });

const setDownloadFormat = (state, downloadFormat) => ({ downloadFormat });

const swapData = (state) => {
  // a geo format can only be exported while the base file has geometries
  const newBaseType = state.merge.data.type;
  const keepsFormat = !isGeoFormat(state.downloadFormat) || isGeoFormat(newBaseType);

  return {
    base: state.merge,
    merge: state.base,
    downloadFormat: keepsFormat ? state.downloadFormat : newBaseType
  };
};

const toggleExcludeField = (state, fieldName) => ({
  excludeFields: state.excludeFields.includes(fieldName)
    ? state.excludeFields.filter((d) => d !== fieldName)
    : [...state.excludeFields, fieldName]
});

const toggleFirstRowHeader = (state, slot) => {
  const firstRowHeader = !state[slot].firstRowHeader;
  const data = datasetFromCsv(state[slot].rawData, firstRowHeader);

  return updateSlot(state, slot, {
    data,
    // the column names change with the header row, so the selected key no longer exists
    key: data.columns[0],
    firstRowHeader
  });
};

export default (store) => ({
  setData: setData(store),
  setError: setError(store),
  setKey,
  setDownloadFormat,
  swapData,
  toggleExcludeField,
  toggleFirstRowHeader
});
