import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User as UserIcon, Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BackButton from '../components/BackButton';
import { PageTransition, GentleAlert } from '../components/motion/MotionPrimitives';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !password) {
      setError('Please fill in your name, email address, and password.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      await register(name.trim(), email.trim(), password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[85vh] bg-gradient-to-br from-indigo-950 via-slate-900 to-teal-950">
    <PageTransition variant="workspace" className="mx-auto max-w-md px-4 py-10 sm:px-6">
      <BackButton fallbackTo="/" />

      <div className="rounded-3xl border border-forest/10 bg-white p-7 shadow-soft sm:p-8">
        <span className="inline-block rounded-full bg-coral/25 px-3 py-1 text-xs font-bold text-forest">
          SahaYatri Account
        </span>
        <h1 className="mt-3 text-2xl font-extrabold text-forest">
          Create your traveller profile
        </h1>
        <p className="mt-1 text-sm text-charcoal-muted">
          Save bus routes, lodges, and nearby food places for your Tumakuru trip.
        </p>

        {error && (
          <GentleAlert className="mt-4 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </GentleAlert>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="reg-name"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-charcoal-muted"
            >
              Full Name
            </label>
            <div className="flex items-center gap-2.5 rounded-2xl border border-forest/15 bg-ivory px-4 py-3 focus-within:border-forest focus-within:bg-white">
              <UserIcon className="h-4 w-4 text-charcoal-muted" />
              <input
                id="reg-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Sharma"
                className="w-full bg-transparent text-sm text-charcoal focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-charcoal-muted"
            >
              Email Address
            </label>
            <div className="flex items-center gap-2.5 rounded-2xl border border-forest/15 bg-ivory px-4 py-3 focus-within:border-forest focus-within:bg-white">
              <Mail className="h-4 w-4 text-charcoal-muted" />
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="traveller@example.com"
                className="w-full bg-transparent text-sm text-charcoal focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-password"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-charcoal-muted"
            >
              Password
            </label>
            <div className="flex items-center gap-2.5 rounded-2xl border border-forest/15 bg-ivory px-4 py-3 focus-within:border-forest focus-within:bg-white">
              <Lock className="h-4 w-4 text-charcoal-muted" />
              <input
                id="reg-password"
                type="password"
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
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-coral py-3.5 text-sm font-bold text-charcoal shadow-soft transition hover:bg-coral-dark hover:text-white disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Create Account
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-charcoal-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-forest hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </PageTransition>
    </div>
  );
}
