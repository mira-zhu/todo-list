import { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useNavigate, useLocation } from 'react-router';

function RequireAuth({children}) {

  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login", { 
        replace: true,
        state: { from: location },
      });
    }
  }, [navigate, location, isAuthenticated]);

  return (
    <>
      { isAuthenticated ? children : "Loading..."}
    </>
  )
}

export default RequireAuth;