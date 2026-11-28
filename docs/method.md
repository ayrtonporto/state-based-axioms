# Hito 1 method

## Source identity

The fixed corpus is `mtg-cr-2026-08-07`, identified by the effective date
inside the document and the hashes recorded in the public manifest. The TXT is
the primary extraction source; the PDF is an independently parsed witness.

The independent extractions agree on 3,318 numbered ids, 739 glossary terms,
node kinds, and parents. Text is deliberately not compared because PDF and TXT
represent punctuation, line wrapping, and examples differently.

## Separation of graphs

The project uses one edge vocabulary while preserving separate files and
provenance classes:

| Relation | Provenance | File class |
|---|---|---|
| `textual-reference` | official text | `graphs/` |
| `textual-exception` | official text | `graphs/` |
| `structural-containment` | deterministic derivation | `graphs/` |
| `term-usage` | deterministic derivation after reviewed vocabulary | `graphs/` |
| `semantic-requires` | reviewed analysis | future `dependencies/` |
| `implementation-import` | reviewed analysis | future `dependencies/` |
| `revalidation-affects` | reviewed analysis | future `dependencies/` |

Sharing names does not authorize mixing files. A factual edge and a reviewed
judgment remain different artifacts.

## Stored citation policy: V2

- The source node is the numbered node whose own text contains the reference.
- A reference to a family points to the family node and is not expanded to all
  descendants.
- Ranges are expanded only to ids that actually exist in the fixed index.
- References inside example paragraphs are excluded from the main citation
  graph.
- Glossary references live in a separate graph.
- Explicit exception language produces a separate `textual-exception` edge
  while retaining the ordinary citation edge.
- Every emitted edge carries a source locator and a deterministic detection id.

Views at other granularities are derived from the stored graph and hierarchy.
They are not stored as competing truths.

## Measurement rule

No graph statistic is meaningful without its node universe, edge policy, and
projection. The public metadata records all three. Sensitivity variants must be
reported as variants, not silently substituted for the stored policy.
