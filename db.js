const path = require("path");
const Database = require("better-sqlite3");

// tasks.db lives next to this file and is created automatically if missing
const db = new Database(path.join(__dirname, "tasks.db"));

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id    INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT    NOT NULL,
    done  BOOLEAN NOT NULL DEFAULT 0 CHECK (done IN (0, 1))
  )
`);

// Insert the example tasks only when the table is empty
const seed = db.transaction(() => {
  const { count } = db.prepare("SELECT COUNT(*) AS count FROM tasks").get();
  if (count > 0) return;

  const insert = db.prepare("INSERT INTO tasks (title, done) VALUES (?, ?)");
  insert.run("Finish your assignment", 0);
  insert.run("Go to gym", 1);
  insert.run("Call John", 0);
});

seed();

module.exports = db;
