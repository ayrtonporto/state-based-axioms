#!/usr/bin/env node

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function readJson(relativePath) {
  return JSON.parse(readFileSync(resolve(root, relativePath), 'utf8'));
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function assertEqual(actual, expected, label) {
  assert(actual === expected, label + ': received ' + actual + ', expected ' + expected + '.');
}

function sha256(relativePath) {
  return createHash('sha256')
    .update(readFileSync(resolve(root, relativePath)))
    .digest('hex')
    .toUpperCase();
}

function findForbiddenKeys(value, path = '$', findings = []) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => findForbiddenKeys(item, path + '[' + index + ']', findings));
    return findings;
  }
  if (!value || typeof value !== 'object') return findings;

  for (const [key, child] of Object.entries(value)) {
    if (['official_text', 'rule_text', 'quoted_text'].includes(key)) {
      findings.push(path + '.' + key);
    }
    findForbiddenKeys(child, path + '.' + key, findings);
  }
  return findings;
}

const files = {
  citations: 'graphs/citations.json',
  exceptions: 'graphs/exceptions.json',
  glossary: 'graphs/glossary-refs.json',
  hierarchy: 'graphs/hierarchy.json',
};

const graphs = Object.fromEntries(
  Object.entries(files).map(([name, file]) => [name, readJson(file)]),
);
const vocabulary = readJson('schema/edge-types.json');
const release = readJson('metadata/release.json');

assertEqual(graphs.hierarchy.edition, 'mtg-cr-2026-08-07', 'Hierarchy edition');
assertEqual(graphs.hierarchy.nodes.length, 3318, 'Hierarchy node count');
assertEqual(graphs.hierarchy.edges.length, 3309, 'Hierarchy edge count');
assertEqual(graphs.citations.edges.length, 1328, 'Citation edge count');
assertEqual(graphs.exceptions.edges.length, 35, 'Exception edge count');
assertEqual(graphs.glossary.edges.length, 815, 'Glossary-reference edge count');

const distinctCitations = new Set(
  graphs.citations.edges.map((edge) => edge.from + '\t' + edge.to),
);
assertEqual(distinctCitations.size, 1326, 'Distinct citation pair count');

const nodeIds = new Set(graphs.hierarchy.nodes.map((node) => node.id));
assertEqual(nodeIds.size, 3318, 'Unique hierarchy node count');

for (const edge of graphs.hierarchy.edges) {
  assert(nodeIds.has(edge.from), 'Unknown hierarchy source: ' + edge.from);
  assert(nodeIds.has(edge.to), 'Unknown hierarchy target: ' + edge.to);
}

for (const graphName of ['citations', 'exceptions']) {
  for (const edge of graphs[graphName].edges) {
    assert(nodeIds.has(edge.from), 'Unknown ' + graphName + ' source: ' + edge.from);
    assert(nodeIds.has(edge.to), 'Unknown ' + graphName + ' target: ' + edge.to);
    assert(edge.detection_id, 'Missing detection id in ' + graphName + '.');
    assert(edge.locator && Number.isInteger(edge.locator.line), 'Missing locator in ' + graphName + '.');
  }
}

for (const edge of graphs.glossary.edges) {
  assert(nodeIds.has(edge.to), 'Unknown glossary-reference target: ' + edge.to);
  assert(edge.detection_id, 'Missing glossary-reference detection id.');
}

for (const [name, graph] of Object.entries(graphs)) {
  assert(vocabulary.types[graph.edge_type], 'Unknown edge type in ' + name + ': ' + graph.edge_type);
  const forbidden = findForbiddenKeys(graph);
  assert(
    forbidden.length === 0,
    'Normative-text fields found in ' + name + ': ' + forbidden.join(', '),
  );
}

for (const [relativePath, expectedHash] of Object.entries(release.files)) {
  assertEqual(sha256(relativePath), expectedHash, 'SHA-256 for ' + relativePath);
}

console.log('Published Hito 1 graph snapshot verified.');
console.log('  hierarchy nodes .......... 3318');
console.log('  hierarchy edges .......... 3309');
console.log('  citation edges ........... 1328');
console.log('  distinct citation pairs .. 1326');
console.log('  exception edges .......... 35');
console.log('  glossary references ...... 815');
console.log('  normative-text fields .... 0');
