import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';

function ProfilePage() {
  const { email, token } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [todoStats, setTodoStats] = useState({
    total: 0,
    completed: 0,
    active: 0,
  });

  useEffect(() => {
    async function fetchTodoStats() {
      if (!token) return;

      try {
        setIsLoading(true);
        setError('');

        const options = {
          method: 'GET',
          headers: { 'X-CSRF-TOKEN': token },
          credentials: 'include',
        };

        const response = await fetch('/api/tasks?&limit=9999', options);

        if (response.status === 401) {
          throw new Error('Unauthorized');
        }

        if (!response.ok) {
          throw new Error('Failed to fetch todos');
        }

        const todos = await response.json();

        // Calculate statistics
        const total = todos.tasks.length;
        const completed = todos.tasks.filter((todo) => todo.isCompleted).length;
        const active = total - completed;

        setTodoStats({ total, completed, active });
      } catch (err) {
        setError(`Error loading statistics: ${err.message}`);
      } finally {
        setIsLoading(false);
      }
    }

    fetchTodoStats();
  }, [token]);

  return (
    <>
      { isLoading && "Loading..."}
      {error && <p>{error}</p>}
      <p><strong>User:</strong> {email}</p>
      <p><strong>Total:</strong> {todoStats.total}</p>
      {
        todoStats.total > 0 &&
        <>
          <p><strong>Completed:</strong> {todoStats.completed} ({(todoStats.completed / todoStats.total * 100).toFixed(1)}%)</p>
          <p><strong>Active:</strong> {todoStats.active} ({(todoStats.active / todoStats.total * 100).toFixed(1)}%)</p>
        </>
      }
      
    </>
  )

}

export default ProfilePage;