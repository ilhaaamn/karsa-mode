---
name: secure
description: Evaluate defensive controls for a scoped change involving identities, permissions, untrusted input, dependencies or sensitive data.
---

# Follow trust across one boundary

Assess protection of assets in authorized code and isolated fixtures. Exclude live probing and access outside the agreed scope.

**Start with** assets, permitted actors and operations, trust boundaries, relevant code and dependency versions.

1. Trace input to its privileged effect and response. Identify where identity is established and where resource ownership, tenant scope and action permissions are enforced.
2. Inspect validation at the receiving boundary, safe handling of stored values, secret sources, and disclosure through errors, caches and logs. Check resolved dependencies against applicable advisories and actual usage.
3. Use existing defensive tests or synthetic fixtures to compare allowed, denied and malformed cases. Confirm denied operations leave state unchanged. Keep real credentials and personal data out of evidence.
4. Separate verified exposure from a missing test or theoretical risk. Prioritize by reachable impact and propose the narrowest control plus a regression check.

**Finish with** a scoped list of affected assets, evidence, severity, remediation and untested assumptions. If real secrets or active exposure appear, stop handling the material and alert the authorized owner through the agreed process.
