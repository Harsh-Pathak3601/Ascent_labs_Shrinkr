import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertTriangle, Lock, Mail, User } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { authApi } from '../../services/apiClient';

export const SettingsPage: React.FC = () => {
  const { user, avatarInitials, updateProfile, deleteAccount } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !email.includes('@')) {
      showToast('Please provide a valid name and email', 'error');
      return;
    }
    setSavingProfile(true);
    try {
      await updateProfile({ name: name.trim(), email: email.trim() });
      showToast('Profile information updated', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to update profile', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    if (!currentPassword) {
      setPasswordError('Please enter your current password.');
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      await authApi.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('Password changed successfully', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to change password.';
      setPasswordError(msg);
      showToast(msg, 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    setIsDeleting(true);
    try {
      await deleteAccount();
      setDeleteModalOpen(false);
      showToast('Account deleted', 'info');
      navigate('/');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to delete account', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-4xl space-y-6"
    >
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#563729]">Settings</h1>
        <p className="text-sm text-[#7D5B4B] mt-1">
          Manage your profile, security credentials, and account settings.
        </p>
      </div>

      {/* Profile Information */}
      <Card tone="buttercream" className="p-6">
        <div className="flex items-center gap-4 pb-5 border-b border-[#563729]/10">
          <div className="w-14 h-14 rounded-2xl bg-[#D76B36] text-[#FFF8E8] font-display text-xl font-bold flex items-center justify-center shadow-warm-sm">
            {avatarInitials}
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold text-[#563729]">{user?.name}</h2>
            <p className="text-sm text-[#7D5B4B]">{user?.email}</p>
          </div>
        </div>

        <form onSubmit={handleProfileSave} className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            leftIcon={<User className="w-4 h-4" />}
          />
          <Input
            label="Email address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<Mail className="w-4 h-4" />}
          />
          <div className="sm:col-span-2 flex justify-end pt-2">
            <Button type="submit" isLoading={savingProfile}>
              Save Profile
            </Button>
          </div>
        </form>
      </Card>

      {/* Change Password */}
      <Card tone="buttercream" className="p-6">
        <h2 className="font-display text-xl font-semibold text-[#563729]">Change Password</h2>
        <p className="text-xs text-[#7D5B4B] mt-1">
          Keep your account secure with a strong, unique password.
        </p>

        <form onSubmit={handlePasswordSave} className="mt-5 space-y-4 max-w-md">
          <Input
            label="Current password"
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            leftIcon={<Lock className="w-4 h-4" />}
          />
          <Input
            label="New password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            leftIcon={<Lock className="w-4 h-4" />}
          />
          <Input
            label="Confirm new password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            leftIcon={<Lock className="w-4 h-4" />}
            error={passwordError}
          />
          <Button type="submit" variant="secondary" isLoading={savingPassword}>
            Update Password
          </Button>
        </form>
      </Card>

      {/* Danger Zone */}
      <Card tone="cream" className="p-6 border-[#B8412C]/25">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#B8412C] mt-0.5 shrink-0" />
            <div>
              <h2 className="font-display text-lg font-semibold text-[#563729]">Delete Account</h2>
              <p className="text-xs text-[#7D5B4B] mt-0.5">
                Permanently remove your account, shortened links, and click analytics.
              </p>
            </div>
          </div>
          <Button variant="danger" onClick={() => setDeleteModalOpen(true)}>
            Delete Account
          </Button>
        </div>
      </Card>

      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete your account?"
        description="All links and analytics data will be permanently removed."
        maxWidth="max-w-sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-[#7D5B4B]">
            Are you sure you want to proceed? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-2.5">
            <Button variant="ghost" onClick={() => setDeleteModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" isLoading={isDeleting} onClick={handleDeleteAccount}>
              Confirm Delete
            </Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
};
