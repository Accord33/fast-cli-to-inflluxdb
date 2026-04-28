# fast-cli-to-influxdb

Run a one-shot fast.com speed test in Docker and write the result to an existing InfluxDB v2 bucket.

## Setup

Copy the example environment file and fill in the InfluxDB credentials:

```sh
cp .env.example .env
```

Required values:

```dotenv
INFLUX_URL=http://influxdb.example.local:8086
INFLUX_ORG=example-org
INFLUX_TOKEN=example-token
INFLUX_BUCKET=example-bucket
SOURCE_NAME=example-host
```

`.env` is ignored by Git. Keep tokens there, not in committed files.

## Build Once

Build the Docker image before putting the command in cron:

```sh
docker compose build
```

This creates the local image `fast-cli-to-influxdb:local`.

## Run

```sh
docker compose up --no-build
```

The service runs once, measures download/upload speed with fast.com, writes a point to InfluxDB, and exits. `--no-build` makes Docker Compose use the prebuilt image and fail if the image is missing.

To make cron observe the container exit code directly:

```sh
docker compose up --no-build --abort-on-container-exit --exit-code-from fastcom-uploader
```

## Cron Example

Run every 15 minutes:

```cron
*/15 * * * * cd /path/to/fast-cli-to-influxdb && /usr/bin/docker compose up --no-build --abort-on-container-exit --exit-code-from fastcom-uploader >> /var/log/fastcom-cli.log 2>&1
```

Use the absolute path where this repository is cloned on the Linux host.

## InfluxDB Data

Measurement: `fastcom_speed`

Tags:

- `source`: `SOURCE_NAME`, or the container hostname if omitted
- `provider`: `fast.com`

Fields:

- `download_mbps`
- `upload_mbps`
- `latency_ms`
- `buffer_bloat_ms`
- `downloaded`
- `uploaded`

The app intentionally does not write `userIp` or `userLocation`.

## Troubleshooting

- If Docker cannot reach InfluxDB, confirm the Linux host can route to `INFLUX_URL` and that InfluxDB listens on the network interface.
- If Chromium fails to start, keep the `SYS_ADMIN` capability in `compose.yaml`; it is there for the Chromium sandbox used by Puppeteer.
- If the service exits with an environment error, check `.env` for `INFLUX_ORG`, `INFLUX_TOKEN`, and `INFLUX_BUCKET`.

## Development

```sh
npm test
```
