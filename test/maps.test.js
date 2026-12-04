import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { feature } from 'topojson-client';

import maps from '~/maps';
import { parseFile } from '~/utils/import-utils';
import { getDownloadFileData } from '~/utils/export-utils';

const read = (map) => fs.readFileSync(map.url, 'utf8');

describe('bundled maps', () => {
  it('lists japan and one map per prefecture file', () => {
    expect(maps).toHaveLength(49);
    expect(new Set(maps.map((map) => map.id)).size).toBe(49);
    expect(new Set(maps.map((map) => map.fileName)).size).toBe(49);
  });

  it.each(maps.map((map) => [map.label, map]))('%s can be read and has its key column', (label, map) => {
    const { data } = parseFile(read(map));

    expect(data.type).toBe('topojson');
    expect(data.rows.length).toBeGreaterThan(0);
    expect(data.columns).toContain(map.key);
    expect(data.rows.every((row) => row[map.key] !== undefined && row[map.key] !== '')).toBe(true);
  });

  it('has a unique key for every prefecture of japan', () => {
    const { data } = parseFile(read(maps[0]));
    const keys = data.rows.map((row) => row.id);

    expect(keys.sort((a, b) => a - b)).toEqual(Array.from({ length: 47 }, (_, i) => i + 1));
  });
});

describe('topojson export of a bundled map', () => {
  const source = read(maps[0]);
  const { data } = parseFile(source);
  const exported = getDownloadFileData(data.rows, 'topojson').data;

  it('stays close to the size of the source file', () => {
    expect(exported.length).toBeLessThan(source.length * 2);
  });

  it('keeps the features and their coordinates', () => {
    const topo = JSON.parse(exported);
    const features = feature(topo, topo.objects.data).features;
    // every ring of a polygon or multi polygon, without its closing point
    const rings = (geometry) => (
      geometry.type === 'Polygon' ? geometry.coordinates : geometry.coordinates.flat()
    ).map((ring) => ring.slice(0, -1));
    const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

    expect(features).toHaveLength(data.rows.length);
    features.forEach((feat, i) => {
      const expectedRings = rings(data.rows[i].__geometry);
      const actualRings = rings(feat.geometry);

      expect(feat.properties.nam_ja).toBe(data.rows[i].nam_ja);
      expect(actualRings).toHaveLength(expectedRings.length);

      actualRings.forEach((actual, r) => {
        const expected = expectedRings[r];
        expect(actual).toHaveLength(expected.length);

        // a ring may start at another one of its points after the export,
        // so look for the nearest point instead of the one at the same index
        const worst = Math.max(...expected.map(
          (point) => Math.min(...actual.map((other) => distance(point, other)))
        ));

        expect(worst).toBeLessThan(1e-4);
      });
    });
  });
});
