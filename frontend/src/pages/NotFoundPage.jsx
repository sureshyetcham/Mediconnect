import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="cv-auth">
      <div className="text-center text-white">
        <h1 className="display-4">404</h1>
        <p>Page not found.</p>
        <Link to="/login" className="btn btn-light">
          Go to login
        </Link>
      </div>
    </div>
  );
}
