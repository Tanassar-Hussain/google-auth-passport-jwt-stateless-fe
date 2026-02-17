import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { authAPI } from '../api/auth';

export const AuthCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  useEffect(() => {
    const token = searchParams.get('token');

    if (token) {
      // Decode JWT to get user info (basic decode, not verification)
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));

        setAuth(token, {
          id: payload.id,
          email: payload.email,
          displayName: payload.displayName,
        });

        // Fetch full user profile
        authAPI.getUserProfile().then((profile) => {
          setAuth(token, profile);
        }).catch((error) => {
          console.error('Failed to fetch user profile:', error);
        });

        navigate('/dashboard');
      } catch (error) {
        console.error('Invalid token:', error);
        navigate('/');
      }
    } else {
      navigate('/');
    }
  }, [searchParams, navigate, setAuth]);

  return (
    <div className="callback-container">
      <div className="loading-spinner">
        <div className="spinner"></div>
        <p>Completing sign in...</p>
      </div>
    </div>
  );
};
