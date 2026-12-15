import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

function StatusBadge({ status }) {
  return <span className={`badge badge-status-${status}`}>{status}</span>;
}

const tiles = [
  ["/app/patient/find-doctors", "bi-search", "Find a doctor", "Search by specialty or symptoms", "#dbeafe", "#1d4ed8"],
  ["/app/patient/records", "bi-clipboard2-pulse", "Medical records", "Your consultation history", "#dcfce7", "#15803d"],
  ["/app/patient/prescriptions", "bi-capsule", "Prescriptions", "Medicines prescribed to you", "#fef3c7", "#b45309"],
];

export default function PatientDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/appointments/"), api.get("/records/consultations/")])
      .then(([apptRes, recRes]) => {
        if (!active) return;
        setAppointments((apptRes.data.results ?? apptRes.data).filter((a) => a.status === "booked"));
        setConsultations((recRes.data.results ?? recRes.data).slice(0, 3));
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <div className="cv-hero mb-4">
        <h3 className="mb-1">Welcome back, {user?.first_name || "there"}</h3>
        <p className="mb-3">Here's a quick look at your care today.</p>
        <div className="d-flex gap-4 align-items-center flex-wrap">
          <Link to="/app/patient/find-doctors" className="btn"><i className="bi bi-plus-lg me-1" />Book appointment</Link>
          <div><div className="cv-stat">{appointments.length}</div><small>Upcoming</small></div>
          <div><div className="cv-stat">{consultations.length}</div><small>Recent visits</small></div>
        </div>
      </div>

      <div className="row g-3 mb-4">
        {tiles.map(([to, icon, title, sub, bg, fg]) => (
          <div className="col-md-4" key={to}>
            <Link to={to} className="card cv-card cv-tile text-decoration-none h-100">
              <div className="cv-tile-icon" style={{ background: bg, color: fg }}><i className={`bi ${icon}`} /></div>
              <div className="fw-bold text-dark">{title}</div>
              <div className="small text-muted">{sub}</div>
            </Link>
          </div>
        ))}
      </div>

      {loading ? (
        <p className="text-muted">Loading...</p>
      ) : (
        <div className="row g-3">
          <div className="col-lg-6">
            <div className="card cv-card h-100">
              <div className="card-body">
                <h6 className="card-title d-flex justify-content-between">
                  Upcoming appointments
                  <Link to="/app/patient/appointments" className="small">View all</Link>
                </h6>
                {appointments.length === 0 ? (
                  <p className="text-muted small mb-0">No upcoming appointments.</p>
                ) : (
                  <ul className="list-unstyled mb-0">
                    {appointments.slice(0, 4).map((a) => (
                      <li key={a.id} className="border-bottom py-2">
                        <div className="d-flex justify-content-between">
                          <span>Dr. {a.doctor_name}</span>
                          <StatusBadge status={a.status} />
                        </div>
                        <div className="small text-muted">{new Date(a.starts_at).toLocaleString()}</div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="card cv-card h-100">
              <div className="card-body">
                <h6 className="card-title d-flex justify-content-between">
                  Recent consultations
                  <Link to="/app/patient/records" className="small">View all</Link>
                </h6>
                {consultations.length === 0 ? (
                  <p className="text-muted small mb-0">No consultations recorded yet.</p>
                ) : (
                  <ul className="list-unstyled mb-0">
                    {consultations.map((c) => (
                      <li key={c.id} className="border-bottom py-2">
                        <div className="fw-semibold small">{c.diagnosis || "Consultation"}</div>
                        <div className="small text-muted">
                          Dr. {c.doctor_name} &middot; {new Date(c.occurred_at).toLocaleDateString()}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}