import assert from 'node:assert/strict';
import test from 'node:test';

import { loadConfig } from '../src/config.js';

test('loadConfig maps required InfluxDB environment variables', () => {
  const config = loadConfig(
    {
      INFLUX_URL: 'http://influxdb.example.local:8086',
      INFLUX_ORG: 'example-org',
      INFLUX_TOKEN: 'secret-token',
      INFLUX_BUCKET: 'example-bucket',
      SOURCE_NAME: 'example-host',
    },
    'fallback-host',
  );

  assert.deepEqual(config, {
    influxUrl: 'http://influxdb.example.local:8086',
    influxOrg: 'example-org',
    influxToken: 'secret-token',
    influxBucket: 'example-bucket',
    sourceName: 'example-host',
  });
});

test('loadConfig reports all missing required variables', () => {
  assert.throws(
    () => loadConfig({ INFLUX_URL: 'http://example.test' }),
    /INFLUX_ORG, INFLUX_TOKEN, INFLUX_BUCKET/,
  );
});

test('loadConfig falls back to the hostname when SOURCE_NAME is blank', () => {
  const config = loadConfig(
    {
      INFLUX_URL: 'http://influxdb.example.local:8086',
      INFLUX_ORG: 'example-org',
      INFLUX_TOKEN: 'secret-token',
      INFLUX_BUCKET: 'example-bucket',
      SOURCE_NAME: '   ',
    },
    'linux-host',
  );

  assert.equal(config.sourceName, 'linux-host');
});
