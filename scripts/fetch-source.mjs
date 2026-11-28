#!/usr/bin/env node

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = resolve(root, 'sources/cr/2026-08-07/manifest.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const artifact = manifest.artifacts.find(
  (item) => item.role === 'extraction-primary' && item.format === 'txt',
);

if (!artifact) {
  throw new Error('The source manifest has no extraction-primary TXT artifact.');
}

const destination = resolve(root, artifact.local_path);

function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex').toUpperCase();
}

function verify(buffer) {
  if (buffer.length !== artifact.bytes) {
    throw new Error(
      'Source byte count mismatch: received ' +
        buffer.length +
        ', expected ' +
        artifact.bytes +
        '.',
    );
  }
  const actualHash = sha256(buffer);
  if (actualHash !== artifact.sha256) {
    throw new Error(
      'Source SHA-256 mismatch: received ' +
        actualHash +
        ', expected ' +
        artifact.sha256 +
        '.',
    );
  }
}

if (existsSync(destination)) {
  const existing = readFileSync(destination);
  verify(existing);
  console.log('Source already present and verified: ' + artifact.local_path);
  process.exit(0);
}

console.log('Downloading fixed source from the official publisher...');
const response = await fetch(artifact.source_url, { redirect: 'follow' });
if (!response.ok) {
  throw new Error(
    'Source download failed with HTTP ' + response.status + ' ' + response.statusText + '.',
  );
}

const downloaded = Buffer.from(await response.arrayBuffer());
verify(downloaded);
mkdirSync(dirname(destination), { recursive: true });
writeFileSync(destination, downloaded);

console.log('Verified source written to ' + artifact.local_path);
console.log('SHA-256 ' + artifact.sha256);
