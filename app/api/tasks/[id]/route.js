import { run, ownTask } from '@/lib/db';
import { getUserId, unauthorized } from '@/lib/auth';

const STATUSES = ['TODO', 'IN_PROGRESS', 'DONE'];

export async function PATCH(request, { params }) {
  const userId = await getUserId();
  if (!userId) return unauthorized();

  const { id } = await params;
  const task = await ownTask(Number(id), userId);
  if (!task) return Response.json({ error: 'Task not found.' }, { status: 404 });

  const body = await request.json();
  const title = body.title?.trim() || task.title;
  const status = body.status ?? task.status;
  if (!STATUSES.includes(status)) {
    return Response.json({ error: 'Unknown status.' }, { status: 400 });
  }

  await run('UPDATE tasks SET title = ?, status = ? WHERE id = ?', [title, status, task.id]);
  return Response.json({ id: task.id, title, status });
}

export async function DELETE(request, { params }) {
  const userId = await getUserId();
  if (!userId) return unauthorized();

  const { id } = await params;
  const task = await ownTask(Number(id), userId);
  if (!task) return Response.json({ error: 'Task not found.' }, { status: 404 });

  await run('DELETE FROM tasks WHERE id = ?', [task.id]);
  return new Response(null, { status: 204 });
}