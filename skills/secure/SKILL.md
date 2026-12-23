---
name: secure
description: >-
  Use when changes touch authentication, authorization, trust boundaries, sensitive fields, untrusted input, credentials or dependency exposure, such as an invoice endpoint leaking another account's data.
  Map allowed and denied actors, exercise safe fixtures and inspect persisted state and secondary copies; return evidenced defensive findings and limits.
  Use review for general code quality or verify for a specific functional acceptance claim; never infer security from ordinary happy-path tests.
---

# Follow trust across one boundary

An invoice request can return the correct denial while leaving the invoice contents in a diagnostic event. An owner can receive exactly the expected document while an unrelated recipient gets a copy. Inspect the full set of effects the policy governs, including what happens after the response leaves the handler.

**Start with** the authorized code and fixture environment, the protected resource, the actor and action, the policy source and the destinations where sensitive values may appear. Keep evidence synthetic and proportionate to the question.

## When to use

- “Check the invoice download change against our account access rules.” Compare permitted and denied cases using the project's own local identities and artificial documents.
- “Make sure the new export doesn't expose internal notes.” Follow the field from the source model to the exported artifact and any retained copies.
- “Does this dependency warning apply to our worker?” Establish the installed version, affected feature, configuration and deployment context from approved evidence.

## When to skip

Use `review` for general regressions in a patch. If the question is who should have access, take the disputed example to the policy owner. A code path can demonstrate current behavior without establishing what the organization intends to permit.

Keep the work to defensive assessment of authorized code and controlled tests. Exclude live probing, attempts to obtain credentials and access to private records. If the evidence indicates active exposure, prioritize the agreed incident process with `triage`. Preserve only the minimum non-sensitive facts needed for a responsible handoff.

```mermaid
flowchart TD
    A["Define protected outcome and access matrix"] --> B["Trace authorization and copies"] --> C["Qualify dependency warnings"] --> D["Exercise agreed cases and inspect effects"] --> E["Report supported findings"]
```

## Procedure

### 1. State the protected outcome

Identify the resource and which properties matter. Does the policy restrict reading contents, learning that a record exists, initiating an export, changing ownership or retaining a copy? Separate those decisions. An actor may have permission to view a summary and lack permission to download the full document.

Find the existing policy in requirements, approved role definitions, permission tests or service contracts. Record disagreements explicitly. The presence of a field in a response is an observation about implementation. It cannot by itself justify disclosure.

Check which code and local environments are in scope. Identify fixture dependencies that could invoke a real provider, remote queue or shared store. Use the project's isolated setup with inert delivery and synthetic data. If a dependency cannot be isolated, keep that boundary to source inspection and state what execution would still need to establish.

### 2. Build a small access matrix

Choose cases that differ in one relevant fact. Start with a valid actor and a resource they may use. Hold the action and resource constant while varying the expected relationship. Where supported, include a different owner, a member without the role and a missing or expired identity.

| Fixture actor | Record | Action | Expected effect | Permitted secondary effect |
| --- | --- | --- | --- | --- |
| Account A billing member | A1 | Download | Public invoice fields | Minimal success audit |
| Account A viewer | A1 | Download | Denial | Minimal denial audit |
| Account B billing member | A1 | Download | Denial | Minimal denial audit |
| No session | A1 | Download | Authentication required | Approved generic event |

These rows describe one example policy. Use the project's actual rules for status codes, concealment of existence, audit attributes and role inheritance. Include a positive control for the second tenant on its own resource so a broken fixture cannot make all denials look correct.

### 3. Trace the decision to the protected operation

Follow where identity is established and which trusted context carries membership and role. Identify the resource selection and the action-specific authorization. Compare the verified scope with the scope used for the final read or write. Check which input fields the operation accepts and where validation occurs.

Trace equivalent supported entry points such as a background export, scheduled report or direct service caller. If a queued action spans a permission change, determine whether policy requires authority at submission, execution or both. Document unresolved semantics before prescribing a timing rule.

For a rejection, list effects that must be absent and effects the policy requires. A denial might legitimately create an audit record while forbidding a document, queued export or business-state update. Use those distinctions to choose what to inspect.

### 4. Inventory copies and transformations

Pick a small set of artificial markers for fields with different treatment. Give public display text, internal notes and payment references different values. Inspect the response shape, error handling, generated files, caches, diagnostic events and traces that the changed code actually produces.

```text
Field             Approved destinations              Prohibited in this fixture
Display number    Owner's summary and download       Denied responses
Internal note     Restricted staff record            Download, application logs
Document bytes    Authorized file response           Metrics, generic error report
```

Look at the final representation used by the consumer. A handler may construct a narrow object while a serializer adds model attributes. A logging call may pass a safe message while attached context includes a larger object. Inspect the stored local event when available. A mock collector can establish what was emitted but leaves later transforms untested.

Check retention, access scope and deletion expectations for additional copies. Report what is known about configuration separately from what the local fixture actually exercised.

### 5. Qualify dependency warnings

When a dependency is implicated, identify the package and resolved version for the affected component. Distinguish declared ranges, locked versions, bundled artifacts and test-only dependencies. If several versions coexist, map them to their consumers.

Read the applicable advisory and project configuration using approved sources. Compare affected versions, platforms and feature conditions with the actual code path. Record the source and date for a time-sensitive assessment. If the deployment artifact is unavailable, limit the finding to the version observed locally.

A scanner match can justify follow-up without establishing that an affected feature runs here. Conversely, a clean scan cannot establish the application's permission behavior. Keep applicability, recommended maintenance and observed application effects separate.

### 6. Run the agreed cases and inspect effects

Use approved tests or disposable local fixtures. Establish that each positive control returns the intended record and reaches the real decision under examination. A denial from an uninitialized session may hide a missing check later in the operation.

For each negative case, compare the result, protected fields, stored business state, queued work and required audit event. Check completed effects after asynchronous processing has settled. Use independent reads when a cached object could mask a write. Recreate state between independent cases.

If malformed input is in scope, use documented invalid examples and inspect the established rejection path. Avoid exposing input values in the report. When tests substitute identity or storage, identify exactly which parts of the permission and persistence decisions remained real.

### 7. Report the narrowest supported finding

Rank confirmed issues by affected asset, sensitivity, population, reachability and consequence. State the violated policy, decision point, observed outcome and expected protection. Provide a focused remediation and an executable regression example using artificial markers.

Distinguish a local policy failure from a claim that real people received information. An emitted event demonstrates a copy at the observed boundary. Actual retention and readership need their own evidence. Include unresolved policy questions and deployment gaps separately.

For an assessment-only request, leave remediation as a recommendation. If a repair is also authorized, retest both the allowed use and the denial after the correction. Preserve legitimate access while removing the unwanted effect.

## Common rationalizations

| Assumption | Correction |
| --- | --- |
| “The account is signed in.” | Check the specific action and relationship to the selected record. |
| “A denial proves nothing leaked.” | Inspect the error body, audit attributes, queued work and retained output. |
| “All cross-account tests failed as expected.” | Prove both accounts can perform the permitted action on their own fixtures. |
| “The scanner lists this package.” | Determine which version and feature the relevant artifact actually uses. |

## Red flags

- **Real credentials or private records appear in evidence.** Stop handling that material, omit it from reports and follow the authorized incident process.
- **The only demonstrated control is a hidden button.** Inspect the authoritative operation and its existing permission tests.
- **A mock decides the permission result being assessed.** Exercise the real authorization rule with synthetic identities or disclose the gap.
- **A denied operation leaves an unexpected artifact.** Record the effect with synthetic evidence and locate the control that should precede it.
- **The report equates a local observation with live exposure.** Identify which delivery, retention and access conditions remain unknown.

## Worked example

> Review invoice downloads with local fixtures. Only billing members may download invoices belonging to their account. Internal notes must stay out of files and logs.

Create artificial invoices A1 and B1 with distinct display numbers and internal-note markers. Use the access matrix above and add the B member's successful download of B1. Both owners receive the correct document. The viewer and other-account member receive the agreed denial. The missing session reaches the expected authentication response. No rejected request creates a file or export job.

The initial assessment looks clean. Inspect the captured local events before closing. The normal success event includes only an action and outcome. The denial event includes a serialized invoice object with the artificial internal note. The business response and audit event have different field policies.

Check the emitter. The denial branch passes the invoice model to a generic context builder. The local collector records the extra field. The fixture substitutes session creation and the event destination, so it cannot establish who can read hosted logs or whether the production identity provider behaves identically.

An example finding follows.

> **Invoice denial events contain a restricted note.** The local collector received the synthetic note in two authenticated denial cases. The download responses omitted it and no export was created. Restrict the denial event to approved audit fields. Retain a test that checks both the required denial event and absence of the note.
>
> Billing members downloaded their own documents. The local permission rule ran with synthetic sessions. Hosted retention, log readership and external authentication were outside this check.

## Stop and hand off

**Finish with** scoped findings, evidence for allowed and denied effects, suggested corrections, regression cases and explicit limits. When no finding survives, name the controls actually observed and any destination still unchecked.

If real sensitive material or active exposure appears, stop the affected inspection. Use the approved response channel within existing authority. Keep secrets, private histories and unnecessary identifying details out of the handoff.

## Verification checklist

- [ ] The authorized scope, protected assets and policy source are identified.
- [ ] Positive controls and meaningful denial cases exercised the relevant permission decisions.
- [ ] State, downstream work and required audit effects were checked after rejection.
- [ ] Secondary copies and relevant dependency conditions were assessed or marked unverified.
- [ ] Findings distinguish demonstrated effects from possible exposure and include a defensive regression case.
- [ ] Evidence contains only approved, non-sensitive material.
