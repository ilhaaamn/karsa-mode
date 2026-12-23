---
name: secure
description: >-
  Review how a scoped change protects identities, permissions, secrets and sensitive data. Use for new trust boundaries, user-controlled input, changes to access rules, dependency updates or output that may expose private fields.
  Build an actor, resource and action matrix for the authorized change. Use synthetic allow and deny cases to check ownership, validation, unchanged state and sensitive output. Verify dependency warnings against resolved versions and relevant features.
  Report evidence-backed findings with affected assets, impact, remediation and coverage gaps. Stay within authorized code and test environments.
---

# Follow trust across one boundary

Assess protection of assets in authorized code and isolated fixtures. Exclude live probing and access outside the agreed scope.

**Start with** assets, permitted actors and operations, trust boundaries, relevant code and dependency versions.

## Procedure

1. **Bound the assessment.** Identify the approved code, protected assets, intended actors, applicable policy and available local test environment. Separate expected access from actual behavior. Keep live services and real credentials outside the exercise.

2. **List allowed and denied cases.** For each sensitive action record the actor, tenant or owner, target record, expected response and permitted side effects. Include a valid owner, a different owner and a missing or expired identity where applicable.

3. **Trace the control path.** Follow identity establishment, permission checks, validation of untrusted fields and resource selection to the state change. Check that alternate entry points and queued work preserve the required identity and scope.

4. **Review information handling.** Identify where secrets enter, how sensitive values travel and which fields leave through responses, errors, telemetry, caches and exports. Check whether copies have the same access and retention constraints.

5. **Confirm dependency context.** For affected libraries record the resolved version, advisory applicability, enabled feature and deployment path. Distinguish a confirmed exposure from an advisory that needs investigation.

6. **Run defensive checks.** Use approved test fixtures and artificial markers. Compare allowed and denied outcomes through the same supported interface. Inspect persisted state, queued work and sanitized outputs after rejection.

7. **Report actionable findings.** Rank by reachable impact, affected population and evidence quality. For each issue identify the missing control, expected safe behavior and a regression check. Report missing environments or policy decisions separately.

## Decision points

- **Distinguish identity from permission.** A recognized user may still lack rights to this action on this record. Check alternate paths such as background jobs and exports against the same ownership rule.
- **Check secondary copies.** Examine error payloads, log fields, metrics labels, cache scope and retained artifacts. Use artificial markers to detect an unwanted copy without handling real secrets.
- **Qualify dependency findings.** Confirm the resolved version, advisory conditions, enabled feature and relevant code path. Record uncertainty if a scanner warning cannot be linked to this deployment.

## Red flags

- **Real credentials or private records appear.** Stop handling that material. Keep it out of transcripts and reports and follow the authorized incident process.
- **A UI restriction is the only demonstrated control.** Inspect the authoritative operation's permission checks and run its existing denial tests.
- **The response denies access but a side effect remains.** Record the state change using synthetic evidence and prioritize correcting the control before the effect.
- **A scanner result lacks version or feature context.** Confirm applicability before declaring exposure.

## Worked example

For an invoice download change, prepare two synthetic accounts with separate records. Confirm the owning account can read its own fixture and the project's denial case exposes no invoice contents. Check that rejected access produces neither an export nor sensitive log fields. State explicitly if a mocked identity prevents evaluating the real authentication integration.

## Completion

**Finish with** a scoped list of affected assets, evidence, severity, remediation and untested assumptions. If real secrets or active exposure appear, stop handling the material and alert the authorized owner through the agreed process.

## Verification checklist

- [ ] The reviewed scope, protected assets and policy source are identified.
- [ ] Allowed and denied fixtures cover relevant actor and ownership differences.
- [ ] Denied or malformed operations preserve the required state and confidentiality.
- [ ] Secondary outputs and affected dependency versions were checked or marked untested.
- [ ] Each finding distinguishes verified impact from uncertainty and includes a safe regression check.
- [ ] Evidence contains no private data, live tokens or secret values.
