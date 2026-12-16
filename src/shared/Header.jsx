import Navigation from './Navigation.jsx';
import Logoff from '../features/Logoff.jsx';
import { useAuth } from '../contexts/AuthContext.jsx';

function Header() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="space-y-4 mb-5">
      <h1 className="text-2xl font-bold">Todo List</h1>
      <div className="flex items-center gap-4">
        <Navigation/>
        { isAuthenticated && <Logoff/> }
      </div>
    </div>
  )
}

export default Header;