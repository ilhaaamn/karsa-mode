---
name: pipeline
description: >-
  Design, repair or harden continuous integration and deployment automation. Use when checks fail only in CI, builds are inconsistent, an unsafe trigger can publish artifacts, or deployment jobs need reliable gates.
  Map events to jobs, effective permissions, caches and publishable artifacts. Check which downstream jobs can run when a prerequisite fails, skips, times out or is canceled, then verify both a trusted release and an untrusted contribution using safe runs.
  Deliver pipeline changes and evidence about which jobs run, skip or block. Leave live rollout decisions to release.
---

# Make automation failures visible

Own pipeline execution and permissions. Product-specific rules and rollout decisions stay with their respective owners.

**Start with** existing automation, trusted triggers, local commands, artifacts and target environments.

## Procedure

1. **Reconstruct execution.** Read workflow definitions, referenced scripts, reusable jobs and repository settings available to you. Trace each relevant event through filters, conditions, dependencies and target environments. Identify the first divergence from the local command for CI-only failures.

2. **Map trust and permissions.** For each job record who controls its inputs, which credentials or write permissions it receives and which artifacts it produces. Separate validation of untrusted changes from privileged publishing. Restrict access to the smallest required scope.

3. **Reproduce the build.** Use a clean workspace with the intended runtime, locked dependencies, configuration and working directory. Confirm the command finds the expected tests. Compare cold and restored caches. Avoid storing secrets or treating cached output as verified input.

4. **Define job dependencies.** Order checks so an actual failure blocks publication. Specify how optional, skipped or canceled prerequisites affect each downstream condition. Set bounded timeouts and retry only idempotent operations with known outcomes.

5. **Bind the artifact.** Identify the output of the reviewed build using its immutable identifier and revision. Ensure promotion uses that exact artifact. Prevent competing jobs from overwriting the same deployment target.

6. **Exercise the matrix.** Validate configuration, then use safe fixtures or a nonpublishing environment. Check a passing eligible event, a required failure, an ineligible contribution and a skipped prerequisite. Record expected and actual job states and permissions.

7. **Verify the actual gate.** Inspect final job conclusions and downstream run history. Confirm the required check is enforced for the intended branch where access allows. Distinguish syntax validation, local execution and provider-observed behavior.

## Decision points

- **Classify inputs.** Distinguish untrusted contribution code, trusted configuration and release identities. Check what a job can read, write and publish, including shared caches and artifacts consumed by later jobs.
- **Preserve identity.** Pass an immutable artifact identifier from the tested build to publishing. If a rebuild is necessary, establish equivalence or repeat the affected checks.
- **Rehearse exceptional states.** Evaluate failed, skipped, timed-out and canceled prerequisites. Make cleanup safe when only part of a job ran. Keep diagnostic output free of tokens.

## Red flags

- **An always-run cleanup path can also publish.** Separate cleanup from publication and require explicit success and eligibility for the latter.
- **An untrusted job can supply executable output to a privileged job.** Separate trust domains and verify artifact origin before consumption.
- **An empty required test selection still succeeds.** Fail the required job on empty discovery and verify intentional optional skips independently.
- **The release rebuilds a different revision.** Hold publication and match the artifact to the candidate that passed.

## Worked example

A docs-only change skips the build, yet the publishing job runs after any completed workflow. Evaluate a docs change, a failed test and a passing release tag. Require both an eligible trigger and a successful build with a matching artifact. Confirm that only the last case reaches a dry-run publication step.

## Completion

**Finish with** the pipeline change, trigger and gate behavior, artifact identity and evidence from actual runs. Distinguish local validation from hosted execution. Hold privileged jobs if permissions or approval rules are unclear.

## Verification checklist

- [ ] Triggers, filters and permissions match the intended contributor and release paths.
- [ ] The clean build and normal test entry point ran with expected test selection.
- [ ] Required failures, skipped prerequisites and untrusted inputs cannot publish.
- [ ] The promoted artifact is attributable to the reviewed and tested revision.
- [ ] Timeout, retry and concurrency behavior are safe for the side effects involved.
- [ ] Hosted behavior and remaining settings that could not be inspected are distinguished.
