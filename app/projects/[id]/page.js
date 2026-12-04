'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import Topbar from '@/components/Topbar';

const COLUMNS = [
  { status: 'TODO', label: 'To do', cls: 'todo' },
  { status: 'IN_PROGRESS', label: 'In progress', cls: 'doing' },
  { status: 'DONE', label: 'Done', cls: 'done' },
];

export default function BoardPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [overColumn, setOverColumn] = useState(null);

  useEffect(() => {
    api(`/projects/${id}/tasks`)
      .then((data) => { setProject(data.project); setTasks(data.tasks); })
      .catch((e) => setError(e.message));
  }, [id]);

  async function addTask(e) {
    e.preventDefault();
    if (!title.trim()) return;
    try {
      const task = await api(`/projects/${id}/tasks`, { method: 'POST', body: { title } });
      setTasks([...tasks, task]);
      setTitle('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function move(taskId, status) {
    const before = tasks;
    setTasks(tasks.map((t) => (t.id === taskId ? { ...t, status } : t)));
    try {
      await api(`/tasks/${taskId}`, { method: 'PATCH', body: { status } });
    } catch (err) {
      setTasks(before);
      setError(err.message);
    }
  }

  async function remove(taskId) {
    await api(`/tasks/${taskId}`, { method: 'DELETE' });
    setTasks(tasks.filter((t) => t.id !== taskId));
  }

  if (error && !project) {
    return (
      <>
        <Topbar />
        <main className="page">
          <p className="error">{error}</p>
          <Link href="/" className="back">← Projects</Link>
        </main>
      </>
    );
  }
  if (!project) {
    return (
      <>
        <Topbar />
        <main className="page"><p className="empty">Loading…</p></main>
      </>
    );
  }

  return (
    <>
      <Topbar />
      <main className="page wide">
        <Link href="/" className="back">← Projects</Link>
        <h1>{project.name}</h1>

        <form className="inline-form" onSubmit={addTask}>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Add a task"
            aria-label="Task title"
          />
          <button className="primary">Add</button>
        </form>
        {error && <p className="error" role="alert">{error}</p>}

        <div className="board">
          {COLUMNS.map((col) => {
            const items = tasks.filter((t) => t.status === col.status);
            return (
              <section
                key={col.status}
                className={`column ${col.cls} ${overColumn === col.status ? 'over' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setOverColumn(col.status); }}
                onDragLeave={() => setOverColumn(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  setOverColumn(null);
                  const taskId = Number(e.dataTransfer.getData('text/plain'));
                  const task = tasks.find((t) => t.id === taskId);
                  if (task && task.status !== col.status) move(taskId, col.status);
                }}
              >
                <h2>
                  <span className="dot" />
                  {col.label}
                  <span className="count">{items.length}</span>
                </h2>

                {items.length === 0 && <p className="empty small">Nothing here</p>}

                {items.map((t) => (
                  <article
                    key={t.id}
                    className="card"
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', String(t.id))}
                  >
                    <p>{t.title}</p>
                    <div className="card-actions">
                      <select
                        value={t.status}
                        onChange={(e) => move(t.id, e.target.value)}
                        aria-label={`Status of ${t.title}`}
                      >
                        {COLUMNS.map((c) => (
                          <option key={c.status} value={c.status}>{c.label}</option>
                        ))}
                      </select>
                      <button className="icon-btn" onClick={() => remove(t.id)} aria-label={`Delete ${t.title}`}>×</button>
                    </div>
                  </article>
                ))}
              </section>
            );
          })}
        </div>
      </main>
    </>
  );
}