import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import AnimatedBackground from '../components/AnimatedBackground';
import BrandLogo from '../components/BrandLogo';

export default function Login() {
  const { signIn, signUp, demoSignIn, signInWithGoogle, resetPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/';

  const [mode, setMode] = useState('login'); // 'login' | 'signup' | 'forgot'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (mode === 'login') {
        await signIn(email, password);
        toast.success('Welcome back!');
        navigate(redirectTo, { replace: true });
      } else if (mode === 'signup') {
        await signUp(email, password, name);
        toast.success('Account created! Check your email if verification is enabled.');
        navigate(redirectTo, { replace: true });
      } else {
        await resetPassword(email);
        toast.success('Password reset link sent to your email.');
        setMode('login');
      }
    } catch (err) {
      toast.error(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogle() {
    try {
      await signInWithGoogle();
    } catch (err) {
      toast.error(err.message || 'Google sign-in failed');
    }
  }

  return (
    <div className="relative flex min-h-[82vh] items-center justify-center overflow-hidden px-4 py-12">
      <AnimatedBackground variant="light" />

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md rounded-3xl border border-stone-200 bg-white/90 p-8 shadow-xl backdrop-blur-md"
      >
        <div className="text-center">
          <div className="mb-4 flex justify-center">
            <BrandLogo variant="dark" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-stone-900">
            {mode === 'login' && 'Welcome Back'}
            {mode === 'signup' && 'Create Account'}
            {mode === 'forgot' && 'Reset Password'}
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            {mode === 'login' && 'Sign in to access your bag, wishlist & orders'}
            {mode === 'signup' && 'Join WearVibe for curated Indian menswear'}
            {mode === 'forgot' && 'Enter your email to receive a reset link'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-sm">
          {mode === 'signup' && (
            <div>
              <label className="mb-1 block font-medium">Full Name</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Kapoor"
                className="w-full rounded-xl border border-stone-300 px-4 py-2.5 outline-none focus:border-brand-500"
              />
            </div>
          )}

          <div>
            <label className="mb-1 block font-medium">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-stone-300 px-4 py-2.5 outline-none focus:border-brand-500"
            />
          </div>

          {mode !== 'forgot' && (
            <div>
              <label className="mb-1 block font-medium">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-stone-300 px-4 py-2.5 outline-none focus:border-brand-500"
              />
            </div>
          )}

          {mode === 'login' && (
            <div className="text-right">
              <button
                type="button"
                onClick={() => setMode('forgot')}
                className="text-xs font-medium text-brand-600 hover:underline"
              >
                Forgot password?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-stone-900 py-3 font-semibold text-white transition hover:bg-brand-600 disabled:opacity-50"
          >
            {submitting
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In'
                : mode === 'signup'
                  ? 'Create Account'
                  : 'Send Reset Link'}
          </button>
        </form>

        {mode !== 'forgot' && (
          <>
            <div className="my-5 flex items-center gap-3 text-xs text-stone-400">
              <div className="h-px flex-1 bg-stone-200" />
              OR
              <div className="h-px flex-1 bg-stone-200" />
            </div>

            <button
              type="button"
              onClick={handleGoogle}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-stone-300 bg-white py-2.5 text-sm font-semibold text-stone-800 transition hover:bg-stone-50"
            >
              Continue with Google
            </button>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={async () => {
                  await demoSignIn('customer');
                  toast.success('Signed in as Demo Customer');
                  navigate(redirectTo, { replace: true });
                }}
                className="rounded-full border border-stone-200 bg-stone-100 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-200"
              >
                Demo Customer
              </button>
              <button
                type="button"
                onClick={async () => {
                  await demoSignIn('admin');
                  toast.success('Signed in as Demo Admin');
                  navigate('/admin', { replace: true });
                }}
                className="rounded-full border border-amber-200 bg-amber-50 py-2 text-xs font-semibold text-amber-900 transition hover:bg-amber-100"
              >
                Demo Admin
              </button>
            </div>
          </>
        )}

        <div className="mt-6 text-center text-xs text-stone-600">
          {mode === 'login' ? (
            <>
              New to WearVibe?{' '}
              <button
                onClick={() => setMode('signup')}
                className="font-semibold text-brand-600 hover:underline"
              >
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                onClick={() => setMode('login')}
                className="font-semibold text-brand-600 hover:underline"
              >
                Sign in
              </button>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
