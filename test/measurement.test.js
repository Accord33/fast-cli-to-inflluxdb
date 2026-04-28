import assert from 'node:assert/strict';
import test from 'node:test';

import { buildPointSpec, pointSpecToInfluxPoint } from '../src/measurement.js';

test('buildPointSpec maps fast-cli output to the InfluxDB data contract', () => {
  const pointSpec = buildPointSpec(
    {
      downloadSpeed: 123.4,
      uploadSpeed: 56.7,
      latency: 12,
      bufferBloat: 34,
      downloaded: 456,
      uploaded: 789,
      userIp: '203.0.113.1',
      userLocation: 'Tokyo, JP',
    },
    'example-host',
  );

  assert.deepEqual(pointSpec, {
    measurement: 'fastcom_speed',
    tags: {
      source: 'example-host',
      provider: 'fast.com',
    },
    fields: {
      download_mbps: 123.4,
      upload_mbps: 56.7,
      latency_ms: 12,
      buffer_bloat_ms: 34,
      downloaded: 456,
      uploaded: 789,
    },
  });

  assert.equal('userIp' in pointSpec.fields, false);
  assert.equal('userLocation' in pointSpec.fields, false);
});

test('buildPointSpec requires download and upload speed', () => {
  assert.throws(
    () => buildPointSpec({ downloadSpeed: 123.4 }, 'example-host'),
    /uploadSpeed/,
  );
});

test('pointSpecToInfluxPoint writes tags and float fields to an Influx Point', () => {
  const calls = [];
  class FakePoint {
    constructor(measurement) {
      calls.push(['measurement', measurement]);
    }

    tag(key, value) {
      calls.push(['tag', key, value]);
      return this;
    }

    floatField(key, value) {
      calls.push(['floatField', key, value]);
      return this;
    }
  }

  pointSpecToInfluxPoint({
    measurement: 'fastcom_speed',
    tags: { source: 'example-host', provider: 'fast.com' },
    fields: { download_mbps: 123.4, upload_mbps: 56.7 },
  }, FakePoint);

  assert.deepEqual(calls, [
    ['measurement', 'fastcom_speed'],
    ['tag', 'source', 'example-host'],
    ['tag', 'provider', 'fast.com'],
    ['floatField', 'download_mbps', 123.4],
    ['floatField', 'upload_mbps', 56.7],
  ]);
});
