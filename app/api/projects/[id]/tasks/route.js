import { query, run, ownProject } from '@/lib/db';
import { getUserId, unauthorized } from '@/lib/auth';

export async function GET(request, { params }) {
  const userId = await getUserId();
  if (!userId) return unauthorized();

  const { id } = await params;
  const project = await ownProject(Number(id), userId);
  if (!project) return Response.json({ error: 'Project not found.' }, { status: 404 });

  const tasks = await query(
    'SELECT id, title, status FROM tasks WHERE project_id = ? ORDER BY id',
    [project.id]
  );
  return Response.json({ project: { id: project.id, name: project.name }, tasks });
}

export async function POST(request, { params }) {
  const userId = await getUserId();
  if (!userId) return unauthorized();

  const { id } = await params;
  const project = await ownProject(Number(id), userId);
  if (!project) return Response.json({ error: 'Project not found.' }, { status: 404 });

  const { title } = await request.json();
  if (!title?.trim()) {
    return Response.json({ error: 'Give the task a title.' }, { status: 400 });
  }

  const { id: taskId } = await run(
    'INSERT INTO tasks (title, project_id) VALUES (?, ?)',
    [title.trim(), project.id]
  );
  return Response.json({ id: taskId, title: title.trim(), status: 'TODO' }, { status: 201 });
}