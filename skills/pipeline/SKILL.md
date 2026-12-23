---
name: pipeline
description: >-
  Design, repair or harden continuous integration and deployment automation. Use when checks fail only in CI, builds are inconsistent, an unsafe trigger can publish artifacts, or deployment jobs need reliable gates.
  Trace event permissions, job dependencies, caches, credentials and artifact promotion. Exercise the successful path and a failing prerequisite in a safe environment.
  Deliver pipeline changes and evidence about which jobs run, skip or block. Leave live rollout decisions to release.
---

# Make automation failures visible

Own pipeline execution and permissions. Product-specific rules and rollout decisions stay with their respective owners.

**Start with** existing automation, trusted triggers, local commands, artifacts and target environments.

## Procedure

1. Trace each event to the jobs and credentials it can reach. Separate untrusted contributions from privileged publishing. Restrict permissions, pin inputs and keep secrets out of logs and caches.
2. Mirror working local commands in a clean environment. Declare dependencies between jobs, key caches by relevant inputs and promote the same identified build through gates.
3. Make failures propagate, including skipped prerequisites and canceled runs. Bound retries to transient, safe operations. Serialize deployments where concurrent writers could conflict.
4. Validate configuration and exercise a successful change and a deliberately failing fixture in a safe run. Confirm downstream publication is blocked on failure and untrusted events cannot deploy.

## Decision points

- **Classify inputs.** Distinguish untrusted contribution code, trusted configuration and release identities. Check what a job can read, write and publish, including shared caches and artifacts consumed by later jobs.
- **Preserve identity.** Pass an immutable artifact identifier from the tested build to publishing. If a rebuild is necessary, establish equivalence or repeat the affected checks.
- **Rehearse exceptional states.** Evaluate failed, skipped, timed-out and canceled prerequisites. Make cleanup safe when only part of a job ran. Keep diagnostic output free of tokens.

## Worked example

A docs-only change skips the build, yet the publishing job runs after any completed workflow. Evaluate a docs change, a failed test and a passing release tag. Require both an eligible trigger and a successful build with a matching artifact. Confirm that only the last case reaches a dry-run publication step.

## Completion

**Finish with** the pipeline change, trigger and gate behavior, artifact identity and evidence from actual runs. Distinguish local validation from hosted execution. Hold privileged jobs if permissions or approval rules are unclear.
