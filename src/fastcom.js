import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export function parseFastJson(stdout) {
  try {
    return JSON.parse(stdout.trim());
  } catch (error) {
    throw new Error(`Failed to parse fast-cli JSON output: ${error.message}`);
  }
}

export async function runFastCli() {
  try {
    const { stdout } = await execFileAsync('fast', ['--upload', '--json'], {
      encoding: 'utf8',
      maxBuffer: 1024 * 1024,
      timeout: 180_000,
    });

    return parseFastJson(stdout);
  } catch (error) {
    if (error.stdout) {
      error.message = `${error.message}\nstdout: ${error.stdout}`;
    }

    if (error.stderr) {
      error.message = `${error.message}\nstderr: ${error.stderr}`;
    }

    throw error;
  }
}

