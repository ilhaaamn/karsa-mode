---
name: pipeline
description: Build or repair automated build, test and deployment pipelines when job dependencies or gates need changing.
---

# Make automation failures visible

Own pipeline execution and permissions. Product-specific rules and rollout decisions stay with their respective owners.

**Start with** existing automation, trusted triggers, local commands, artifacts and target environments.

1. Trace each event to the jobs and credentials it can reach. Separate untrusted contributions from privileged publishing. Restrict permissions, pin inputs and keep secrets out of logs and caches.
2. Mirror working local commands in a clean environment. Declare dependencies between jobs, key caches by relevant inputs and promote the same identified build through gates.
3. Make failures propagate, including skipped prerequisites and canceled runs. Bound retries to transient, safe operations. Serialize deployments where concurrent writers could conflict.
4. Validate configuration and exercise a successful change and a deliberately failing fixture in a safe run. Confirm downstream publication is blocked on failure and untrusted events cannot deploy.

**Finish with** the pipeline change, trigger and gate behavior, artifact identity and evidence from actual runs. Distinguish local validation from hosted execution. Hold privileged jobs if permissions or approval rules are unclear.
