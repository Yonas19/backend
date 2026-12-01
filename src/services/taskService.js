// Business rules. Knows nothing about HTTP routing or which database is used.
class TaskError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const isBlank = (value) => typeof value !== "string" || value.trim() === "";
const notFound = (id) => new TaskError(404, `Task ${id} not found`);

function createTaskService(repository) {
  const get = async (id) => {
    const task = await repository.findById(id);
    if (!task) throw notFound(id);
    return task;
  };

  return {
    get,
    list: () => repository.findAll(),
    async create({ title }) {
      if (isBlank(title)) throw new TaskError(400, "Title is required");
      return repository.create(title.trim());
    },
    async update(id, { title, done }) {
      const task = await get(id);
      if (title === undefined && done === undefined) {
        throw new TaskError(400, "Provide title or done");
      }
      if (title !== undefined && isBlank(title)) {
        throw new TaskError(400, "Title must be a non-empty string");
      }
      if (done !== undefined && typeof done !== "boolean") {
        throw new TaskError(400, "Done must be true or false");
      }
      const updated = await repository.update(id, {
        title: title !== undefined ? title.trim() : task.title,
        done: done !== undefined ? done : task.done,
      });
      if (!updated) throw notFound(id);
      return updated;
    },
    async remove(id) {
      if (!(await repository.remove(id))) throw notFound(id);
    },
  };
}

module.exports = { createTaskService, TaskError };
