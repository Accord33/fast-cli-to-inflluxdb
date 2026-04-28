import assert from 'node:assert/strict';
import test from 'node:test';

import { main } from '../src/index.js';

const env = {
  INFLUX_URL: 'http://influxdb.example.local:8086',
  INFLUX_ORG: 'example-org',
  INFLUX_TOKEN: 'secret-token',
  INFLUX_BUCKET: 'example-bucket',
  SOURCE_NAME: 'example-host',
};

test('main runs fast-cli and writes the parsed result', async () => {
  const pointSpec = await main(env, {
    logger: { log() {} },
    runner: async () => ({
      downloadSpeed: 123.4,
      uploadSpeed: 56.7,
    }),
    writer: async (result, config) => ({
      measurement: 'fastcom_speed',
      tags: { source: config.sourceName, provider: 'fast.com' },
      fields: {
        download_mbps: result.downloadSpeed,
        upload_mbps: result.uploadSpeed,
      },
    }),
  });

  assert.deepEqual(pointSpec.fields, {
    download_mbps: 123.4,
    upload_mbps: 56.7,
  });
});

test('main fails when fast-cli fails', async () => {
  await assert.rejects(
    () => main(env, {
      logger: { log() {} },
      runner: async () => {
        throw new Error('fast-cli failed');
      },
      writer: async () => {
        throw new Error('writer should not run');
      },
    }),
    /fast-cli failed/,
  );
});

test('main fails when InfluxDB writing fails', async () => {
  await assert.rejects(
    () => main(env, {
      logger: { log() {} },
      runner: async () => ({
        downloadSpeed: 123.4,
        uploadSpeed: 56.7,
      }),
      writer: async () => {
        throw new Error('InfluxDB write failed');
      },
    }),
    /InfluxDB write failed/,
  );
});
