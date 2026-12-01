const express = require("express");
const db = require("./db");
const app = express();
const port = 3009;

const swaggerUi = require("swagger-ui-express");
const swaggerDocument = require("./openapi.json");
app.use(express.json());

// SQLite stores booleans as 0/1; the API keeps returning true/false
const toTask = (row) => ({ ...row, done: Boolean(row.done) });
const findTask = (id) => {
  const row = db.prepare("SELECT id, title, done FROM tasks WHERE id = ?").get(id);
  return row && toTask(row);
};

app.get("/", (req, res) => {
  res.json({
    name: "Task API",
    version: "1.0",
    endpoints: ["/tasks"],
  });
});
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/tasks", (req, res) => {
  const rows = db.prepare("SELECT id, title, done FROM tasks ORDER BY id").all();
  res.json({ tasks: rows.map(toTask) });
});

app.get("/tasks/:id", (req, res) => {
  const id = Number(req.params.id);

  const task = findTask(id);

  if (!task) {
    return res.status(404).json({
      error: `Task ${id} not found`,
    });
  }
  res.json(task);
});

app.post("/tasks", (req, res) => {
  const { title } = req.body ?? {};

  if (typeof title !== "string" || title.trim() === "") {
    return res.status(400).json({
      error: "Title is required",
    });
  }

  const result = db
    .prepare("INSERT INTO tasks (title, done) VALUES (?, 0)")
    .run(title.trim());

  return res.status(201).json(findTask(result.lastInsertRowid));
});

app.put("/tasks/:id", (req, res) => {
  const id = Number(req.params.id);

  const task = findTask(id);

  if (!task) {
    return res.status(404).json({
      error: `Task ${id} not found`,
    });
  }

  const { title, done } = req.body ?? {};

  if (title === undefined && done === undefined) {
    return res.status(400).json({
      error: "Provide title or done",
    });
  }

  if (
    title !== undefined &&
    (typeof title !== "string" || title.trim() === "")
  ) {
    return res.status(400).json({
      error: "Title must be a non-empty string",
    });
  }

  if (done !== undefined && typeof done !== "boolean") {
    return res.status(400).json({
      error: "Done must be true or false",
    });
  }

  const newTitle = title !== undefined ? title.trim() : task.title;
  const newDone = done !== undefined ? done : task.done;

  db.prepare("UPDATE tasks SET title = ?, done = ? WHERE id = ?").run(
    newTitle,
    newDone ? 1 : 0,
    id,
  );

  return res.status(200).json(findTask(id));
});

app.delete("/tasks/:id", (req, res) => {
  const id = Number(req.params.id);

  const result = db.prepare("DELETE FROM tasks WHERE id = ?").run(id);

  if (result.changes === 0) {
    return res.status(404).json({
      error: `Task ${id} not found`,
    });
  }

  return res.status(204).send();
});

app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.listen(port, () => {
  console.log(`server is running on port ${port}`);
});
