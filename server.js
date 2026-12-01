// Wires the layers together. This is the only place that picks a repository.
const express = require("express");
const swaggerUi = require("swagger-ui-express");
const swaggerDocument = require("./openapi.json");
const repository = require("./src/repositories/postgresTaskRepository");
const { createTaskService } = require("./src/services/taskService");
const createTaskRouter = require("./src/routes/tasks");

const app = express();
const port = 3009;

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ name: "Task API", version: "1.0", endpoints: ["/tasks"] });
});
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/tasks", createTaskRouter(createTaskService(repository)));
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.listen(port, () => {
  console.log(`server is running on port ${port}`);
});
