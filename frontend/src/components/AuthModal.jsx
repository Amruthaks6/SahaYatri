import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Mail, Lock, User as UserIcon, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthModal({ mode = 'login', onClose, onSwitchMode }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === 'register';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if ((isRegister && !name.trim()) || !email.trim() || !password) {
      setError('Please fill in all required fields.');
      return;
    }
    setSubmitting(true);
    try {
      const loggedIn = isRegister
        ? await register(name.trim(), email.trim(), password)
        : await login(email.trim(), password);
      onClose();
      if (loggedIn?.role === 'admin') {
        navigate('/admin');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md animate-fade-up rounded-3xl bg-ivory p-7 shadow-soft">
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-5 top-5 rounded-full p-2 text-charcoal-muted transition hover:bg-mint hover:text-forest"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-6">
          <span className="inline-block rounded-full bg-mint px-3 py-1 text-xs font-semibold text-forest">
            SahaYatri Account
          </span>
          <h2 className="mt-3 text-2xl font-extrabold text-forest">
            {isRegister ? 'Create your traveller profile' : 'Welcome back'}
          </h2>
          <p className="mt-1 text-sm text-charcoal-muted">
            {isRegister
              ? 'Save bus routes, stays, and places for your Tumakuru trip.'
              : 'Sign in to access your saved trips and bookmarks.'}
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-charcoal-muted">
                Full Name
              </label>
              <div className="flex items-center gap-2.5 rounded-2xl border border-forest/15 bg-white px-4 py-3 focus-within:border-forest">
                <UserIcon className="h-4 w-4 text-charcoal-muted" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="w-full bg-transparent text-sm text-charcoal focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-charcoal-muted">
              Email Address
            </label>
            <div className="flex items-center gap-2.5 rounded-2xl border border-forest/15 bg-white px-4 py-3 focus-within:border-forest">
              <Mail className="h-4 w-4 text-charcoal-muted" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="traveller@example.com"
                className="w-full bg-transparent text-sm text-charcoal focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-charcoal-muted">
              Password
            </label>
            <div className="flex items-center gap-2.5 rounded-2xl border border-forest/15 bg-white px-4 py-3 focus-within:border-forest">
              <Lock className="h-4 w-4 text-charcoal-muted" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full bg-transparent text-sm text-charcoal focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-forest py-3.5 text-sm font-bold text-ivory shadow-soft transition hover:bg-forest-dark disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <div className="mt-5 text-center text-sm text-charcoal-muted">
          {isRegister ? (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => onSwitchMode('login')}
                className="font-bold text-forest hover:underline"
              >
                Sign in
              </button>
            </>
          ) : (
            <>
              New to SahaYatri?{' '}
              <button
                type="button"
                onClick={() => onSwitchMode('register')}
                className="font-bold text-forest hover:underline"
              >
                Create an account
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
