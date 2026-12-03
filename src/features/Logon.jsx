import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import TextInputWithLabel from '../shared/TextInputWithLabel.jsx';

function Logon() {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");  
  const [authError, setAuthError] = useState("");
  const [isLoggingOn, setIsLoggingOn] = useState(false);

  async function handleSubmit (event) {
    event.preventDefault();
    setIsLoggingOn(true);

    const { success, error } = await login(email, password);
    if (!success) {
      setAuthError(`Error: ${error.name} | ${error.message}`);
    }
    setIsLoggingOn(false);
  }

  return (
    <form onSubmit={handleSubmit}> 
      { authError && <p>Login error</p> }
      <TextInputWithLabel
        elementId="email"
        labelText="Email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        isRequired={true}
      />
      <TextInputWithLabel
        elementId="password"
        labelText="Password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        isRequired={true}
      />
      <button 
        type="submit"
        disabled={isLoggingOn}
      >{isLoggingOn ? "Is Loading..." : "Log On" }</button>
    </form>
  )
}

export default Logon;