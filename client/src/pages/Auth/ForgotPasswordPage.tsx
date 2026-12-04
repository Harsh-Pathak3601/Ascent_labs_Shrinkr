import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { ChainLogoIcon } from '../../components/illustrations/Illustrations';
import { authApi } from '../../services/apiClient';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [previewToken, setPreviewToken] = useState<string | undefined>();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setIsSubmitting(true);
    try {
      const res = await authApi.forgotPassword(email.trim());
      setPreviewToken(res.previewResetToken);
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send reset request.');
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

        {sent ? (
          <div className="space-y-4 text-center py-4">
            <div className="w-12 h-12 rounded-2xl bg-[#E5F0E3] text-[#2F5D34] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h1 className="font-display text-2xl font-bold text-[#563729]">Check your inbox</h1>
            <p className="text-sm text-[#7D5B4B]">
              If an account exists for <span className="font-semibold text-[#563729]">{email}</span>,
              we&apos;ve generated a password reset link.
            </p>
            <div className="pt-2 flex flex-col gap-2">
              <Link to={previewToken ? `/reset-password?token=${previewToken}` : '/reset-password'}>
                <Button className="w-full">Reset Password</Button>
              </Link>
              <Link to="/login">
                <Button variant="ghost" className="w-full" leftIcon={<ArrowLeft className="w-4 h-4" />}>
                  Back to Sign In
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <>
            <h1 className="font-display text-2xl font-bold text-[#563729]">
              Forgot your password?
            </h1>
            <p className="text-sm text-[#7D5B4B] mt-1.5">
              Enter your email address and we&apos;ll send you instructions to reset it.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                leftIcon={<Mail className="w-4 h-4" />}
                error={error}
              />
              <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">
                Send reset link
              </Button>
            </form>

            <div className="mt-6 text-center">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#D76B36] hover:underline"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Sign In
              </Link>
            </div>
          </>
        )}
      </Card>
    </div>
  );
};
