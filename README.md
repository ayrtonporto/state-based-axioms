<div align="center">

<sub>AYRTON · FORMAL SYSTEMS / RESEARCH ENGINEERING</sub>

# State-Based Axioms

### Formalizing the rules of *Magic: The Gathering* in Lean 4.

</div>

---

<p align="center">
  <img src="assets/images/rules-lawyer-card.webp" alt="Rules Lawyer card" width="42%">
  &nbsp;&nbsp;
  <img src="assets/images/rule-of-law-card.webp" alt="Rule of Law card" width="42%">
</p>

<p align="center">
  <sub><em>Rules Lawyer</em> suspends state-based actions; <em>Rule of Law</em> limits each player to one spell per turn.</sub>
</p>

*Magic: The Gathering* has more than three thousand interconnected rules. They
define turn structure, actions, objects, effects, combat, triggered abilities,
state-based actions, and the many exceptions that make the game work.

**State-Based Axioms is a project to turn those rules into a precise,
machine-checkable formal model.** The source is a fixed edition of the official
Comprehensive Rules; the target is Lean 4, where rule behavior can be stated
unambiguously and supported by proofs and executable tests.

The long-term objective is not merely to encode examples or reproduce the
behavior of an existing game engine. It is to build a faithful formalization of
the rules themselves: small enough to audit, explicit about unsupported cases,
and strong enough to answer concrete rules questions with verifiable evidence.

## What we are doing

Before formalizing a rule, we need to know where it sits in the rulebook and
what other rules it relies on. The current milestone therefore builds a
versioned map of the Comprehensive Rules:

1. Fix one exact rules edition and verify its identity.
2. Extract the rule hierarchy, textual references, exceptions, and glossary
   references.
3. Review the semantic dependencies that the text does not state explicitly.
4. Use that map to formalize a small end-to-end slice in Lean 4.
5. Extend the model incrementally, with positive and negative test cases.

This distinction matters: a rule can depend on another rule without ever
citing it. The graphs are not the finished formalization; they are the map that
helps us build the right one.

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

## Current status

The project is in **Milestone 1: rule index and graphs**. The published snapshot
uses the Comprehensive Rules edition effective **2026-08-07** and currently
contains:

- the complete structural hierarchy extracted from that edition;
- textual citation, exception, and glossary-reference graphs;
- a shared vocabulary for factual and reviewed dependency edges;
- scripts that reproduce the published counts and verify source identity.

The semantic dependency graph is still being reviewed, and the Lean
formalization has not started yet.

## Repository map

```text
state-based-axioms/
├── assets/         visual assets used in the README
├── graphs/         factual graph snapshots from the fixed rules edition
├── schema/         edge-type vocabulary and validation contracts
├── metadata/       snapshot hashes and measured counts
├── scripts/        graph verification and official-source download
├── sources/        source manifest (the rules text is not redistributed)
├── docs/           method and current milestone status
└── NOTICE.md       attribution and source boundary
```

## Verify the snapshot

```bash
git clone https://github.com/ayrtonporto/state-based-axioms.git
cd state-based-axioms
node scripts/verify-published-graphs.mjs
```

The verifier checks the graph structure, declared edge types, release hashes,
published counts, and the absence of normative rules text. To independently
download and verify the fixed official source:

```bash
node scripts/fetch-source.mjs
```

## Scope

This is an active research project, not a complete formalization or a playable
Magic engine. Results refer to the fixed rules edition and will change as the
semantic model is reviewed and implemented.

No software license has been selected yet; all rights are reserved. The
Comprehensive Rules belong to their respective rights holder and are not
included in this repository. See [`NOTICE.md`](NOTICE.md).
