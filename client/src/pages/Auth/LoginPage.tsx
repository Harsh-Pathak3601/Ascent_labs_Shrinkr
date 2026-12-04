import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import {
  AuthChainIllustration,
  ChainLogoIcon,
  WarmWaveBackdrop,
} from '../../components/illustrations/Illustrations';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const nextErrors: { email?: string; password?: string } = {};
    if (!email.trim() || !email.includes('@')) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!password) {
      nextErrors.password = 'Password is required.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      await login(email.trim(), password, rememberMe);
      showToast('Welcome back to Shrinkr!', 'success');
      navigate('/dashboard');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in.';
      setFormError(msg);
      showToast(msg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex items-center py-12 px-4 sm:px-6 lg:px-8 bg-warm-dots overflow-hidden">
      <WarmWaveBackdrop className="absolute bottom-0 left-0 w-full h-44 z-0" />
      <div className="max-w-5xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="lg:col-span-6"
        >
          <Card tone="buttercream" className="p-7 sm:p-10 max-w-md mx-auto">
            <div className="flex items-center gap-2.5 mb-6">
              <ChainLogoIcon className="w-8 h-8" />
              <span className="font-display text-lg font-bold text-[#563729]">SHRINKR</span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#563729]">
              Welcome Back!
            </h1>
            <p className="text-sm text-[#7D5B4B] mt-1.5">
              Sign in to continue to Shrinkr.
            </p>

            {formError && (
              <div className="mt-4 rounded-xl bg-[#F7E1D3] border border-[#B8412C]/25 px-3.5 py-2.5 text-xs font-semibold text-[#9E3522]">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                leftIcon={<Mail className="w-4 h-4" />}
                error={errors.email}
                autoComplete="email"
              />

              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                leftIcon={<Lock className="w-4 h-4" />}
                error={errors.password}
                autoComplete="current-password"
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="p-1 text-[#7D5B4B] hover:text-[#563729] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
              />

              <div className="flex items-center justify-between text-sm pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer text-[#563729]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-[#563729]/30 accent-[#D76B36]"
                  />
                  <span>Remember me</span>
                </label>
                <Link
                  to="/forgot-password"
                  className="font-semibold text-[#D76B36] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>

              <Button
                type="submit"
                size="lg"
                isLoading={isSubmitting}
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="w-full mt-2"
              >
                Sign In
              </Button>
            </form>

            <p className="text-sm text-center text-[#7D5B4B] mt-6">
              Don&apos;t have an account?{' '}
              <Link to="/signup" className="font-semibold text-[#D76B36] hover:underline">
                Get Started
              </Link>
            </p>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45 }}
          className="hidden lg:flex lg:col-span-6 flex-col items-center text-center"
        >
          <AuthChainIllustration className="w-full max-w-sm" />
        </motion.div>
      </div>
    </div>
  );
};
