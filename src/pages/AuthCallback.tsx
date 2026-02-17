import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { authAPI } from '../api/auth';

export const AuthCallback = () => {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  useEffect(() => {
    // Cookies are set by the backend redirect — just fetch the user profile
    authAPI.getUserProfile()
      .then((user) => {
        setAuth(user);
        navigate('/dashboard');
      })
      .catch((error) => {
        console.error('Auth callback failed:', error);
        navigate('/');
      });
  }, [navigate, setAuth]);

  return (
    <div className="callback-container">
      <div className="loading-spinner">
        <div className="spinner"></div>
        <p>Completing sign in...</p>
      </div>
    </div>
  );
};
