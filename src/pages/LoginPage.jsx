import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useNavigate, useLocation } from 'react-router';
import TextInputWithLabel from '../shared/TextInputWithLabel.jsx';

function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");  
  const [authError, setAuthError] = useState("");
  const [isLoggingOn, setIsLoggingOn] = useState(false);

  const from = location.state?.from?.pathname || "/todos";

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true});
    }
  }, [isAuthenticated, navigate, from]);

  async function handleSubmit (event) {
    event.preventDefault();
    setIsLoggingOn(true);

    const { success, error } = await login(email, password);
    if (!success) {
      setAuthError(`Error: ${error}`);
    }
    setIsLoggingOn(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2"> 
      { authError && <p>Login error</p> }
      <div>
        <TextInputWithLabel
          elementId="email"
          labelText="Email:"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          isRequired={true}
        />
      </div>
      <div>
        <TextInputWithLabel
          elementId="password"
          labelText="Password:"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          isRequired={true}
        />
      </div>
      <div>
        <button 
          type="submit"
          disabled={isLoggingOn}
          className="btn btn-outline"
        >{isLoggingOn ? "Is Loading..." : "Log On" }</button>
      </div>
    </form>
  )
}

export default LoginPage;