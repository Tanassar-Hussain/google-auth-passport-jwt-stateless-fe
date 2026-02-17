import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { authAPI } from '../api/auth';
import { useIdleTimeout } from '../hooks/useIdleTimeout';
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
      <div className="dashboard-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-card">
        <h1>Dashboard</h1>

        {profile && (
          <div className="profile-section">
            {profile.photo && (
              <img
                src={profile.photo}
                alt={profile.displayName}
                className="profile-photo"
              />
            )}
            <div className="profile-info">
              <h2>{profile.displayName}</h2>
              <p className="email">{profile.email}</p>
              <p className="user-id">ID: {profile.id}</p>
         
            </div>
          </div>
        )}

        <button onClick={handleRefreshToken} className="refresh-button">
          {refreshStatus || 'Refresh Token'}
        </button>
        <button onClick={handleLogout} className="logout-button">
          Sign Out
        </button>
      </div>
    </div>
  );
};
