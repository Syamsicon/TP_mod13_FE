const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

export async function request(path, { token, method = 'GET', body } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const message = Array.isArray(data?.message)
      ? data.message.join(', ')
      : data?.message;
    const error = new Error(message || `Permintaan gagal (${res.status})`);
    error.status = res.status;
    throw error;
  }
  return data;
}