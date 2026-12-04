import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import {
  ChainLogoIcon,
  SignupBrowserIllustration,
  WarmWaveBackdrop,
} from '../../components/illustrations/Illustrations';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getPasswordStrength } from '../../utils/formatters';

export const SignupPage: React.FC = () => {
  const { signup } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    const nextErrors: Record<string, string> = {};

    if (!fullName.trim() || fullName.trim().length < 2) {
      nextErrors.fullName = 'Full name must be at least 2 characters.';
    }
    if (!email.trim() || !email.includes('@')) nextErrors.email = 'Please enter a valid email.';
    if (password.length < 8) nextErrors.password = 'Password must be at least 8 characters.';
    if (confirmPassword !== password) nextErrors.confirmPassword = 'Passwords do not match.';
    if (!acceptedTerms) nextErrors.terms = 'Please accept the terms to continue.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      await signup(fullName.trim(), email.trim(), password);
      showToast('Account created! Welcome to Shrinkr.', 'success');
      navigate('/dashboard');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to create account.';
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
            <div className="flex items-center gap-2.5 mb-5">
              <ChainLogoIcon className="w-8 h-8" />
              <span className="font-display text-lg font-bold text-[#563729]">SHRINKR</span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#563729]">
              Create your account
            </h1>
            <p className="text-sm text-[#7D5B4B] mt-1">
              Start shortening and tracking your links in seconds.
            </p>

            {formError && (
              <div className="mt-4 rounded-xl bg-[#F7E1D3] border border-[#B8412C]/25 px-3.5 py-2.5 text-xs font-semibold text-[#9E3522]">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <Input
                label="Full name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Aarav Mehta"
                leftIcon={<User className="w-4 h-4" />}
                error={errors.fullName}
                autoComplete="name"
              />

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

              <div className="space-y-2">
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  leftIcon={<Lock className="w-4 h-4" />}
                  error={errors.password}
                  autoComplete="new-password"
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

                <div className="space-y-1">
                  <div className="grid grid-cols-4 gap-1.5">
                    {[1, 2, 3, 4].map((level) => (
                      <div
                        key={level}
                        className="h-1.5 rounded-full transition-colors duration-200"
                        style={{
                          backgroundColor:
                            strength.score >= level ? strength.color : '#E5CEAA',
                        }}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-[#7D5B4B]">
                    Strength:{' '}
                    <span
                      className="font-semibold"
                      style={{ color: strength.score ? strength.color : '#7D5B4B' }}
                    >
                      {strength.label}
                    </span>
                  </p>
                </div>
              </div>

              <Input
                label="Confirm password"
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                leftIcon={<Lock className="w-4 h-4" />}
                error={errors.confirmPassword}
                autoComplete="new-password"
              />

              <div>
                <label className="inline-flex items-start gap-2.5 cursor-pointer text-xs text-[#563729]">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="w-4 h-4 mt-0.5 rounded border-[#563729]/30 accent-[#D76B36]"
                  />
                  <span>I agree to the Shrinkr Terms of Service and Privacy Policy.</span>
                </label>
                {errors.terms && (
                  <p className="text-xs font-medium text-[#B8412C] mt-1">{errors.terms}</p>
                )}
              </div>

              <Button
                type="submit"
                size="lg"
                isLoading={isSubmitting}
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="w-full"
              >
                Create account
              </Button>
            </form>

            <p className="text-sm text-center text-[#7D5B4B] mt-6">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-[#D76B36] hover:underline">
                Sign In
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
          <SignupBrowserIllustration className="w-full max-w-sm" />
        </motion.div>
      </div>
    </div>
  );
};
