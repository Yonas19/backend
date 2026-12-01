// HTTP layer: reads the request, calls the service, sends the response.
const { Router } = require("express");
const { TaskError } = require("../services/taskService");

function createTaskRouter(service) {
  const router = Router();

  router.get("/", async (req, res) => {
    res.json({ tasks: await service.list() });
  });
  router.get("/:id", async (req, res) => {
    res.json(await service.get(Number(req.params.id)));
  });
  router.post("/", async (req, res) => {
    res.status(201).json(await service.create(req.body ?? {}));
  });
  router.put("/:id", async (req, res) => {
    res.json(await service.update(Number(req.params.id), req.body ?? {}));
  });
  router.delete("/:id", async (req, res) => {
    await service.remove(Number(req.params.id));
    res.status(204).send();
  });

  // Express 5 forwards errors from async handlers here
  router.use((error, req, res, next) => {
    if (!(error instanceof TaskError)) return next(error);
    res.status(error.status).json({ error: error.message });
  });

  return router;
}

module.exports = createTaskRouter;
