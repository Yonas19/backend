-- Postgres runs this once, when the data volume is first created
CREATE TABLE IF NOT EXISTS tasks (
  id    INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title TEXT    NOT NULL,
  done  BOOLEAN NOT NULL DEFAULT FALSE
);

INSERT INTO tasks (title, done)
SELECT * FROM (VALUES
  ('Finish your assignment', FALSE),
  ('Go to gym', TRUE),
  ('Call John', FALSE)
) AS seed (title, done)
WHERE NOT EXISTS (SELECT 1 FROM tasks);
