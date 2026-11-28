# Hito 1 status

Snapshot date: 2026-11-28.

## Published now

- Fixed source manifest without source text.
- Structural containment, textual citation, textual exception, and glossary
  reference graphs.
- A source-free public snapshot verifier.
- A runtime downloader that verifies the fixed official TXT.

## Verified in the private working repository

- 3,318 ids from TXT equal 3,318 ids from the independent PDF witness.
- 739 glossary terms equal 739 terms.
- Zero kind or parent differences.
- 132 focused tests pass.
- Every stored citation edge resolves to an existing target and carries a
  locator into the fixed TXT.

## Not complete

- The canonical index remains a candidate pending human approval.
- The internal extraction code and tests still require an English/public-safety
  export before they can enter this repository.
- Vocabulary classifications are unsigned; the term-use graph is blocked.
- The reviewed semantic dependency core has not started.
- The external-corpus feasibility study has not produced data.
- No Lean package, definition, theorem, proof, or axiom exists.

The graph snapshot is a useful research artifact, not a claim that Hito 1 or the
formalization is complete.
