import { query, run } from '@/lib/db';
import { getUserId, unauthorized } from '@/lib/auth';

export async function GET() {
  const userId = await getUserId();
  if (!userId) return unauthorized();

  const projects = await query(
    `SELECT p.id, p.name,
            COUNT(t.id) AS taskCount,
            COALESCE(SUM(t.status = 'DONE'), 0) AS doneCount
     FROM projects p LEFT JOIN tasks t ON t.project_id = p.id
     WHERE p.owner_id = ?
     GROUP BY p.id
     ORDER BY p.id DESC`,
    [userId]
  );
  return Response.json(projects);
}

export async function POST(request) {
  const userId = await getUserId();
  if (!userId) return unauthorized();

  const { name } = await request.json();
  if (!name?.trim()) {
    return Response.json({ error: 'Give the project a name.' }, { status: 400 });
  }

  const { id } = await run('INSERT INTO projects (name, owner_id) VALUES (?, ?)', [name.trim(), userId]);
  return Response.json({ id, name: name.trim(), taskCount: 0, doneCount: 0 }, { status: 201 });
}