const REQUIRED_ENV = [
  'INFLUX_URL',
  'INFLUX_ORG',
  'INFLUX_TOKEN',
  'INFLUX_BUCKET',
];

function readRequired(env, key) {
  const value = env[key]?.trim();
  if (!value) {
    return undefined;
  }

  return value;
}

export function loadConfig(env = process.env, defaultSourceName = 'fastcom-uploader') {
  const missing = REQUIRED_ENV.filter((key) => !readRequired(env, key));
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  return {
    influxUrl: readRequired(env, 'INFLUX_URL'),
    influxOrg: readRequired(env, 'INFLUX_ORG'),
    influxToken: readRequired(env, 'INFLUX_TOKEN'),
    influxBucket: readRequired(env, 'INFLUX_BUCKET'),
    sourceName: env.SOURCE_NAME?.trim() || defaultSourceName,
  };
}
