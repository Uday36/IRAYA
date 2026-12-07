import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { authService } from '@/services/storeService';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { setCredentials } from '@/store/slices/authSlice';
import { ROUTES } from '@/constants';

const LoginPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { user, token } = await authService.login({ email, password });
      dispatch(setCredentials({ user, token }));
      toast.success(`Welcome back, ${user.name}`);
      if (from) {
        navigate(from, { replace: true });
      } else if (user.role === 'admin') {
        navigate(ROUTES.ADMIN, { replace: true });
      } else {
        navigate(ROUTES.HOME, { replace: true });
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Login failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Sign In — IRAYA</title>
      </Helmet>
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md bg-white border border-[#DEDAD2] p-8 md:p-10">
          <p className="text-[11px] tracking-[0.25em] uppercase text-[#77736D] mb-2">
            Account
          </p>
          <h1
            className="text-3xl font-light text-[#252525] mb-6"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            Sign In
          </h1>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Input
              label="Email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
            <Input
              label="Password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
            <Button type="submit" fullWidth size="lg" isLoading={loading}>
              Sign In
            </Button>
          </form>

          <p className="mt-6 text-xs text-[#77736D] text-center">
            New to IRAYA?{' '}
            <Link to={ROUTES.REGISTER} className="text-[#252525] underline hover:text-[#A88B70]">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </>
  );
};

export default LoginPage;
