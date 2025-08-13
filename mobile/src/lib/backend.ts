const base = process.env.BACKEND_URL || 'http://localhost:4000';

export async function post(path: string, body: any) {
  const res = await fetch(`${base}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function get(path: string) {
  const res = await fetch(`${base}${path}`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
