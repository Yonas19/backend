const { Pool } = require("pg");

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set. Copy .env.example to .env");
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
// Without this, a database restart would crash the app through an idle connection
pool.on("error", (error) => console.error("Postgres connection lost:", error.message));

// Ids outside the INTEGER range cannot exist, so don't send them to Postgres
const isValidId = (id) => Number.isInteger(id) && id > 0 && id <= 2147483647;

module.exports = {
  async findAll() {
    const { rows } = await pool.query("SELECT id, title, done FROM tasks ORDER BY id");
    return rows;
  },
  async findById(id) {
    if (!isValidId(id)) return undefined;
    const { rows } = await pool.query("SELECT id, title, done FROM tasks WHERE id = $1", [id]);
    return rows[0];
  },
  async create(title) {
    const { rows } = await pool.query(
      "INSERT INTO tasks (title) VALUES ($1) RETURNING id, title, done",
      [title],
    );
    return rows[0];
  },
  async update(id, { title, done }) {
    if (!isValidId(id)) return undefined;
    const { rows } = await pool.query(
      "UPDATE tasks SET title = $1, done = $2 WHERE id = $3 RETURNING id, title, done",
      [title, done, id],
    );
    return rows[0];
  },
  async remove(id) {
    if (!isValidId(id)) return false;
    const { rowCount } = await pool.query("DELETE FROM tasks WHERE id = $1", [id]);
    return rowCount > 0;
  },
};
