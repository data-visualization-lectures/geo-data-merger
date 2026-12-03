import createStore from 'unistore';

import { createDataset } from '~/utils/dataset';

// state of one of the two files ("base" and "merge")
export const EMPTY_SLOT = {
  data: createDataset(),
  rawData: '',
  key: '',
  fileName: '',
  firstRowHeader: true
};

export const createAppStore = () => createStore({
  base: EMPTY_SLOT,
  merge: EMPTY_SLOT,
  errors: { base: false, merge: false },
  downloadFormat: null,
  excludeFields: []
});

export default createAppStore();
