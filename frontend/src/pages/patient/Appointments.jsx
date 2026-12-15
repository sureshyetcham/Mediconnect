import { useEffect, useState } from "react";
import api from "../../services/api";

function StatusBadge({ status }) {
  return <span className={`badge badge-status-${status}`}>{status}</span>;
}

export default function PatientAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  function load() {
    setLoading(true);
    api
      .get("/appointments/")
      .then(({ data }) => setAppointments(data.results ?? data))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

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

  return (
    <div>
      <h4 className="mb-3">My appointments</h4>
      {loading ? (
        <p className="text-muted">Loading...</p>
      ) : appointments.length === 0 ? (
        <p className="text-muted">You have no appointments yet.</p>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle bg-white cv-card">
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Date &amp; time</th>
                <th>Reason</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((a) => (
                <tr key={a.id}>
                  <td>Dr. {a.doctor_name}</td>
                  <td>{new Date(a.starts_at).toLocaleString()}</td>
                  <td>{a.reason || "-"}</td>
                  <td>
                    <StatusBadge status={a.status} />
                  </td>
                  <td>
                    {a.status === "booked" && (
                      <button
                        className="btn btn-outline-danger btn-sm"
                        disabled={busyId === a.id}
                        onClick={() => cancel(a.id)}
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
