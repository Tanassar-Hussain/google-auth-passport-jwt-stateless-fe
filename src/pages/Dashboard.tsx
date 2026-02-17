import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { authAPI } from '../api/auth';
import { useIdleTimeout } from '../hooks/useIdleTimeout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { UserProfile } from '../types/user';

export const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout: storeLogout } = useAuthStore();
  const [profile, setProfile] = useState<UserProfile | null>(user);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await authAPI.getUserProfile();
        setProfile(data);
      } catch (error) {
        console.error('Failed to fetch profile:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      await authAPI.logout();
      storeLogout();
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
      storeLogout();
      navigate('/');
    }
  }, [storeLogout, navigate]);

  // Auto-logout after 30 seconds of inactivity
  useIdleTimeout(handleLogout, 30_000);

  const [refreshStatus, setRefreshStatus] = useState<string | null>(null);

  const handleRefreshToken = async () => {
    try {
      setRefreshStatus('Refreshing...');
      await authAPI.refresh();
      setRefreshStatus('Token refreshed!');
    } catch (error) {
      console.error('Token refresh failed:', error);
      setRefreshStatus('Refresh failed');
    } finally {
      setTimeout(() => setRefreshStatus(null), 2000);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-muted border-t-primary rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-[80vh]">
      <Card className="w-full max-w-[500px] text-center">
        <CardHeader>
          <CardTitle className="text-2xl">Dashboard</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {profile && (
            <div className="rounded-lg bg-muted/50 p-6 space-y-3">
              {profile.photo && (
                <img
                  src={profile.photo}
                  alt={profile.displayName}
                  className="w-24 h-24 rounded-full mx-auto border-3 border-primary"
                />
              )}
              <div>
                <h2 className="text-xl font-semibold">{profile.displayName}</h2>
                <p className="text-muted-foreground">{profile.email}</p>
                <p className="text-sm text-muted-foreground/70 mt-1">ID: {profile.id}</p>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3">
            <Button
              onClick={handleRefreshToken}
              variant="outline"
              className="w-full cursor-pointer"
            >
              {refreshStatus || 'Refresh Token'}
            </Button>
            <Button
              onClick={handleLogout}
              variant="destructive"
              className="w-full cursor-pointer"
            >
              Sign Out
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
