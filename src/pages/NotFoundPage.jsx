import { Link } from 'react-router';

function NotFoundPage() {
  return (
    <div>
      <p>This page could not be found.</p>
      <Link to="/">Back to Home</Link>
    </div>
  )

}

export default NotFoundPage;