import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, KeyRound, Lock } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { ChainLogoIcon } from '../../components/illustrations/Illustrations';
import { useToast } from '../../context/ToastContext';
import { authApi } from '../../services/apiClient';
import { getPasswordStrength } from '../../utils/formatters';

export const ResetPasswordPage: React.FC = () => {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [token, setToken] = useState(searchParams.get('token') || '');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ token?: string; password?: string; confirm?: string }>({});

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: { token?: string; password?: string; confirm?: string } = {};
    if (!token.trim()) nextErrors.token = 'Reset token is required.';
    if (password.length < 8) nextErrors.password = 'Password must be at least 8 characters.';
    if (confirm !== password) nextErrors.confirm = 'Passwords do not match.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      await authApi.resetPassword({ token: token.trim(), newPassword: password });
      showToast('Password updated! Please sign in.', 'success');
      navigate('/login');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reset password.';
      showToast(msg, 'error');
      setErrors({ token: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 bg-warm-dots">
      <Card tone="buttercream" className="p-7 sm:p-10 max-w-md w-full">
        <div className="flex items-center gap-2.5 mb-6">
          <ChainLogoIcon className="w-8 h-8" />
          <span className="font-display text-lg font-bold text-[#563729]">SHRINKR</span>
        </div>

        <h1 className="font-display text-2xl font-bold text-[#563729]">Set a new password</h1>
        <p className="text-sm text-[#7D5B4B] mt-1.5">
          Choose a strong password you haven&apos;t used recently.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Input
            label="Reset token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Paste reset token"
            leftIcon={<KeyRound className="w-4 h-4" />}
            error={errors.token}
          />

          <div className="space-y-2">
            <Input
              label="New password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              leftIcon={<Lock className="w-4 h-4" />}
              error={errors.password}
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
            <div className="grid grid-cols-4 gap-1.5">
              {[1, 2, 3, 4].map((level) => (
                <div
                  key={level}
                  className="h-1.5 rounded-full"
                  style={{
                    backgroundColor: strength.score >= level ? strength.color : '#E5CEAA',
                  }}
                />
              ))}
            </div>
          </div>

          <Input
            label="Confirm new password"
            type={showPassword ? 'text' : 'password'}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Re-enter password"
            leftIcon={<Lock className="w-4 h-4" />}
            error={errors.confirm}
          />

          <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">
            Update password
          </Button>
        </form>

        <p className="text-sm text-center text-[#7D5B4B] mt-6">
          Remembered it?{' '}
          <Link to="/login" className="font-semibold text-[#D76B36] hover:underline">
            Sign In
          </Link>
        </p>
      </Card>
    </div>
  );
};
