import { useEffect, useState } from "react";
import api from "../../services/api";

const weekdayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function DoctorAvailability() {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ weekday: 0, start_time: "09:00", end_time: "13:00", slot_minutes: 20 });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function load() {
    setLoading(true);
    api
      .get("/appointments/availability/")
      .then(({ data }) => setSlots(data.results ?? data))
      .finally(() => setLoading(false));
  }

  useEffect(load, []);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await api.post("/appointments/availability/", form);
      load();
    } catch (err) {
      const data = err.response?.data;
      const firstError = data ? Object.values(data)[0] : null;
      setError(Array.isArray(firstError) ? firstError[0] : firstError || "Could not save this slot.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h4 className="mb-3">Weekly availability</h4>
      <p className="text-muted small">
        Patients can only book appointments inside the windows you set here.
      </p>

      <div className="row g-3">
        <div className="col-lg-5">
          <div className="card cv-card">
            <div className="card-body">
              <h6 className="card-title">Add a slot</h6>
              {error && <div className="alert alert-danger py-2 small">{error}</div>}
              <form onSubmit={onSubmit}>
                <label className="form-label">Weekday</label>
                <select
                  className="form-select mb-2"
                  value={form.weekday}
                  onChange={(e) => update("weekday", Number(e.target.value))}
                >
                  {weekdayNames.map((name, idx) => (
                    <option key={idx} value={idx}>
                      {name}
                    </option>
                  ))}
                </select>
                <div className="row g-2">
                  <div className="col-6">
                    <label className="form-label">Start time</label>
                    <input
                      type="time"
                      className="form-control mb-2"
                      value={form.start_time}
                      onChange={(e) => update("start_time", e.target.value)}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label">End time</label>
                    <input
                      type="time"
                      className="form-control mb-2"
                      value={form.end_time}
                      onChange={(e) => update("end_time", e.target.value)}
                    />
                  </div>
                </div>
                <label className="form-label">Slot length (minutes)</label>
                <input
                  type="number"
                  min={5}
                  className="form-control mb-3"
                  value={form.slot_minutes}
                  onChange={(e) => update("slot_minutes", Number(e.target.value))}
                />
                <button className="btn btn-primary w-100" disabled={submitting}>
                  {submitting ? "Saving..." : "Add slot"}
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="card cv-card">
            <div className="card-body">
              <h6 className="card-title">Your current slots</h6>
              {loading ? (
                <p className="text-muted small mb-0">Loading...</p>
              ) : slots.length === 0 ? (
                <p className="text-muted small mb-0">You haven't added any availability yet.</p>
              ) : (
                <table className="table table-sm">
                  <thead>
                    <tr>
                      <th>Day</th>
                      <th>Start</th>
                      <th>End</th>
                      <th>Slot</th>
                    </tr>
                  </thead>
                  <tbody>
                    {slots.map((s) => (
                      <tr key={s.id}>
                        <td>{weekdayNames[s.weekday]}</td>
                        <td>{s.start_time.slice(0, 5)}</td>
                        <td>{s.end_time.slice(0, 5)}</td>
                        <td>{s.slot_minutes} min</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
