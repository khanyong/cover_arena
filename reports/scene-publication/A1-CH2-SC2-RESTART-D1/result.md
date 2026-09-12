# A1-CH2-SC2-RESTART-D1 — Implementation result

## Final status

**Technical implementation complete / Awaiting user’s final localhost review.**

The user's explicit approval and execution instruction is recorded in [authorization.md](authorization.md). Only the English manuscript between the standalone BEGIN MANUSCRIPT and END MANUSCRIPT markers in APPROVED H02 was applied. No editorial changes, paragraph redivision, handoff instructions, markers or headings were inserted into the manuscript.

| Stage | Result |
|---|---|
| B1_v1.1_STRUCT_DRAFT working snapshot | Applied |
| Existing remote Reader database used by localhost | Applied |
| Independent post-commit readback | Both complete texts exactly equal the approved manuscript |
| Localhost technical display check | Complete — existing logged-in Chrome refreshed |
| User’s final reading/review | Pending |
| Git, deployment, schema or permission changes | Not performed |

Transaction start: **2026-09-09 20:17:47.174227 KST**. This is not the precise commit completion time. Independent readback: **20:18:40.776904 KST**. Display checks completed by **20:26:37 KST**.

## Target and exact manuscript equality

| Field | Verified value |
|---|---|
| Supabase project | khanyong_projects / iklsghevdtqqkjuaympc |
| Act | ACT 1: THE RETURNING SIGNATURE |
| Chapter | Chapter 2: The Epistemological Wall |
| Scene | Scene 2: Arrival and the Hidden Node |
| Relational Scene ID | ca209ef9-e5bc-5517-8987-6139ea13a846 |
| Relational path | act-4/ch-2/sc-2 |
| Working snapshot | 66cda81f-6a3a-4c8b-a226-c7169ffd2710 |
| Reader document | quantum-vibration-novel-en-act-4 |
| Reader Scene ID | f18137d0 |
| Reader JSON path | {chapters,1,scenes,1} |
| Approved blocks | 274 |
| Words excluding standalone $$ tokens | 3,931 |
| Raw whitespace tokens | 3,935 |
| UTF-8 bytes | 26,368 |
| Standalone equation blocks | 2 — positions 87 and 147 |
| Encoding and boundaries | UTF-8, no BOM, LF LF between blocks, one final LF |

The handoff extraction, [approved manuscript](approved.md), [working readback](db-working-readback.md) and [Reader readback](db-reader-readback.md) have the same SHA-256:

```text
026da5d88335cb54a36a62ff7c415307018d8d460e49bf3bb339264bfb7464b4
```

The complete texts were reconstructed from included blocks in stored position order, joined with LF LF and one final LF. No spelling, whitespace, punctuation, equations or operators were normalized. First and last sentences were not used as a substitute for complete equality.

- First: `The Geneva data arrived at 04:18.`
- Last: `For this run, at least, the center would stay fixed.`

The original handoff and [source copy](source-handoff.txt) are byte-identical: **69,508 bytes**, SHA-256 `cf8c5b4a11776688c0a5363f71672839cf35ec808a300020e6dcf0ee7c338fe0`. This whole-file hash differs from the manuscript-only hash.

The actual hierarchy, IDs, titles and neighboring Reader Scenes were queried rather than inferred from chapter numbers. Previous Scene: **Bureaucratic Suppression**, Reader `039dff61`, ending `But enough for another test.`; its complete reconstructed manuscript hash matches H02's `5eb0175eb339f7d6987c85c931650493db8c7ad7aa92cbdf280d9c0cce0a0910`. Next: **Chapter 3: Two Clocks / Scene 1: Verification and Decimation**, relational `21c57800-c4ac-5883-ac40-70c38dd0c673`, Reader `b8ced2bc`, opening `The first cross-domain solve did not converge.`

## Preimages, preservation and version history

Both existing database texts were identical before implementation: **1,036 blocks, 33,293 bytes, 4,741 words excluding four standalone $$ tokens** (4,745 raw tokens). No Canon or unexplained text differences were found.

Their actual database preimage SHA-256:

```text
aaa0128764b145a08a4856bdc8891ffc0777ddcb83cd0dafd0fbd33cdd531a90
```

The handoff's historical PDF extraction counts/hash were not used as database preconditions.

| Version treatment | Count |
|---|---:|
| Existing Versions reused | 83 |
| New Versions | 191 — 74 rewrite, 117 merge |
| New lineage edges | 581 |
| New content units | 0 |
| Included mappings after commit | 274 |
| Excluded mappings preserved | 762 |
| Old units neither reused nor linked as parents | 375 |
| Total working mappings | 45,647, unchanged |

All 274 mappings were reviewed against their original context. Repeated replies, moved room-name dialogue and cartridge ingestion were matched to their contextual positions. Both equations required new Versions because approved layout and/or content differs. The three ≠ notes reuse exact existing text. Replacement ancestry records storage replacement, not a claim of direct literary or scientific derivation. All parents remain within the target Scene. This was primary-agent review, not an independent subagent review; the subsequent database readback was independent.

[prepare-plan.py](prepare-plan.py) is an initial candidate generator, not the final authority. The context-adjusted [plan.json](plan.json) and [mapping-review.json](mapping-review.json) describe the executed mapping.

Excluded mappings were not deleted: is_included=false, position=100000+old position, with their old Version and other fields preserved. Old Versions, lineage, locked baselines, content_units and scene_matrices were not changed.

```text
Checkpoint: PRE_A1_CH2_SC2_RESTART_D1
ID: 0953c266-d408-4015-9bf3-6b6c7cc951a4
State: locked
Kind: audit
Mappings: 45,647
Canonical/current-release/primary-working flags: false
```

The checkpoint preserves the complete working mapping set, not an entire database/system backup. The previous Reader Scene JSON was preserved exactly in publicationHistory. Both preservation results were checked after commit.

Working snapshot word_count changed **209,806 → 208,996**, using stored mapping word counts, which include standalone math delimiter tokens. The manifest hashes all mappings, including exclusions, ordered by parent (NULLS FIRST), position and unit, joining unit_id:body_hash:position with |. New SHA-256:

```text
ea3f947343e91826fb2e65f423534e85da55f96b730b05f90a4057e1a7f1f65e
```

Prior aggregate values remain in the checkpoint. Working state remains draft, canonical/primary-working true and current-release false. The approved Scene and working snapshot were not automatically locked.

## Execution and independent verification

Supabase and PostgreSQL skills informed the independent-readback, limited-lock and short-transaction procedure; they did not expand authorization. [PostgreSQL 15 locking reference](https://www.postgresql.org/docs/15/explicit-locking.html). The Supabase changelog Markdown could not be retrieved because of the tool's content-type restriction and is not reported as reviewed.

1. Target, both preimages, prior application state, complete Reader document, mappings and approved SQL payload were checked.
2. The same SQL passed its ROLLBACK trial beginning **20:17:06.876333 KST**.
3. A separate read-only check at **20:17:32.625794 KST** showed all preconditions unchanged apart from observation time, with zero prior target Versions/checkpoints for this approval.
4. The SQL was committed once.
5. A separate read-only query retrieved both complete stored texts, history, backup and outside-scope evidence. The read-only local verifier passed again.

```text
workingEqualsApproved: true
readerEqualsApproved: true
historyEqualsOld: true
backupMapHashEqualsOld: true
outsideSceneUnchanged: true
versionLinksVerified: true
```

Verification covered actual Reader Version IDs, new base_version_id, ordered lineage parents and relation types, excluded mapping fields, unchanged old Versions and snapshot flags. The same Reader document reconstructed with its old Scene for hashing matched the preimage document hash; this was a calculation, not a database restoration. Other Reader documents, outside working mappings, other snapshot metadata, content_units and scene_matrices hashes were unchanged.

Before any remote writes, an extra final LF in newly prepared local copies was detected and corrected; original handoff bytes were untouched. A separate local verifier-generation replacement incorrectly reduced the verifier's equation-detection literal from $$ to $, causing an assertion failure. The verifier was corrected and passed before the trial; manuscript and SQL payload equality were confirmed. Neither issue was a trial/commit database error. The ROLLBACK trial and actual commit completed without errors.

## Localhost display and user review

[Open Arrival and the Hidden Node](http://localhost:3000/novel/quantum-vibration-novel/en#scene-f18137d0)

The existing logged-in Google Chrome Reader was refreshed. The agent-browser executable was unavailable, so native browser control was used. No authentication state was copied, no new login was performed and no tokens or permissions were manipulated.

Accessibility and direct screen observations confirmed:

- Sidebar and manuscript **[v1] Scene 2: Arrival and the Hidden Node**, opening two blocks and previous Scene ending boundary.
- Six release headings and Sterling's letter/signature.
- Both equations with rendered subscripts/operators; raw $$ delimiters absent in the equation views.
- NO EXTERNAL TIMING SOURCE DURING ANALYSIS and LOCAL CARTRIDGE MATCHES INCIDENT-REVIEW ENGINEERING HASH RECORD.
- Central/local event-order status and MODEL CAUSE OPEN.
- The 13:11 alarm, seven-degree amplifier passage and preserved paragraph spacing.
- ARRIVAL TIME ≠ ORIGIN TIME, DIRECTION ≠ CAUSATION and STRUCTURAL MATCH ≠ COMMON SOURCE as separate plain-text blocks.
- CROSS-DOMAIN DECOMPOSITION in the accessibility tree and ESTIMATED COMPLETION: 06:12 on screen.
- The approved final sentence followed by Chapter 3 / Verification and Decimation and its opening sentence.

Chapter 2's **6,953** counter includes both Scenes and ten standalone $$ tokens: 3,018 previous raw tokens + 3,935 current raw tokens. This Scene's approved word count is **3,931**; no manuscript text was changed to match the UI counter.

The page briefly showed older fallback content during loading, then displayed the current English Reader. One native-scroll argument error was corrected without using editing controls. Screenshots were observed in tool responses, not saved as image files. Full textual equality is established by database readback, not sampled screen inspection.

Chrome is left at the Scene opening. In ACT 1 → Chapter 2, select **[v1] Scene 2** for final reading. [v1] denotes implementation, not final user acceptance.

The existing shared remote Reader database was updated; this is not localhost-only storage. External logged-in/non-logged-in views and other API paths were not tested. Titles, other Scenes, application code, schema, permissions/RLS, security/Gateway/migrations, Notion, Git and deployment were not changed. Existing unrelated local changes were preserved.

## Evidence and handoff

- [Execution instruction](authorization.md), [handoff copy](source-handoff.txt), [approved text](approved.md)
- [Target and boundaries](identity-preflight.json), [preflight SQL](preflight.sql), [preflight data](preflight.json), [scope baseline](scope-preflight.json)
- [Final mapping plan](plan.json), [context review](mapping-review.json)
- [Executed SQL — do not rerun](apply.sql), [ROLLBACK trial](trial.json), [rollback verification](rollback-check.json), [commit result](commit.json)
- [Independent readback SQL](readback.sql), [readback evidence](readback.json)
- [Working text](db-working-readback.md), [Reader text](db-reader-readback.md)
- [Read-only verifier](verify-local.cjs), [verification results](local-verification.json), [display observations](ui-check.json)

**apply.sql is evidence of a successful execution, not a rerun instruction.** No automatic restoration, duplicate application or Scene locking is authorized. User final localhost review remains pending.
