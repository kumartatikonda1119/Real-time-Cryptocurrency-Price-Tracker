import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, User as UserIcon, Shield, Moon, Sun, Monitor, Bell, KeyRound } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useUIStore } from '@/store/useUIStore';
import { authApi } from '@/services/authApi';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Link } from 'react-router-dom';

const SettingsPage: React.FC = () => {
  const { user, updateUser, isAuthenticated } = useAuthStore();
  const { theme, toggleTheme } = useUIStore();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [isUpdating, setIsUpdating] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;

    setIsUpdating(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const updatedUser = await authApi.updateProfile({ name, email });
      updateUser(updatedUser);
      setSuccessMsg('Profile updated successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsUpdating(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <Card hover={false} className="flex flex-col items-center justify-center text-center p-12 bg-surface/20 min-h-[400px]">
        <div className="w-16 h-16 rounded-full bg-white/[0.02] border border-border/50 flex items-center justify-center mb-4 text-muted">
          <Settings className="w-8 h-8" />
        </div>
        <h3 className="font-bold text-lg mb-1">Account Settings</h3>
        <p className="text-muted text-sm max-w-sm mb-6">
          Log in or register to configure your preferences, update credentials, and manage notification settings.
        </p>
        <Link to="/auth">
          <Button variant="primary">Log In / Sign Up</Button>
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Settings className="w-6 h-6 text-primary" />
          Settings
        </h1>
        <p className="text-muted text-sm">Configure your personal preferences and account settings</p>
      </div>

      {/* Grid Settings Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column Tabs Sidebar */}
        <div className="space-y-2 md:col-span-1">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium bg-primary/10 text-primary cursor-pointer">
            <UserIcon className="w-5 h-5" />
            <span>Profile Details</span>
          </div>
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted hover:text-white hover:bg-white/5 cursor-pointer transition-colors">
            <Shield className="w-5 h-5" />
            <span>Security & API</span>
          </div>
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted hover:text-white hover:bg-white/5 cursor-pointer transition-colors">
            <Bell className="w-5 h-5" />
            <span>Alert Prefs</span>
          </div>
        </div>

        {/* Right Column Content Areas */}
        <div className="md:col-span-2 space-y-6">
          {/* Profile Card */}
          <Card hover={false}>
            <h3 className="font-bold text-base mb-4 flex items-center gap-2">
              <UserIcon className="w-4 h-4 text-muted" /> Profile Details
            </h3>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-muted">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                    required
                  />
                </div>
              </div>

              {successMsg && <p className="text-xs font-semibold text-success">{successMsg}</p>}
              {errorMsg && <p className="text-xs font-semibold text-danger">{errorMsg}</p>}

              <div className="pt-2 flex justify-end">
                <Button type="submit" variant="primary" loading={isUpdating}>
                  Update Profile
                </Button>
              </div>
            </form>
          </Card>

          {/* Theme Preference Card */}
          <Card hover={false}>
            <h3 className="font-bold text-base mb-4 flex items-center gap-2">
              {theme === 'dark' ? <Moon className="w-4 h-4 text-muted" /> : <Sun className="w-4 h-4 text-muted" />}
              Appearance Theme
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => {
                  if (theme === 'light') toggleTheme();
                }}
                className={`flex items-center justify-center gap-2 p-3.5 rounded-xl border text-sm font-semibold transition-all ${
                  theme === 'dark'
                    ? 'bg-primary/10 border-primary text-primary shadow-lg'
                    : 'bg-background border-border text-muted hover:text-white hover:bg-white/5'
                }`}
              >
                <Moon className="w-4 h-4" />
                <span>Dark Mode</span>
              </button>

              <button
                onClick={() => {
                  if (theme === 'dark') toggleTheme();
                }}
                className={`flex items-center justify-center gap-2 p-3.5 rounded-xl border text-sm font-semibold transition-all ${
                  theme === 'light'
                    ? 'bg-primary/10 border-primary text-primary shadow-lg'
                    : 'bg-background border-border text-muted hover:text-white hover:bg-white/5'
                }`}
              >
                <Sun className="w-4 h-4" />
                <span>Light Mode</span>
              </button>
            </div>
          </Card>

          {/* Dummy API / Security Card for design */}
          <Card hover={false}>
            <h3 className="font-bold text-base mb-4 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-muted" /> API Integrations
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 rounded-xl bg-background border border-border/50">
                <div>
                  <p className="text-sm font-bold">CoinGecko Demo Key</p>
                  <p className="text-xs text-muted mt-0.5">Configured in background environmental settings</p>
                </div>
                <Badge variant="success">Active</Badge>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-background border border-border/50">
                <div>
                  <p className="text-sm font-bold">Binance WebSocket Feed</p>
                  <p className="text-xs text-muted mt-0.5">Direct real-time pricing server connection</p>
                </div>
                <Badge variant="success">Connected</Badge>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
