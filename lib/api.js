export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });

  // Not logged in (except on the login form itself): go to the login page
  if (res.status === 401 && !path.startsWith('/auth')) {
    window.location.href = '/login';
    throw new Error('Please log in.');
  }

  if (res.status === 204) return null;
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}