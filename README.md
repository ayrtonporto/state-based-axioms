<div align="center">

<sub>AYRTON · FORMAL SYSTEMS / RESEARCH ENGINEERING</sub>

# State-Based Axioms

### From adversarial rules text to auditable formal semantics.

<p>
  A versioned case study in representing a large normative system,<br>
  recovering its structure, and preparing it for verification in Lean 4.
</p>

<code>FIXED CORPUS</code> · <code>EVIDENCE FIRST</code> · <code>FAIL LOUDLY</code>

</div>

---

> **The premise**
>
> A rulebook is not flat text. It is a network of definitions, references,
> exceptions, procedures, and semantic dependencies—many of which are never
> written as citations.

State-Based Axioms studies how to turn that network into a versioned,
executable, and reviewable formal artifact. *Magic: The Gathering* is the test
domain, not the end product: its Comprehensive Rules are public, frequently
versioned, unusually interconnected, and backed by mature independent
implementations that can supply candidate scenarios.

This public repository is the current **Hito 1** snapshot: a source-free,
verifiable release of the factual graph work completed so far. The formal
semantics and Lean layer have not started.

## Research plate

| Field | Value |
|---|---|
| **Object of study** | Formalization of adversarial normative text at scale |
| **Fixed edition** | `mtg-cr-2026-08-07`, effective 2026-08-07 |
| **Source identity** | Manifest + SHA-256; TXT primary, PDF independent witness |
| **Published slice** | Hito 1: edge policy, factual graph snapshots, and public verification |
| **Formal layer** | Designed, **not implemented**; no Lean package exists yet |
| **Status** | Work in progress; graphs are useful but not the semantic model |
| **Snapshot verified** | 2026-11-28 |

## Four boundaries that matter

| Do not confuse | With | Why |
|---|---|---|
| Extraction | Interpretation | A parser can recover what the document says, not what it means. |
| Citation | Semantic dependency | A rule may require another rule without citing it. |
| Lean consistency | Fidelity to the source | Compiling proves properties of the model, not that it is the right model. |
| External regression tests | An independent oracle | Forge and XMage encode their maintainers' expectations; they are evidence, not adjudication. |

## Architecture

```mermaid
flowchart TB
    S[Official CR snapshot<br/>downloaded at runtime] --> M[Immutable manifest<br/>date · size · SHA-256]
    M --> T[TXT extractor]
    M --> P[Independent PDF witness]
    T --> C[Candidate canonical index]
    P --> C

    C --> H[Structural containment]
    C --> R[Textual references]
    C --> X[Textual exceptions]
    C --> G[Glossary references]

    H --> A[Measured document structure]
    R --> A
    X --> A
    G --> A

    A -. reviewed analysis .-> D[Semantic dependency graph]
    D -. future .-> L[Relational semantics in Lean]
    L -. adequacy proof .-> E[Executable decision procedures]
    E -. positive + negative cases .-> Q[Conformance evidence]

    classDef current stroke-width:2px;
    classDef future stroke-dasharray:5 5;
    class C,H,R,X,G,A current;
    class D,L,E,Q future;
```

Solid nodes have been produced in the private working project; the factual graph
outputs are published here. Dashed nodes are planned work, not implied results.
In particular, no semantic edge is inferred from a citation edge.

## Evidence ledger

| Component | State | Evidence |
|---|---|---|
| Fixed source identity | **verified** | The public manifest records URLs, byte sizes, hashes, and normalization. Source files are not committed. |
| Canonical index | **candidate** | The private working repository contains 3,318 numbered nodes and 739 glossary entries. Human approval remains false. |
| Independent extraction | **verified** | TXT and PDF witnesses agree on all 3,318 ids, all 739 terms, kinds, and parents. |
| Factual graphs | **published** | 1,328 citation edges, 35 exception edges, 815 glossary-reference edges, and 3,309 containment edges. |
| Focused private audit | **tested** | 132 tests passed before export: 24 detection + 50 resolution + 10 edge audit + 48 extraction. |
| Public snapshot gate | **tested** | `node scripts/verify-published-graphs.mjs` checks shape, counts, endpoints, edge vocabulary, and absence of normative-text fields. |
| Term-use graph | **blocked** | Vocabulary classifications require human resolution and signature. |
| Semantic dependency graph | **not started** | It requires reviewed rationale per edge; the core is explicitly non-delegable. |
| Lean formalization | **not started** | No Lean source or toolchain is published because none exists yet. |

## Published graph artifacts

| Artifact | Relation | Size |
|---|---|---:|
| [`graphs/hierarchy.json`](graphs/hierarchy.json) | `structural-containment` | 3,318 nodes / 3,309 edges |
| [`graphs/citations.json`](graphs/citations.json) | `textual-reference` in the numbered body | 1,328 edges / 1,326 distinct pairs |
| [`graphs/exceptions.json`](graphs/exceptions.json) | `textual-exception` | 35 edges |
| [`graphs/glossary-refs.json`](graphs/glossary-refs.json) | glossary → numbered rule references | 815 edges |

These files contain identifiers, locators, hashes, and relationships—not the
normative rule text.

## What the citation graph currently says

Under the stored V2 edge policy and the full 3,318-node universe:

| Measurement | Result |
|---|---:|
| Largest strongly connected component | 3 nodes / 0.09% |
| Isolated nodes | 2,066 / 62.3% |
| Nodes in cycles of length ≥ 2 | 13 |
| Condensation depth | 7 |
| Projection to rule families | 103 of 147 families, 633 cross-family edges |

These measurements describe the **citation graph only**. They do not show that
the rules are semantically tree-shaped and must not be used to plan the Lean
implementation.

## Trace one rule through the pipeline

The public graph can prove that an edge came from the fixed source without
redistributing the source text. Rule `104.3b` is represented by its stable id
and source locator; the resolver emits:

```json
{
  "from": "104.3b",
  "to": "704",
  "form": "see-rule",
  "target_level": "family",
  "detection_id": "1a-body-L342-C151-163",
  "resolution": "direct"
}
```

That means only: **the text of `104.3b` explicitly points to family `704`**.
It does not mean that `104.3b` semantically requires all of `704`, and it does
not define an implementation order.

The reverse problem is more important. Rule `704.5f` needs an effective
toughness, but family `704` has no citation to the continuous-effects system in
`613`. That relationship must be proposed as `semantic-requires`, justified,
and independently reviewed.

## Verify the published snapshot

Requirements:

- Node.js 22 or newer; verified with `v22.23.2`.
- No npm dependencies.

```powershell
git clone https://github.com/ayrtonporto/state-based-axioms.git
cd state-based-axioms
node scripts/verify-published-graphs.mjs
```

This verifies the public artifacts without downloading the normative source.

## Verify the fixed source identity

The rules text is deliberately absent from Git history. To download the fixed
official TXT at runtime and verify its byte count and SHA-256:

```powershell
node scripts/fetch-source.mjs
```

`fetch-source.mjs` refuses to keep a file whose size or SHA-256 differs from
the fixed manifest. The downloaded source is ignored by Git.

The deterministic extraction pipeline and its 132-test suite remain in the
private working repository for now. They will be added here only after their
comments, identifiers, fixtures, and documentation have been converted to the
project's public English contract and audited to ensure that no normative text
is embedded in Git history. The published graph snapshots are therefore
**verifiable but not yet fully regenerable from this public repository**.

## Repository map

```text
state-based-axioms/
├── graphs/         published factual graph snapshots
├── metadata/       release hashes and measured counts
├── schema/         public edge vocabulary
├── scripts/        source-identity and graph-snapshot verification
├── sources/        source manifest only; official documents are downloaded
├── docs/           public-safe method and status notes
├── NOTICE.md       attribution and source boundary
└── README.md       claim ledger and reproduction entry point
```

## Research roadmap

1. Resolve and sign the vocabulary evidence; generate the term-use candidate
   graph.
2. Build a small reviewed semantic-dependency core for `613`, `704`, `117`,
   `603`, and `601`.
3. Measure how citation and term-use paths recover—or fail to recover—those
   human-justified dependencies.
4. Execute the external-corpus feasibility study with predeclared abort
   criteria.
5. Only then design the neutral scenario format and begin the first Lean
   vertical slice.

## Scope and validity limits

This repository is not:

- a Magic engine;
- an AI player;
- a complete formalization;
- proof that the Comprehensive Rules are consistent;
- proof that an external engine is correct;
- a redistribution of Wizards of the Coast's rules text.

Current measurements apply only to the fixed `mtg-cr-2026-08-07` edition and
the declared edge policy. Different node granularities or edge policies can
produce radically different graph statistics, so every number must travel with
its construction method.

## License and attribution

No software license has been selected yet; all rights are reserved until the
publication decision is completed. The rules source belongs to its respective
rights holder and is not included. See [`NOTICE.md`](NOTICE.md).

---

<div align="center">

<sub>SOURCE ≠ MODEL · MODEL ≠ PROOF · PROOF ≠ FIDELITY</sub>

</div>
