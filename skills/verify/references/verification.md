# Project verification notes

Optional repository-local evidence map. Copy into existing test documentation or
`.karsa/verification.md`. Fill in only procedures confirmed for this project.
Do not include credentials, production endpoints or personal data.

| Claim / applicable change | Local command and working directory | Required fixture / setup | Expected observation | Limits / cleanup |
| --- | --- | --- | --- | --- |
| Example: a retry writes once | Confirm the project's named integration test first | Disposable database and queue | One durable record for the same request key; a new key creates a separate record | Mocked delivery does not establish real delivery; drain owned queues |

Record required checks from CI and repository instructions, and which checks need
a real consumer, fresh process, browser or emulator. Include negative controls for
important assertions. Recheck procedures after build or test changes. Missing or
stale notes are not failures by themselves: discover current commands and report
the gaps. Do not execute commands without checking scope and safety.
