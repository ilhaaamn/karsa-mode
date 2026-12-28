---
name: pipeline
description: >-
  Use to design or repair CI/CD when tests fail only in CI, a build differs across jobs, an untrusted PR could publish or required checks are bypassed on skip, failure or cancellation.
  Map triggers, permissions, dependencies, caches and artifacts; verify safe trusted and untrusted paths and report gate behavior.
  Use enforce to design the underlying quality rule, release to decide rollout of a specific artifact or git-workflow for source-control operations.
---

# Prove what the pipeline permits

A green run tells you that the provider accepted a particular sequence of job outcomes. The decision you need may be narrower. Did the right tests run against the right revision? Could a documentation change publish an old artifact? Can two release attempts overwrite one another? Answer those questions by following events, authority and artifacts through the jobs.

Treat the pipeline as software. Give it representative inputs, observe actual decisions at each boundary and demonstrate that a bad prerequisite prevents the prohibited effect.

For GitHub operations, follow the [GitHub adapter](../../adapters/github.md) before accessing the remote.

## When to use

- “The branch is green even when no tests were selected.” Follow the failing or empty selection through wrappers, job conclusions and the required check.
- “A pull request from a contributor should build without access to publishing.” Separate validation and publication capabilities and inspect the permissions each path actually receives.
- “Promote the artifact we've already tested.” Locate its identity at build, test and deployment and prevent another build from taking its place.
- “This only fails in the hosted runner.” Compare the environment and invocation before changing application logic.

## When to skip

A deterministic rule inside a test suite belongs to `enforce` until the question becomes where it runs and whether failure reaches CI. A failure inside the application with an already-reproducible local case belongs to `debug`. Use `release` when the question is whether to expose a build to users. A pipeline change can make a release possible without authorizing one.

**Start with** existing automation, trusted triggers, local commands, artifacts and target environments.

## Determine the safe test surface

Read the provider's configuration and the repository's event filters before creating a branch, tag or test run. A synthetic release event in a local evaluator has different consequences from a real tag pushed to a remote.

Use the repository's established validation mechanism. Prefer a non-publishing test target or inert destination that records the intended action. If configuration is evaluated remotely and that access is unavailable, describe the event cases the change must pass and report the subset tested locally. Never use real credentials to demonstrate a denied path.

```mermaid
flowchart TD
    A["Trace execution and permissions"] --> B["Reproduce the build"] --> C["Map jobs and artifact identity"] --> D["Exercise the event matrix"] --> E["Check the real gate"]
```

## Procedure

### 1. Reconstruct execution

Read workflow definitions, referenced scripts, reusable jobs and repository settings available to you. Trace each relevant event through filters, conditions, dependencies and target environments. Identify the first divergence from the local command for CI-only failures.

Start with a specific run identifier and the exact revision that supplied its configuration. Expand referenced actions and child workflows far enough to see the commands executed. A visible top-level test job may be a dispatcher whose children do all the work.

Build a trace for one success and one problem run.

```text
Event       contribution update, changed paths include one package
Revision    candidate commit plus the actual checked-out merge result
Selection   package filter includes viewer, excludes shared utilities
Execution   viewer jobs run on two targets
Conclusion  aggregate result and reason each omitted job was skipped
Effect      preview artifact only, no release destination
```

If a job never appeared, investigate event filters and generation of the job list before changing the test command.

### 2. Map trust and permissions

For each job record who controls its inputs, which credentials or write permissions it receives and which artifacts it produces. Separate validation of untrusted changes from privileged publishing. Restrict access to the smallest required scope.

Trace authority across jobs, including reusable workflows, uploaded files, caches, intermediate manifests and checkout credentials. A later trusted job can inherit risk from data it treats as executable instructions.

Identify which party controls the workflow definition and which controls checked-out code. Keep untrusted code out of privileged execution. In a trusted publishing stage, consume only the expected artifact type with a verified association to the eligible build. If permissions are inherited from settings you cannot inspect, mark them unknown.

### 3. Reproduce the build

Use a clean workspace with the intended runtime, locked dependencies, configuration and working directory. Confirm the command finds the expected tests. Compare cold and restored caches. Avoid storing secrets or treating cached output as verified input.

Capture the first useful difference between the local environment and the runner. Compare the shell, dependency resolution, architecture, locale, timezone, tool versions, checkout depth and generated assets. Use an allowlist for diagnostic output. An environment dump can expose sensitive values.

For a suspected cache issue, run once with an empty cache and once with a matching restore. Then change one input that should invalidate it. A stale result after a lockfile change is evidence about cache identity, even if the build still succeeds.

### 4. Define job dependencies

Order checks so an actual failure blocks publication. Specify how optional, skipped or canceled prerequisites affect each downstream condition. Set bounded timeouts and retry only idempotent operations with known outcomes.

Write down how the job that makes the final decision treats each prerequisite state. Provider defaults vary. Check the actual semantics used by this project, including matrix jobs, allow-failure settings and conditions evaluated after cancellation.

Distinguish a package that was legitimately outside the change from a required package whose tests disappeared. Have the selector record the reason and selected set. A publish decision that merely checks for absence of failure cannot distinguish those two cases.

### 5. Bind the artifact

Identify the output of the reviewed build using its immutable identifier and revision. Ensure promotion uses that exact artifact. Prevent competing jobs from overwriting the same deployment target.

Build once when feasible. Record a chain from the source revision and build inputs to the artifact identifier, the validation job and the consuming release job. For a matrix, include target architecture or platform so one passing target cannot satisfy another's gate.

If releases must rebuild, identify what changes during rebuild and repeat affected checks on the new result. Treat a mutable name such as “latest” as a lookup, then resolve and compare its identity before use. A mismatch is a hold, even if both builds came from the same branch.

### 6. Exercise the matrix

Validate configuration, then use safe fixtures or a nonpublishing environment. Check a passing eligible event, a required failure, an ineligible contribution and a skipped prerequisite. Record expected and actual job states and permissions.

Use an inert publication recorder and compare actual calls with the expected table. The table below assumes publication is reserved for an eligible release with all required checks successful.

| Event | Required checks | Artifact | Expected publication attempts |
| --- | --- | --- | --- |
| Untrusted contribution | Pass | Present | 0 |
| Eligible release | Pass | Matches | 1 |
| Eligible release | Required suite empty | Present | 0 |
| Eligible release | Canceled | Present | 0 |
| Eligible release | Pass | Wrong revision | 0 |
| Eligible release | Only unrelated optional job omitted | Matches | 1 |

Check the permitted path too. A pipeline with a condition that always evaluates false can pass every denial test and still be broken.

### 7. Verify the actual gate

Inspect final job conclusions and downstream run history. Confirm the required check is enforced for the intended branch where access allows. Distinguish syntax validation, local execution and provider-observed behavior.

Compare job details with what protects the target branch. A failing job that isn't required may leave merging possible. A renamed required status may leave every change waiting. If settings changes require a separate owner, identify the exact old and new check identities.

Re-run an affected case after altering a condition. Where a real hosted run could publish, first isolate the side effect or leave the hosted result pending.

## Common rationalizations

| Temptation | Check |
| --- | --- |
| “The linter accepted the file.” | Evaluate a representative event. Valid syntax cannot tell you which jobs will run. |
| “The gate already checks tests.” | Identify the specific result consumed when one matrix entry is missing. |
| “Retries are free.” | Check whether the earlier attempt already published, changed a registry or started a deployment. |
| “This only affects docs.” | Look for shared templates, build scripts and generated references touched by the same filter. |

## Red flags

- **An always-run cleanup path can also publish.** Separate cleanup from publication and require explicit success and eligibility for the latter.
- **An untrusted job can supply executable output to a privileged job.** Separate trust domains and verify artifact origin before consumption.
- **An empty required test selection still succeeds.** Fail the required job on empty discovery and verify intentional optional skips independently.
- **The release rebuilds a different revision.** Hold publication and match the artifact to the candidate that passed.
- **A failed child job is hidden by a successful wrapper.** Run a deliberate failure in isolation and trace the status at every boundary.
- **The local dry run cannot model permissions.** Keep the privilege claim unverified until the provider's effective permissions are available.

## Worked example

A repository publishes a package for each eligible release. A recent optimization added path filters. A release job appears green within seconds even though no package tests are visible. The team suspects the cache.

**First comparison.** In a disposable runner, change only the package's own source. Both the cold and warm paths select the package and run 48 tests. Now change only a shared formatter imported by the package. Both runs select zero packages. The cache hypothesis fails to explain the selection.

**Follow the decision.** The aggregate check reports success for an empty list. The publishing job is configured to use the most recently completed build for the branch. With publication replaced by a recorder, the candidate revision R9 attempts to promote R8's output.

**Reject the first proposed fix.** Requiring a nonempty selection on every event would also fail valid documentation-only contributions. Instead, distinguish an explicitly ineligible event from an eligible release with no validated package. Include shared dependencies in selection and require an artifact tied to the current eligible run.

**Illustrative evidence after the change**

```text
Shared formatter, eligible R9     package selected, 48 tests, recorder receives R9
Docs contribution                 explicit skip, recorder empty
Eligible R9 with zero tests        required gate fails, recorder empty
Eligible R9 given R8 artifact      identity mismatch, recorder empty
Untrusted contribution             tests run, no publish permissions requested
```

**What to report**

> The path filter missed changes to the formatter. The aggregate check then accepted an empty selection and the publisher picked an older build. The isolated runner now selects the dependent package and rejects empty required suites and mismatched artifacts. Documentation-only contributions can still skip the package.
>
> These results cover local event simulations. Hosted branch protection and effective token permissions still need a provider-side check. Nothing was published.

## Stop and hand off

**Finish with** the pipeline change, trigger and gate behavior, artifact identity and evidence from actual runs. Distinguish local validation from hosted execution. Hold privileged jobs if permissions or approval rules are unclear.

Stop at the highest level demonstrated. A provider-side run is still pending if all you exercised was a local evaluator. Give `release` the artifact identifier, qualifying run and untested production assumptions. If failures remain intermittent, pass the runner image, exact command, cache conditions and first divergent output to `debug`.

Consult the [project adapters](../../adapters/README.md) when comparing local commands with CI.

## Verification checklist

- [ ] Triggers, filters and permissions match the intended contributor and release paths.
- [ ] The clean build and normal test entry point ran with expected test selection.
- [ ] Required failures, skipped prerequisites and untrusted inputs cannot publish.
- [ ] The promoted artifact is attributable to the reviewed and tested revision.
- [ ] Timeout, retry and concurrency behavior are safe for the side effects involved.
- [ ] Hosted behavior and remaining settings that could not be inspected are distinguished.
- [ ] An eligible success reached a safe publication substitute while prohibited cases produced no attempt.
- [ ] Required status names and branch settings were inspected or assigned an explicit follow-up.
