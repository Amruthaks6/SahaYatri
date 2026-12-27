import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Mail, Lock, Loader2, AlertCircle, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BackButton from '../components/BackButton';
import { PageTransition, GentleAlert } from '../components/motion/MotionPrimitives';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const loggedInUser = await login(email.trim(), password);
      const from = location.state?.from;
      if (loggedInUser.role === 'admin') {
        navigate('/admin', { replace: true });
      } else if (from && from !== '/login' && from !== '/register') {
        navigate(from, { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[85vh] bg-gradient-to-br from-slate-950 via-teal-950 to-indigo-950">
    <PageTransition variant="workspace" className="mx-auto max-w-md px-4 py-10 sm:px-6">
      <BackButton fallbackTo="/" />

      <div className="rounded-3xl border border-forest/10 bg-white p-7 shadow-soft sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 text-xs font-bold text-forest">
          <ShieldCheck className="h-3.5 w-3.5" />
          SahaYatri Account
        </span>
        <h1 className="mt-3 text-2xl font-extrabold text-forest">
          Sign in to SahaYatri
        </h1>
        <p className="mt-1 text-sm text-charcoal-muted">
          Your Journey, Your Way. Access saved trips or manage city data.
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
              htmlFor="login-email"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-charcoal-muted"
            >
              Email Address
            </label>
            <div className="flex items-center gap-2.5 rounded-2xl border border-forest/15 bg-ivory px-4 py-3 focus-within:border-forest focus-within:bg-white">
              <Mail className="h-4 w-4 text-charcoal-muted" />
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="traveller@sahayatri.in"
                className="w-full bg-transparent text-sm text-charcoal focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-charcoal-muted"
            >
              Password
            </label>
            <div className="flex items-center gap-2.5 rounded-2xl border border-forest/15 bg-ivory px-4 py-3 focus-within:border-forest focus-within:bg-white">
              <Lock className="h-4 w-4 text-charcoal-muted" />
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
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
            Sign In
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-charcoal-muted">
          New to SahaYatri?{' '}
          <Link to="/register" className="font-bold text-forest hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </PageTransition>
    </div>
  );
}
