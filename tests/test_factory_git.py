"""Run the Factory CLI in disposable repositories with real linked checkouts."""

import unittest

if __package__:
    from . import test_factory
else:
    import test_factory


class LinkedIntegration(unittest.TestCase):
    setUp = test_factory.Factory.setUp
    init_repo = test_factory.Factory.init_repo
    git = test_factory.Factory.git
    cli = test_factory.Factory.cli
    start = test_factory.Factory.start
    file = test_factory.Factory.file
    approve = test_factory.Factory.approve
    authorize_merge = test_factory.Factory.authorize_merge

    def test_linked_queue_and_retry(self):
        original = self.repo
        _, first = self.start()
        self.cli("merge", "enqueue", "--file", self.authorize_merge(first))
        first_env = self.env.copy()
        linked = self.root / "linked"
        self.git("worktree", "add", "-b", "other", linked)
        self.repo = linked
        _, second = self.start()
        self.cli("merge", "enqueue", "--file", self.authorize_merge(second))
        error = self.cli("merge", "prepare", fail=True)
        self.assertIn("Wait for", error["error"])
        self.cli("task", "cancel")

        self.repo, self.env = original, first_env
        old = self.cli("merge", "prepare")["integration"]
        self.git("commit", "--allow-empty", "-m", "moved base")
        self.cli("merge", "promote", "--file", self.approve(old), fail=True)
        self.cli("merge", "enqueue", "--file", self.approve(first))
        new = self.cli("merge", "prepare")["integration"]
        self.assertNotEqual(new, old)
        self.cli("merge", "promote", "--file", self.approve(new))
        self.assertEqual(self.git("rev-parse", "HEAD"), new)
