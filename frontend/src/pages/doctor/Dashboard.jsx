import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

function StatusBadge({ status }) {
  return <span className={`badge badge-status-${status}`}>{status}</span>;
}

export default function DoctorDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [lookupCode, setLookupCode] = useState("");
  const [lookupError, setLookupError] = useState("");
  const [lookupResult, setLookupResult] = useState(null);

  function load() {
    setLoading(true);
    api
      .get("/appointments/")
      .then(({ data }) => setAppointments(data.results ?? data))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  const upcoming = appointments.filter((a) => a.status === "booked");

  async function complete(id) {
    setBusyId(id);
    try {
      await api.post(`/appointments/${id}/action/`, { action: "complete" });
      load();
    } finally {
      setBusyId(null);
    }
  }

  async function cancel(id) {
    if (!window.confirm("Cancel this appointment?")) return;
    setBusyId(id);
    try {
      await api.post(`/appointments/${id}/action/`, { action: "cancel" });
      load();
    } finally {
      setBusyId(null);
    }
  }

  async function onLookup(e) {
    e.preventDefault();
    setLookupError("");
    setLookupResult(null);
    if (!lookupCode.trim()) return;
    try {
      const { data } = await api.get(`/patients/lookup/${lookupCode.trim().toUpperCase()}/`);
      setLookupResult(data);
    } catch {
      setLookupError("No patient found with that code.");
    }
  }

  return (
    <div>
      <h4 className="mb-1">Welcome, Dr. {user?.first_name || user?.email}</h4>
      <p className="text-muted">Your appointments and quick patient lookup.</p>

      <div className="row g-3">
        <div className="col-lg-7">
          <div className="card cv-card h-100">
            <div className="card-body">
              <h6 className="card-title">Upcoming appointments</h6>
              {loading ? (
                <p className="text-muted small mb-0">Loading...</p>
              ) : upcoming.length === 0 ? (
                <p className="text-muted small mb-0">No upcoming appointments.</p>
              ) : (
                <div className="table-responsive">
                  <table className="table table-sm align-middle">
                    <thead>
                      <tr>
                        <th>Patient</th>
                        <th>When</th>
                        <th>Reason</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {upcoming.map((a) => (
                        <tr key={a.id}>
                          <td>
                            <Link to={`/app/doctor/patient/${a.patient}`}>{a.patient_name || a.patient_code}</Link>
                          </td>
                          <td className="small">{new Date(a.starts_at).toLocaleString()}</td>
                          <td className="small">{a.reason || "-"}</td>
                          <td className="text-end">
                            <button
                              className="btn btn-sm btn-outline-success me-1"
                              disabled={busyId === a.id}
                              onClick={() => complete(a.id)}
                            >
                              Complete
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              disabled={busyId === a.id}
                              onClick={() => cancel(a.id)}
                            >
                              Cancel
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card cv-card">
            <div className="card-body">
              <h6 className="card-title">Look up a patient</h6>
              <p className="small text-muted">
                Enter a patient's code to open their record (you need a shared appointment to view it).
              </p>
              <form onSubmit={onLookup} className="d-flex gap-2 mb-2">
                <input
                  className="form-control"
                  placeholder="e.g. P1A2B3C4"
                  value={lookupCode}
                  onChange={(e) => setLookupCode(e.target.value)}
                />
                <button className="btn btn-primary">Search</button>
              </form>
              {lookupError && <div className="alert alert-warning py-2 small">{lookupError}</div>}
              {lookupResult && (
                <div className="border rounded p-2 d-flex justify-content-between align-items-center">
                  <div>
                    <div className="fw-semibold small">{lookupResult.name}</div>
                    <div className="text-muted small">{lookupResult.email}</div>
                  </div>
                  <Link to={`/app/doctor/patient/${lookupResult.id}`} className="btn btn-sm btn-primary">
                    Open
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
