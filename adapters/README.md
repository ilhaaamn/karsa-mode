# Optional project adapters

An adapter translates a skill's question into commands and observations for a particular project. Use it only after confirming the project's tooling, version and local instructions. Keep the authoritative commands in the project and refer to them from the adapter. None of these choices is a global default.

## Python with unittest

For a repository that already uses standard-library test discovery, start in the documented project root and use its configured interpreter. For Karsa itself the following checks exercise the catalog and the validation failure paths.

```sh
python3 checks/validate.py
python3 -m unittest discover -s tests -p 'test_validate.py' -v
```

Read the count and test names. Empty discovery cannot establish coverage. When isolating a regression, use the closest existing test file pattern and rerun the full suite afterward. A green catalog check says nothing about how a model handles a real prompt.

## Git with a local checkout

For history questions, establish the revision and worktree first. Substitute a real tracked path for the example below.

```sh
git status --short --branch
git log --follow --oneline -- skills/verify/SKILL.md
git diff -- skills/verify/SKILL.md
git diff --cached -- skills/verify/SKILL.md
```

Compare a candidate commit to its parent before attributing behavior. The two diffs inspect different layers and omit untracked files. Check status for missing context. Redact sensitive diffs before sharing.

## Adapt to a different stack

Record the applicability signal, working directory, setup, smallest behavior check, integration check, known false positive and cleanup. For example, a mobile project may need an emulator observation after a unit run. Keep those instructions beside that project's tooling and verify them on its supported versions.
