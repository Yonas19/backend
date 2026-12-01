-- Run these one at a time in DB Browser for SQLite (Execute SQL tab) on tasks.db.
-- Click "Write Changes" after UPDATE or DELETE so the API can see the result.

-- List every task
SELECT * FROM tasks;

-- Show only completed tasks
SELECT * FROM tasks WHERE done = 1;

-- Count all tasks
SELECT COUNT(*) FROM tasks;

-- Mark every task as completed
UPDATE tasks SET done = 1;

-- Delete all completed tasks
DELETE FROM tasks WHERE done = 1;
