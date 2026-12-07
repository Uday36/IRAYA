import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { adminService } from '@/services/adminService';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useAppDispatch } from '@/hooks/useAppDispatch';
import { useAppSelector } from '@/hooks/useAppSelector';
import { setCredentials, setUser } from '@/store/slices/authSlice';

const AdminProfilePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector((state) => state.auth.user);

  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    let active = true;
    adminService
      .getProfile()
      .then((admin) => {
        if (!active) return;
        setName(admin.name);
        setEmail(admin.email);
        setIsActive(admin.isActive);
      })
      .catch(() => toast.error('Failed to load Admin profile'))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const updated = await adminService.updateProfile({ name, email });
      dispatch(setUser(updated));
      toast.success('Admin profile updated');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Failed to update profile';
      toast.error(msg);
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('New password and confirmation do not match');
      return;
    }
    setSavingPassword(true);
    try {
      const { token } = await adminService.changePassword({
        currentPassword,
        newPassword,
      });
      if (currentUser) {
        dispatch(setCredentials({ user: currentUser, token }));
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Password updated. Previous sessions invalidated.');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || 'Failed to change password';
      toast.error(msg);
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Admin Profile — IRAYA</title>
      </Helmet>

      <div className="max-w-3xl space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-light" style={{ fontFamily: 'var(--font-serif)' }}>
              Admin Account
            </h1>
            <p className="text-xs text-[#77736D] mt-1">
              Manage your administrator profile and security credentials.
            </p>
          </div>
          <Badge variant={isActive ? 'success' : 'error'}>
            {isActive ? 'Active Admin' : 'Inactive'}
          </Badge>
        </div>

        {/* Profile Form */}
        <form
          onSubmit={handleProfileSubmit}
          className="bg-white border border-[#DEDAD2] p-6 space-y-4"
        >
          <h2 className="text-lg font-light" style={{ fontFamily: 'var(--font-serif)' }}>
            Profile Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Full Name"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label="Email Address"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <Button type="submit" isLoading={savingProfile}>
            Save Profile
          </Button>
        </form>

        {/* Password Change Form */}
        <form
          onSubmit={handlePasswordSubmit}
          className="bg-white border border-[#DEDAD2] p-6 space-y-4"
        >
          <h2 className="text-lg font-light" style={{ fontFamily: 'var(--font-serif)' }}>
            Change Password
          </h2>
          <p className="text-xs text-[#77736D]">
            Minimum 8 characters with at least one uppercase letter, one lowercase letter, and one number.
          </p>
          <Input
            label="Current Password"
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="New Password"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <Input
              label="Confirm New Password"
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <Button type="submit" isLoading={savingPassword}>
            Update Password
          </Button>
        </form>
      </div>
    </>
  );
};

export default AdminProfilePage;
