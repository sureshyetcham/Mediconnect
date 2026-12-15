import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const links = {
  patient: [
    ["/app/patient", "Home"],
    ["/app/patient/find-doctors", "Find doctors"],
    ["/app/patient/appointments", "My appointments"],
    ["/app/patient/records", "Medical records"],
    ["/app/patient/prescriptions", "Prescriptions"],
    ["/app/patient/profile", "My profile"],
    ["/app/hospitals", "Hospitals"],
    ["/app/audit", "Access log"],
  ],
  doctor: [
    ["/app/doctor", "Home"],
    ["/app/doctor/availability", "Availability"],
    ["/app/doctor/profile", "My profile"],
    ["/app/hospitals", "Hospitals"],
    ["/app/audit", "Access log"],
  ],
};

export default function AppLayout() {
  const { user, logout } = useAuth();
  const nav = links[user?.role] || [];

  return (
    <div className="cv-shell">
      <nav className="navbar navbar-expand-lg cv-nav">
        <div className="container-fluid">
          <Link className="navbar-brand fw-semibold" to="/app">
            <span className="cv-logo">
              <i className="bi bi-heart-pulse-fill" />
            </span>
            MediConnect
          </Link>
          <button className="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#nav">
            <span className="navbar-toggler-icon" />
          </button>
          <div className="collapse navbar-collapse" id="nav">
            <ul className="navbar-nav me-auto">
              {nav.map(([to, label]) => (
                <li className="nav-item" key={to}>
                  <NavLink className="nav-link" to={to} end>
                    {label}
                  </NavLink>
                </li>
              ))}
            </ul>
            <span className="cv-avatar me-2">{(user?.first_name || user?.email || "?")[0].toUpperCase()}</span>
            <span className="me-3 small">
              <b>{user?.first_name || user?.email}</b>
              <span className="text-muted text-capitalize"> &middot; {user?.role}</span>
            </span>
            <button className="btn btn-outline-secondary btn-sm" onClick={logout}>
              Sign out
            </button>
          </div>
        </div>
      </nav>
      <main className="container py-4">
        <Outlet />
      </main>
    </div>
  );
}