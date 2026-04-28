import assert from 'node:assert/strict';
import test from 'node:test';

import { parseFastJson } from '../src/fastcom.js';

test('parseFastJson parses fast-cli JSON output', () => {
  assert.deepEqual(parseFastJson('{"downloadSpeed":123.4,"uploadSpeed":56.7}\n'), {
    downloadSpeed: 123.4,
    uploadSpeed: 56.7,
  });
});

test('parseFastJson throws a useful error for invalid JSON', () => {
  assert.throws(() => parseFastJson('not json'), /Failed to parse fast-cli JSON output/);
});

