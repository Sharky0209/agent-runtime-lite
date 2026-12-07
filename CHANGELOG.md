# Changelog

This changelog records meaningful user-facing project updates, not synthetic activity.

## [Unreleased]

- Add opt-in `--require-completed` to `flow`, `drive` and `advance`: exit 0 only for a completed task, exit 2 for an incomplete task with its JSON result preserved, and exit 1 for command errors. Existing callers retain their default exit semantics; verify the new option from both source and an installed package.

- Add a runnable HTTP report-delivery adapter: reserve the external operation, PUT a JSON report, independently GET the stored document, confirm only an exact readback, and validate a fresh local receipt. Include a real loopback HTTP integration test and a negative readback-mismatch test, with a documented live-receiver contract. Source-only; no remote production service or new release is claimed.

- Extend runtime-owned `fileCheck` to verify regular non-JSON artifacts with `minBytes` (exclusive with `jsonFields`), compatible with optional `fresh` checks. Report observed bytes and surface undersized outputs as review blockers rather than failed drivers. Preserve JSON checks and completion gates.
- Cover direct verification, recheck-on-completion, automatic flow progression, invalid size contracts and installed-package consumer execution.

- Add read-only `arl flow-check` and `previewFlow()` for full manifest preflight against the same per-job submission contract used in execution. Report create/reuse decisions without state writes or child launches.
- Preflight all steps before `arl flow` registers any task, so invalid later options and existing job-key conflicts do not leave partial imports; cover new and existing workspaces with CLI regressions.

## [0.2.0-beta.3] - Candidate, not published

This candidate packages the new integration work from PR #28. It is intentionally distinct from the already published beta.2 archive; package version alone does not mean a GitHub Release or npm registry publication exists.


- Expose a read-only `nextAction` per job in `plan`, giving users an explicit next step across queued, executing, verification, uncertain-operation and failed states.
- Supply `ARL_ROOT`, `ARL_TASK_ID`, `ARL_JOB_ID`, and `ARL_ATTEMPT_ID` to launched child commands for direct operation registration and integration without manually threading job IDs.
- Add opt-in `fileCheck.fresh` to reject unchanged matching artifacts from previous attempts at both verification and final completion; preserve old content-only contracts by default.
- Include a runnable local-receiver operation integration example, usage guide, and explicit stale/fresh and installed-package regressions. The example does not claim remote delivery.


- Add bounded evidence-driven job progression (`advance` / `drive`) and declarative JSON manifest entrypoint (`flow`) with stable-key rerun/recovery. Only automatically confirm jobs whose local file checks pass without extra caller gates; return actionable pending-review states for all others.
- Include an actual two-stage JSON workflow example, cross-process single-call execution tests and installed-package smoke coverage. No new npm package, background daemon or remote outcome verifier is implied.

- Add an optional runtime-owned local JSON output check: actual field readback, a non-manually-passable file gate, and a second readback immediately before completion. Report local verification separately from caller attestation; allow both together without changing legacy/default jobs.
- Cover real file output, malformed/missing/mismatched results, after-check file mutation, downstream job gating and installed CLI verification. Not a claim of remote-service verification or a published package.

- Add explicit same-task Job dependencies, read-only readiness planning and one-shot `run-ready` scheduling after completed predecessors; preserve evidence gates, resource reservations and the existing completion contract.
- Add real two-step cross-CLI acceptance tests and installed-package workflow smoke coverage; no background scheduler or new release implied.

- Preserve the first recorded settlement evidence and timestamp when an external operation is confirmed or aborted more than once; matching retries return the original result without rewriting the audit trail.
- Make npm publication opt-in and beta-tagged, with a safe validate-only default, explicit package file audit and post-publish version readback.
- Update GitHub Actions to newer Node.js 24-based action runtimes and disable unnecessary package manager caching; retain Node.js 20/22 compatibility checks.
- Add documented one-time npm account bootstrap and subsequent OIDC trusted publishing instructions; no registry package or new release is implied.

## [0.2.0-beta.2] - 2026-10-26

- Add a real `arl demo` to the installed CLI: an isolated, no-clone first-run experience with a detached report-writing child, separate CLI readback, rejected premature completion, caller evidence, and cleanup after success.
- Include a packaged-consumer regression that executes the demo and verify it in Windows, Linux and macOS CI. No change to completion policy or existing workspace state.

## [0.2.0-beta.1] - 2026-10-26

- **Breaking (new jobs only):** default completion mode is now `attested`; a caller must supply evidence for custom gates, or the mandatory `caller_attestation` when none were configured.
- Add explicit `completionMode: 'exit_only'` / `--completion-mode exit_only` for intentional, clearly labeled exit-code-only jobs; this mode cannot take additional gates.
- Record completion basis (`caller_attested`, `process_exit_only` or explicit legacy basis), prevent bypass when a mandatory gate is missing, and reject idempotency reuse across incompatible contracts.
- Preserve the exact completion requirements of already-persisted v0.1.x jobs without silently rewriting their gates. Add a migration guide and real CLI/file readback, failure, retry and legacy tests.

- Clarify that v0.1.4 does not require an external readback gate by default; caller-submitted evidence is not independently verified.

- Replace generated community-post drafts with a fact-checked, human-authored outreach checklist and a seven-day evidence-based independent trial plan.

## [0.1.4] - 2026-10-26

- Add a read-only, privacy-preserving `arl doctor` for aggregate workspace diagnostics and safe public bug reporting.
- Treat permission-denied process probes as potentially live, preventing unsafe duplicate execution.
- Verify minimum-supported Node.js 20 on Linux in CI alongside the existing Node.js 22 platform matrix.

## [0.1.3] - 2026-10-26

- Stabilize the explicit-retry regression by waiting for worker and child exit before retry; production safety checks remain unchanged.

- Add a real child-spawn/worker-crash fault-injection regression at the exact spawn-before-PID-write boundary, validating no automatic replay and retained resource ownership.

- Block stale worker/launcher PID sightings when persisted heartbeats have expired, retaining resource ownership and requiring operator review.
- Add recovery regression tests using a simulated reused PID and a real terminated worker with an unresolved operation.

- Persist child dispatch intent before process spawn and block uncertain crash-window recovery instead of potentially starting a duplicate child.
- Retain resource ownership until an operator reconciles the unknown dispatch and explicitly retries; add focused regression coverage.

- Treat a reached command deadline as a failure even if the child handles the termination signal and exits successfully; escalate termination if a POSIX child ignores the signal.
- Retain reserved resources when a recovered orphan child remains alive, even after an external operation is reconciled.
- Add focused regressions for deadline handling, resource ownership, and termination behavior.
- Restrict the one-time npm publish workflow to the v0.1.2 release tag, test the checked-out package, and stop on registry errors other than a missing version.

## [0.1.2] - 2026-10-21

- Add tested offline tarball installation and separate consumer CLI smoke test.
- Introduce `--command-file`, `--gate`, `--help`, and `--version` CLI conveniences.
- Add a real CLI caller/session handoff demo that enforces a readback gate.
- Add PowerShell and Bash package-install quickstarts verified by cross-platform CI.
- Publish an adoption/feedback guide with no invented user or integration claims.

## [0.1.1] - 2026-10-21

- Establish public contribution, security, issue triage, and maintenance guidelines.
- Add a preview release and adoption-evidence roadmap.
- Add cross-platform regression cases for missing executables and process timeouts (15 tests).
- Restrict CI workflow permissions to read-only repository contents.

## [0.1.0] - 2026-10-21

- Initial public preview with durable control tasks, runtime jobs, and attempt history.
- Detached Node.js command execution with persistent local state.
- Idempotent task/job acceptance and named resource reservations.
- External operation reconciliation and evidence-based completion gates.
- CLI, isolated integration tests, examples, and MIT license.
- GitHub Actions matrix validated on Windows, Linux, and macOS.

[0.1.0]: https://github.com/Sharky0209/agent-runtime-lite/releases/tag/v0.1.0
