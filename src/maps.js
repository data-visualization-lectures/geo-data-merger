import prefectures from '../public/data/maps/prefectures/index.json';

const DIRECTORY = 'public/data/maps';

// Map files shipped with the tool. "key" is the column that identifies a feature.
export default [
  {
    id: 'japan',
    label: '日本の都道府県',
    url: `${DIRECTORY}/japan.topojson`,
    fileName: 'japan.topojson',
    key: 'id',
    hint: 'キーの列: id（都道府県コード。1〜47の数値）、nam_ja（都道府県名）'
  },
  ...prefectures.map(({ id, name }) => ({
    id,
    label: `${name}の市区町村`,
    url: `${DIRECTORY}/prefectures/${id}.topojson`,
    fileName: `pref-${id}.topojson`,
    key: 'N03_007',
    hint: 'キーの列: N03_007（5桁の市区町村コード）、nam_ja（市区町村名）'
  }))
];
