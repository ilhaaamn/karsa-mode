PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS tasks (
 id TEXT PRIMARY KEY, title TEXT NOT NULL, repo TEXT NOT NULL,
 base_branch TEXT, base_commit TEXT, branch TEXT, worktree TEXT UNIQUE,
 run_id TEXT NOT NULL, agent TEXT NOT NULL, status TEXT NOT NULL,
 stage TEXT DEFAULT '', detail TEXT DEFAULT '', candidate TEXT DEFAULT '',
 integration_path TEXT DEFAULT '', integration TEXT DEFAULT '', expected_base TEXT DEFAULT '', spec_version INTEGER DEFAULT 0,
 created TEXT DEFAULT CURRENT_TIMESTAMP, updated TEXT DEFAULT CURRENT_TIMESTAMP,
 queued TEXT, mode TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS events (
 event_id TEXT PRIMARY KEY, task_id TEXT NOT NULL REFERENCES tasks(id),
 run_id TEXT NOT NULL, sequence INTEGER NOT NULL, type TEXT NOT NULL,
 skill TEXT, candidate TEXT, spec_version INTEGER, payload TEXT NOT NULL,
 created TEXT DEFAULT CURRENT_TIMESTAMP, UNIQUE(task_id,run_id,sequence)
);
CREATE TABLE IF NOT EXISTS contexts(id TEXT PRIMARY KEY,token TEXT NOT NULL);

-- Membership is independent of completion status and the task event sequence.
CREATE TABLE IF NOT EXISTS archived_tasks (
 task_id TEXT PRIMARY KEY REFERENCES tasks(id)
);

-- Only explicitly managed runs may use checkout-based resolution.
CREATE TABLE IF NOT EXISTS managed_runs (
 task_id TEXT PRIMARY KEY REFERENCES tasks(id) ON DELETE CASCADE,
 run_id TEXT NOT NULL, git_common TEXT NOT NULL, git_dir TEXT NOT NULL, git_identity TEXT NOT NULL
);
