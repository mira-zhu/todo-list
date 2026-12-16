import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';

function Logoff() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
 
  const [error, setError] = useState("");
  const [isLoggingOff, setIsLoggingOff] = useState(false);
  
  async function handleLogoff() {
    setIsLoggingOff(true);
    setError('');

    const result = await logout(token);

    if (result.success) {
      navigate('/login');
    } else {
      setError(result.error);
      setIsLoggingOff(false);
    }
  }
  
  return (
    <>
      <button
        onClick={handleLogoff}
        disabled={isLoggingOff}
        className="btn btn-outline"
      >
        { isLoggingOff ? "Logging off..." : "Log off"}
      </button>
      { error && <p>{error}</p>}
    </>
  )
}

export default Logoff;