import { run, ownProject } from '@/lib/db';
import { getUserId, unauthorized } from '@/lib/auth';

export async function DELETE(request, { params }) {
  const userId = await getUserId();
  if (!userId) return unauthorized();

  const { id } = await params;
  const project = await ownProject(Number(id), userId);
  if (!project) return Response.json({ error: 'Project not found.' }, { status: 404 });

  await run('DELETE FROM tasks WHERE project_id = ?', [project.id]);
  await run('DELETE FROM projects WHERE id = ?', [project.id]);
  return new Response(null, { status: 204 });
}