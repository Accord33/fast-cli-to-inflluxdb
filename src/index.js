import os from 'node:os';
import { pathToFileURL } from 'node:url';

import { runFastCli } from './fastcom.js';
import { loadConfig } from './config.js';

async function defaultWriter(result, config) {
  const { writeResultToInflux } = await import('./influx.js');
  return writeResultToInflux(result, config);
}

export async function main(
  env = process.env,
  {
    runner = runFastCli,
    writer = defaultWriter,
    logger = console,
    defaultSourceName = os.hostname(),
  } = {},
) {
  const config = loadConfig(env, defaultSourceName);

  logger.log('Running fast.com speed test...');
  const result = await runner();

  const pointSpec = await writer(result, config);
  logger.log(
    `Wrote ${pointSpec.measurement} to ${config.influxBucket}: `
      + `download=${pointSpec.fields.download_mbps} Mbps, `
      + `upload=${pointSpec.fields.upload_mbps} Mbps`,
  );

  return pointSpec;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

