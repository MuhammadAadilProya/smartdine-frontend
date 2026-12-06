import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import API from '../../api/axios';
import Button from '../../components/ui/Button';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const { data } = await API.post('/auth/login', { email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('admin', JSON.stringify({ name: data.name, email: data.email }));
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not sign in. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const field =
    'w-full rounded-2xl bg-ground px-4 py-3 font-medium outline-none placeholder:text-ink-faint';

  return (
    <div className="flex min-h-screen items-center justify-center bg-ground px-6 py-12">
      <div className="w-full max-w-sm">
        <div
          aria-hidden="true"
          className="mb-6 flex size-14 items-center justify-center rounded-2xl font-display text-xl font-extrabold text-white"
          style={{ background: 'linear-gradient(145deg,#F0A93B,#C96A22)' }}
        >
          S
        </div>

        <h1 className="font-display text-3xl font-extrabold">Welcome back</h1>
        <p className="mt-2 text-ink-dim">Sign in to manage your menu and orders.</p>

        <div className="pop-flat mt-7 space-y-4 rounded-3xl bg-raised p-6">
          {error && (
            <p className="flex items-start gap-2 rounded-2xl bg-raised-2 px-4 py-3 text-sm font-semibold text-berry">
              <AlertCircle size={16} strokeWidth={2.4} className="mt-0.5 shrink-0" />
              {error}
            </p>
          )}

          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-bold">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@restaurant.com"
              className={field}
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-bold">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              className={field}
            />
          </div>

          <Button size="lg" full onClick={handleLogin} disabled={loading} className="mt-2">
            {loading ? 'Signing in…' : 'Sign in'}
          </Button>
        </div>
      </div>
    </div>
  );
}
