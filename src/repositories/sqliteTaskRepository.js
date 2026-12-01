const db = require("../../db");

// SQLite stores booleans as 0/1; the repository returns true/false
const toTask = (row) => row && { ...row, done: Boolean(row.done) };

const findById = async (id) =>
  toTask(db.prepare("SELECT id, title, done FROM tasks WHERE id = ?").get(id));

module.exports = {
  findById,
  async findAll() {
    return db.prepare("SELECT id, title, done FROM tasks ORDER BY id").all().map(toTask);
  },
  async create(title) {
    const result = db.prepare("INSERT INTO tasks (title, done) VALUES (?, 0)").run(title);
    return findById(result.lastInsertRowid);
  },
  async update(id, { title, done }) {
    db.prepare("UPDATE tasks SET title = ?, done = ? WHERE id = ?").run(title, done ? 1 : 0, id);
    return findById(id);
  },
  async remove(id) {
    return db.prepare("DELETE FROM tasks WHERE id = ?").run(id).changes > 0;
  },
};
