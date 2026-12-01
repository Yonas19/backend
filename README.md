# Task API

A simple REST API built with Node.js and Express for managing tasks.

The project demonstrates a complete CRUD API with input validation, HTTP status codes, SQLite data storage, and interactive Swagger/OpenAPI documentation.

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

* Node.js
* Express.js
* SQLite (`better-sqlite3`)
* Swagger UI
* OpenAPI 3.0

## Installation

Clone the repository and install the dependencies:

```bash
git clone https://github.com/Yonas19/backend.git
cd backend
npm install
```

## Run the API

```bash
npm start
```

The database and the `tasks` table are created automatically on the first run. No database server or manual setup is needed.

The server runs at:

```text
http://localhost:3009
```

Swagger documentation is available at:

```text
http://localhost:3009/docs
```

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

## Data Storage

Tasks are stored in SQLite, so they survive server restarts.

### Why SQLite

* No separate database server to install or configure
* The whole database is a single file
* Uses standard SQL, which makes a later move to PostgreSQL or MySQL easier

### Database file

The database is stored in `tasks.db` in the project root, next to `server.js`. It is listed in `.gitignore`, so each clone creates its own.

| Column  | Type    | Notes                                  |
| ------- | ------- | -------------------------------------- |
| `id`    | INTEGER | Primary key, auto-increment            |
| `title` | TEXT    | Required                               |
| `done`  | BOOLEAN | Stored as `0`/`1`, returned as boolean |

Three example tasks are inserted when the server starts and the table is empty. To reset the data, stop the server, delete `tasks.db`, and start it again.

### Database viewer

The `tasks` table in DB Browser for SQLite:

![tasks table in DB Browser for SQLite](images/database.png)

### Example SQL query

```sql
SELECT * FROM tasks WHERE done = 1;
```

Result on a freshly created database:

| id | title     | done |
| -- | --------- | ---- |
| 2  | Go to gym | 1    |

More queries are in [`queries.sql`](queries.sql). After changing data in DB Browser, click **Write Changes** so the API sees it.
