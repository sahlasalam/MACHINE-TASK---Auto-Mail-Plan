import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { register as apiRegister } from '../api/auth';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { setToken } = useAuth();
  const navigate = useNavigate();

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { token } = await apiRegister(email, password);
      setToken(token);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.error ?? 'Could not create account. Try a different email or longer password.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-dots bg-slate-100/90 py-8">
      <div className="w-full max-w-[400px] card p-8 shadow-soft-lg">
        <h1 className="text-2xl font-semibold text-slate-800 mb-1">Create account</h1>
        <p className="text-slate-500 text-sm mb-6">Get started with automated mail plans.</p>
        <form onSubmit={onSubmit} className="space-y-4">
          {error && (
            <div className="text-sm text-rose-700 bg-rose-50 border border-rose-100 px-3 py-2 rounded-lg">
              {error}
            </div>
          )}
          <div>
            <label htmlFor="reg-email" className="block text-sm font-medium text-slate-700 mb-1.5">
              Email
            </label>
            <input
              id="reg-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3 py-2.5 focus:input-focus transition-shadow"
              required
              autoComplete="email"
            />
          </div>
          <div>
            <label htmlFor="reg-password" className="block text-sm font-medium text-slate-700 mb-1.5">
              Password
            </label>
            <input
              id="reg-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-slate-200 rounded-lg px-3 py-2.5 focus:input-focus transition-shadow"
              required
              minLength={6}
              autoComplete="new-password"
            />
            <p className="text-xs text-slate-400 mt-1">At least 6 characters.</p>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-2.5"
          >
            {loading ? 'Creating account…' : 'Register'}
          </button>
        </form>
        <p className="mt-6 text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-teal-600 hover:text-teal-700">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
