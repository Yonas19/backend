# Task API

A simple REST API built with Node.js and Express for managing tasks.

The project demonstrates a complete CRUD API with input validation, HTTP status codes, PostgreSQL data storage, and interactive Swagger/OpenAPI documentation.

## Features

* Create tasks
* List all tasks
* Get a task by ID
* Update a task
* Delete a task
* Persistent storage: data survives server restarts
* Input validation
* Proper HTTP status codes
* Swagger UI documentation

## Technologies

* Node.js and Express
* PostgreSQL 17 (`pg`)
* Docker and Docker Compose
* Swagger UI / OpenAPI 3.0

## Run the Stack

Requires Docker.

```bash
git clone https://github.com/Yonas19/backend.git
cd backend
cp .env.example .env
docker compose up --build
```

API: `http://localhost:3009`, Swagger UI: `http://localhost:3009/docs`

`.env` holds the database credentials and connection string. It is gitignored; `.env.example` is committed.

## API Endpoints

| Method | Endpoint     | Description      | Success Status |
| ------ | ------------ | ---------------- | -------------- |
| GET    | `/`          | API information  | `200`          |
| GET    | `/health`    | Check API health | `200`          |
| GET    | `/tasks`     | Get all tasks    | `200`          |
| GET    | `/tasks/:id` | Get one task     | `200`          |
| POST   | `/tasks`     | Create a task    | `201`          |
| PUT    | `/tasks/:id` | Update a task    | `200`          |
| DELETE | `/tasks/:id` | Delete a task    | `204`          |

## Create a Task

Example request:

```bash
curl -i -X POST http://localhost:3009/tasks -H "Content-Type: application/json" -d "{\"title\":\"Buy milk\"}"
```

Example response:

```text
HTTP/1.1 201 Created
X-Powered-By: Express
Content-Type: application/json; charset=utf-8

{"id":4,"title":"Buy milk","done":false}
```

## Example Task

```json
{
  "id": 1,
  "title": "Learn Express",
  "done": false
}
```

## Validation

Creating a task without a title returns:

```text
400 Bad Request
```

Example:

```json
{
  "error": "Title is required"
}
```

Requesting a task that does not exist returns:

```text
404 Not Found
```

Example:

```json
{
  "error": "Task 99 not found"
}
```

## Swagger UI

Interactive API documentation is available at:

```text
http://localhost:3009/docs
```

Swagger allows the full CRUD API to be tested directly from the browser without using curl.

![Swagger UI](images/swagger-ui.png)

## Architecture

| Layer      | File                                         | Job                          |
| ---------- | -------------------------------------------- | ---------------------------- |
| Routes     | `src/routes/tasks.js`                        | HTTP requests and responses  |
| Service    | `src/services/taskService.js`                | Validation and rules         |
| Repository | `src/repositories/postgresTaskRepository.js` | SQL queries                  |
| Wiring     | `server.js`                                  | Chooses the repository       |

### What changed when switching to Postgres

My earlier version had routes and SQL together in `server.js`, with SQLite as storage rather than an in-memory store. I first refactored it into layers with async repository methods. That commit **did** change the route code.

The swap to Postgres came in the next commit ("Swap SQLite repository for Postgres"): routes and service were **not changed**. It added the Postgres repository and `db/init.sql`, changed one import line in `server.js`, updated dependencies and removed the SQLite files.

## Data Storage

Postgres data lives in the Docker volume `pgdata`. `db/init.sql` creates the table and three example tasks when the volume is first created. After editing it, reset with `docker compose down -v` (this deletes all data).

## Checking Persistence

1. Start the stack: `docker compose up --build -d`
2. Create a row:
   ```bash
   curl -X POST http://localhost:3009/tasks -H "Content-Type: application/json" -d '{"title":"Persistence test"}'
   ```
3. Remove both containers and start new ones (the volume is kept): `docker compose down && docker compose up -d`
4. Read the tasks: `curl http://localhost:3009/tasks`. "Persistence test" should be listed.
