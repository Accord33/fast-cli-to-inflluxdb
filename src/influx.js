import { InfluxDB, Point } from '@influxdata/influxdb-client';

import { buildPointSpec, pointSpecToInfluxPoint } from './measurement.js';

export async function writeResultToInflux(result, config) {
  const influx = new InfluxDB({
    url: config.influxUrl,
    token: config.influxToken,
  });
  const writeApi = influx.getWriteApi(config.influxOrg, config.influxBucket);
  const pointSpec = buildPointSpec(result, config.sourceName);

  writeApi.writePoint(pointSpecToInfluxPoint(pointSpec, Point));
  await writeApi.close();

  return pointSpec;
}

