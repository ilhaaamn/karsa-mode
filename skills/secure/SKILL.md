---
name: secure
description: >-
  Review how a scoped change protects identities, permissions, secrets and sensitive data. Use for new trust boundaries, user-controlled input, changes to access rules, dependency updates or output that may expose private fields.
  Trace defensive controls from request to effect, compare allowed and denied behavior with safe fixtures, and check resolved versions and disclosure paths.
  Report evidence-backed findings with affected assets, impact, remediation and coverage gaps. Stay within authorized code and test environments.
---

# Follow trust across one boundary

Assess protection of assets in authorized code and isolated fixtures. Exclude live probing and access outside the agreed scope.

**Start with** assets, permitted actors and operations, trust boundaries, relevant code and dependency versions.

## Procedure

1. Trace input to its privileged effect and response. Identify where identity is established and where resource ownership, tenant scope and action permissions are enforced.
2. Inspect validation at the receiving boundary, safe handling of stored values, secret sources, and disclosure through errors, caches and logs. Check resolved dependencies against applicable advisories and actual usage.
3. Use existing defensive tests or synthetic fixtures to compare allowed, denied and malformed cases. Confirm denied operations leave state unchanged. Keep real credentials and personal data out of evidence.
4. Separate verified exposure from a missing test or theoretical risk. Prioritize by reachable impact and propose the narrowest control plus a regression check.

## Decision points

- **Distinguish identity from permission.** A recognized user may still lack rights to this action on this record. Check alternate paths such as background jobs and exports against the same ownership rule.
- **Check secondary copies.** Examine error payloads, log fields, metrics labels, cache scope and retained artifacts. Use artificial markers to detect an unwanted copy without handling real secrets.
- **Qualify dependency findings.** Confirm the resolved version, advisory conditions, enabled feature and relevant code path. Record uncertainty if a scanner warning cannot be linked to this deployment.

## Worked example

For an invoice download change, prepare two synthetic accounts with separate records. Confirm the owning account can read its own fixture and the project's denial case exposes no invoice contents. Check that rejected access produces neither an export nor sensitive log fields. State explicitly if a mocked identity prevents evaluating the real authentication integration.

## Completion

**Finish with** a scoped list of affected assets, evidence, severity, remediation and untested assumptions. If real secrets or active exposure appear, stop handling the material and alert the authorized owner through the agreed process.
