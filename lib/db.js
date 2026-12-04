import { createClient } from '@libsql/client';

const db = createClient({ url: 'file:taskboard.db' });

// Runs once when the server starts.
const ready = db.batch([
  `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    owner_id INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'TODO',
    project_id INTEGER NOT NULL
  )`,
]);

// SELECT: returns a list of plain objects
export async function query(sql, args = []) {
  await ready;
  const result = await db.execute({ sql, args });
  return result.rows.map((row) => ({ ...row }));
}

// INSERT / UPDATE / DELETE: returns the new row's id
export async function run(sql, args = []) {
  await ready;
  const result = await db.execute({ sql, args });
  return { id: Number(result.lastInsertRowid) };
}

// Find a project only if it belongs to this user
export async function ownProject(id, userId) {
  const rows = await query('SELECT * FROM projects WHERE id = ? AND owner_id = ?', [id, userId]);
  return rows[0];
}

// Find a task only if its project belongs to this user
export async function ownTask(id, userId) {
  const rows = await query(
    `SELECT t.* FROM tasks t JOIN projects p ON p.id = t.project_id
     WHERE t.id = ? AND p.owner_id = ?`,
    [id, userId]
  );
  return rows[0];
}