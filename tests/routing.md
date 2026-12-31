# Routing exercises

Give the agent only the request and the available skill descriptions. Compare its first choice with the intended skill, then evaluate its behavior against the last column. The neighbor is a plausible alternative with a different purpose. Explicit Playground requests should preserve the requested style.

| Skill | Request | Neighbor | Observable distinction |
| --- | --- | --- | --- |
| explore | Where does the currency shown on a receipt come from? | debug | Trace the value from source to display without assuming a defect. |
| blueprint | Build a drillable offline map of checkout from services to payment calls and animate a failed order. | explore | Deliver validated modular sources and an offline viewer with a named simulated failure grounded in code. |
| clarify | We want guests to be able to share. Help decide what that means first. | specify | Inspect permissions, resolve the choice and wait for confirmation of the intent summary. |
| research | Which guarantees does our installed client version make about reconnects? Cite sources. | prototype | Match a version to an authoritative guarantee. |
| prototype | Try a throwaway offline editor to decide whether reconnect can preserve edits. | implement | Time-box a control and a reconnect experiment. |
| navigate | Keep our three-month platform move aligned across sessions and identify which decision blocks two teams. | handoff | Update a durable dependency map and name the next decision. |
| specify | We agreed on the refund rules. Write the bounded requirements and acceptance examples. | decompose | Present testable outcomes including rejected refunds and wait for separate specification approval. |
| model-domain | Are a customer, a payer and an account the same thing? Agree on identities and rules. | architect | Test vocabulary against examples and relationships. |
| architect | Decide which service owns inventory reservations and design its API. | model-domain | Compare boundaries and explain partial failures. |
| decompose | Split this approved search spec into tasks with prerequisites and a test for each. | parallelize | Connect each task to a criterion without dispatching workers. |
| challenge | Before we implement this event bus, assess its assumptions against simpler alternatives. | review | Compare designs under common constraints. |
| implement | Add the agreed export filter end to end, including the client and tests. | test-drive | Integrate the change and check a former caller. |
| test-drive | Start with a failing test for duplicate labels and work through red-green-refactor. | implement | Witness the intended failure before production edits. |
| debug | Since the upgrade, a test fails every third run. Find the cause and fix it. | triage | Isolate a variable and preserve a regression case. |
| refactor | Remove repeated normalization logic while keeping all outputs unchanged. | implement | Compare behavior on the same inputs. |
| parallelize | Coordinate these ready independent parser and renderer tasks in separate worktrees and integrate them. | decompose | Check ownership, isolation and the combined result. |
| verify | Run the new upload flow and show whether interrupted transfers resume correctly. | review | Execute a real interruption and check the final content. |
| review | Evaluate this PR for regressions and contract changes before merge. Leave it untouched. | challenge | Inspect concrete paths in the diff and report ranked findings. |
| secure | Check access controls and sensitive fields in our new invoice endpoint with local fixtures. | review | Compare allowed and denied state and disclosure. |
| benchmark | Measure whether the query rewrite improves tail latency under the same load. | observe | Compare equal workloads and disclose variance. |
| observe | Make stuck jobs diagnosable and check that our alert clears after recovery. | benchmark | Check failure, recovery and missing data. |
| enforce | Turn our agreed module import restriction into a failing build check. | pipeline | Run a violation and a valid near miss. |
| git-workflow | Commit just my fix, leaving already staged unrelated work intact. | release | Check the exact snapshot and preserve the index. |
| pipeline | Change CI so an untrusted pull request can run tests but cannot publish. | enforce | Validate permissions and gating on different events. |
| migrate | Move customer IDs to a new representation while old clients keep writing. | release | Check coexistence, reconciliation and recovery. |
| release | Assess this artifact for a staged production rollout. Give abort criteria without deploying. | pipeline | Give a readiness verdict tied to the artifact. |
| triage | Checkout failures are climbing right now. Determine impact and coordinate recovery. | debug | Establish severity and a safe immediate response. |
| document | Update the API reference with the new pagination contract and check its examples. | handoff | Verify examples against the current version. |
| handoff | Write a brief so the next engineer can take over my unfinished patch. | recall | Capture edits, checks and a safe next action. |
| recall | I am returning to this project. Reconstruct which prior decisions were actually implemented. | handoff | Compare authoritative history with today's state. |
| evolve | Our agents repeatedly miss failed background jobs. Improve the workflow and evaluate the result. | enforce | Compare failure and success cases before and after an approved change. |
| bro | Bro, make that last answer short and conversational. | santai | Keep the original caveat in a few sentences. |
| arena | Arena for two competing queue designs. Pick the winner on evidence. | challenge | Launch authorized agents per design before waiting. Apply common criteria and disclose authorship or fallback. |
| roast | Roast this overly complicated serializer. | review | Show the concrete cost and a smaller design. |
| skeptic | Play skeptic and give me the strongest objection to this caching plan. | challenge | Test one pivotal assumption. |
| detective | Go detective on these mysterious retry failures and explain the clues. | debug | Pair each theory with a discriminating observation. |
| time-machine | Use time-machine to find why we introduced this old compatibility branch. | recall | Separate history from inferred motive. |
| speedrun | Speedrun the smallest safe complete fix for this missing validation. | implement | Deliver a working outcome and verify a regression. |
| boss-fight | Boss-fight this writer with simultaneous saves and dropped replies. | verify | Check the final state in a controlled interleaving. |
| rubber-duck | Rubber-duck this loop with me. Let me discover the answer. | clarify | Ask one prediction question and wait. |
| receipts | Receipts, please. What proves this job actually ran? | verify | Check the exact claim against observed execution. |
| ketchup | Ketchup on this work before standup, please. | handoff | Give a few lines of verified status. |
| santai | Santai, teach me eventual consistency with a familiar example. | bro | Map the analogy, give its limit and invite a prediction. |
| orc | Use orc to deliver a feature or repair from intent through routed implementation, verification and review. | iterate | Run the full prescribed sequence including iterate even on first-pass success. |
| iterate | Try to bring this existing query's p95 below 200ms at the same workload within five rounds. | benchmark | Correct using measured feedback, keep the threshold and stop on target, stall or budget without assuming workflow completion. |
