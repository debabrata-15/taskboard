'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import Topbar from '@/components/Topbar';

export default function ProjectsPage() {
  const [projects, setProjects] = useState(null);
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api('/projects').then(setProjects).catch((e) => setError(e.message));
  }, []);

  async function create(e) {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      const project = await api('/projects', { method: 'POST', body: { name } });
      setProjects([project, ...projects]);
      setName('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(project) {
    if (!confirm(`Delete "${project.name}" and all its tasks?`)) return;
    await api(`/projects/${project.id}`, { method: 'DELETE' });
    setProjects(projects.filter((p) => p.id !== project.id));
  }

  return (
    <>
      <Topbar />
      <main className="page">
        <h1>Projects</h1>

        <form className="inline-form" onSubmit={create}>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New project name"
            aria-label="Project name"
          />
          <button className="primary">Add</button>
        </form>

        {error && <p className="error" role="alert">{error}</p>}
        {projects?.length === 0 && <p className="empty">No projects yet. Name one above to get started.</p>}

        <ul className="project-list">
          {projects?.map((p) => (
            <li key={p.id}>
              <Link href={`/projects/${p.id}`} className="project-link">
                <span className="project-name">{p.name}</span>
                <span className="project-meta">{p.doneCount} / {p.taskCount}</span>
                <span className="meter" aria-hidden="true">
                  <span style={{ width: p.taskCount ? `${(p.doneCount / p.taskCount) * 100}%` : 0 }} />
                </span>
              </Link>
              <button className="icon-btn" onClick={() => remove(p)} aria-label={`Delete ${p.name}`}>×</button>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}