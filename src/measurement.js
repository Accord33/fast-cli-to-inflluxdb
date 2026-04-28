export const FASTCOM_MEASUREMENT = 'fastcom_speed';

function numberField(result, resultKey, fieldKey, fields, { required = false } = {}) {
  const value = result[resultKey];
  if (value === undefined || value === null || value === '') {
    if (required) {
      throw new Error(`fast-cli result is missing required field: ${resultKey}`);
    }

    return;
  }

  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) {
    throw new Error(`fast-cli field is not numeric: ${resultKey}`);
  }

  fields[fieldKey] = numericValue;
}

export function buildPointSpec(result, sourceName) {
  if (!result || typeof result !== 'object') {
    throw new Error('fast-cli result must be an object');
  }

  const fields = {};
  numberField(result, 'downloadSpeed', 'download_mbps', fields, { required: true });
  numberField(result, 'uploadSpeed', 'upload_mbps', fields, { required: true });
  numberField(result, 'latency', 'latency_ms', fields);
  numberField(result, 'bufferBloat', 'buffer_bloat_ms', fields);
  numberField(result, 'downloaded', 'downloaded', fields);
  numberField(result, 'uploaded', 'uploaded', fields);

  return {
    measurement: FASTCOM_MEASUREMENT,
    tags: {
      source: sourceName,
      provider: 'fast.com',
    },
    fields,
  };
}

export function pointSpecToInfluxPoint(pointSpec, PointClass) {
  const point = new PointClass(pointSpec.measurement);

  for (const [key, value] of Object.entries(pointSpec.tags)) {
    point.tag(key, value);
  }

  for (const [key, value] of Object.entries(pointSpec.fields)) {
    point.floatField(key, value);
  }

  return point;
}

