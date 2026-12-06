import { useCallback, useEffect, useState } from 'react';
import { request } from './api';
import './App.css';

const TOKEN_KEY = 'token';
const PRIORITIES = ['low', 'medium', 'high'];

function LoginForm({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await request('/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      const token = data?.access_token ?? data?.accessToken ?? data?.token;
      if (!token) throw new Error('Token tidak ditemukan di respons login');
      onLogin(token);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h1>Masuk</h1>
      <label>
        Email
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />
      </label>
      <label>
        Password
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
        />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" disabled={loading}>
        {loading ? 'Memproses...' : 'Masuk'}
      </button>
    </form>
  );
}

function TaskBoard({ token, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [suggesting, setSuggesting] = useState(false);

  const handleError = useCallback(
    (err) => {
      if (err.status === 401) return onLogout();
      setError(err.message);
    },
    [onLogout],
  );

  const loadTasks = useCallback(async () => {
    try {
      const data = await request('/tasks', { token });
      setTasks(Array.isArray(data) ? data : (data?.data ?? []));
    } catch (err) {
      handleError(err);
    }
  }, [token, handleError]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  async function handleSuggest() {
    setError('');
    setReason('');
    setSuggesting(true);
    try {
      const body = { title };
      if (description.trim()) body.description = description;
      const data = await request('/ai/suggest-priority', {
        token,
        method: 'POST',
        body,
      });
      setPriority(data.priority);
      setReason(data.reason);
    } catch (err) {
      handleError(err);
    } finally {
      setSuggesting(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await request('/tasks', {
        token,
        method: 'POST',
        body: { title, description, priority },
      });
      setTitle('');
      setDescription('');
      setPriority('medium');
      setReason('');
      await loadTasks();
    } catch (err) {
      handleError(err);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="board">
      <header>
        <h1>Task</h1>
        <button type="button" className="ghost" onClick={onLogout}>
          Keluar
        </button>
      </header>

      <form className="card" onSubmit={handleSubmit}>
        <h2>Tambah task</h2>
        <label>
          Judul
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            minLength={3}
            maxLength={200}
          />
        </label>
        <label>
          Deskripsi
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={500}
            rows={3}
          />
        </label>
        <div className="row">
          <label>
            Prioritas
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="ghost"
            onClick={handleSuggest}
            disabled={suggesting || title.trim().length < 3}
          >
            {suggesting ? 'Meminta saran...' : 'Saran Prioritas'}
          </button>
        </div>
        {reason && <p className="hint">Saran AI: {reason}</p>}
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" disabled={saving}>
          {saving ? 'Menyimpan...' : 'Simpan task'}
        </button>
      </form>

      <section>
        <h2>Daftar task</h2>
        {tasks.length === 0 ? (
          <p className="hint">Belum ada task. Tambahkan lewat form di atas.</p>
        ) : (
          <ul className="tasks">
            {tasks.map((t) => (
              <li key={t.id}>
                <div>
                  <strong>{t.title}</strong>
                  {t.description && <p>{t.description}</p>}
                </div>
                {t.priority && (
                  <span className={`badge ${String(t.priority).toLowerCase()}`}>
                    {t.priority}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));

  const handleLogin = (t) => {
    localStorage.setItem(TOKEN_KEY, t);
    setToken(t);
  };

  const handleLogout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
  }, []);

  return token ? (
    <TaskBoard token={token} onLogout={handleLogout} />
  ) : (
    <main className="auth">
      <LoginForm onLogin={handleLogin} />
    </main>
  );
}