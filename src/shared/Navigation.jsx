import { NavLink } from 'react-router';
import { useAuth } from '../contexts/AuthContext.jsx';

function Navigation() {
  const { isAuthenticated } = useAuth();

  function navLinkStyle({ isActive }) {
    return (
      isActive ? {
        fontWeight: 'bold',
        textDecoration: 'underline',
      } : {
        fontWeight: 'normal',
        textDecoration: 'none',
      }
    )
  }

  return (
    <nav> 
      {
        isAuthenticated 
        ? 
        <ul style={{listStyle: 'none', display: 'flex', gap: '1rem', padding: 0}}>
          <li><NavLink to="/about" style={navLinkStyle}>About</NavLink></li>
          <li><NavLink to="/todos" style={navLinkStyle}>Todos</NavLink></li>
          <li><NavLink to="/profile" style={navLinkStyle}>Profile</NavLink></li> 
        </ul>
        : 
        <ul style={{listStyle: 'none', display: 'flex', gap: '1rem', padding: 0}}>
          <li><NavLink to="/about" style={navLinkStyle}>About</NavLink></li>
          <li><NavLink to="/login" style={navLinkStyle}>Login</NavLink></li>
        </ul>
      }
    </nav>
  )
}

export default Navigation;