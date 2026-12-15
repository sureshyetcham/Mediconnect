import { useEffect, useState } from "react";
import api from "../../services/api";

function BookModal({ doctor, onClose, onBooked }) {
  const [slots, setSlots] = useState([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get("/appointments/availability/", { params: { doctor: doctor.id } })
      .then(({ data }) => setSlots(data.results ?? data))
      .finally(() => setLoading(false));
  }, [doctor.id]);

  const weekdayNames = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  async function onSubmit(e) {
    e.preventDefault();
    if (!selectedDate || !selectedTime) {
      setError("Please choose a date and time.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const startsAt = new Date(`${selectedDate}T${selectedTime}:00`);
      await api.post("/appointments/", {
        doctor: doctor.id,
        starts_at: startsAt.toISOString(),
        reason,
      });
      onBooked();
    } catch (err) {
      setError(err.response?.data?.non_field_errors?.[0] || err.response?.data?.detail || "Could not book this slot.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal show d-block" style={{ background: "rgba(0,0,0,0.5)" }} onClick={onClose}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">Book with Dr. {doctor.name}</h5>
            <button className="btn-close" onClick={onClose} />
          </div>
          <div className="modal-body">
            {loading ? (
              <p className="text-muted">Loading availability...</p>
            ) : slots.length === 0 ? (
              <p className="text-muted">This doctor has not set up availability yet.</p>
            ) : (
              <form onSubmit={onSubmit}>
                {error && <div className="alert alert-danger py-2">{error}</div>}
                <p className="small text-muted mb-2">Available weekdays &amp; hours:</p>
                <ul className="small mb-3">
                  {slots.map((s) => (
                    <li key={s.id}>
                      {weekdayNames[s.weekday]}: {s.start_time.slice(0, 5)} - {s.end_time.slice(0, 5)} (
                      {s.slot_minutes} min slots)
                    </li>
                  ))}
                </ul>
                <label className="form-label">Date</label>
                <input
                  type="date"
                  className="form-control mb-2"
                  min={new Date().toISOString().slice(0, 10)}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  required
                />
                <label className="form-label">Time</label>
                <input
                  type="time"
                  className="form-control mb-2"
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  required
                />
                <label className="form-label">Reason for visit</label>
                <input className="form-control mb-3" value={reason} onChange={(e) => setReason(e.target.value)} />
                <button className="btn btn-primary w-100" disabled={submitting}>
                  {submitting ? "Booking..." : "Confirm booking"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function SymptomChecker({ onSuggest }) {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function check() {
    setError("");
    setResult(null);
    try {
      const { data } = await api.post("/triage/", { symptoms: text });
      setResult(data);
      onSuggest(data.specialization);
    } catch {
      setError("Could not check. Please describe your symptoms in a few words.");
    }
  }

  return (
    <div className="card mb-3">
      <div className="card-body">
        <label className="form-label">Not sure whom to see? Describe your symptoms</label>
        <div className="input-group">
          <input className="form-control" value={text} maxLength={500} onChange={(e) => setText(e.target.value)} />
          <button className="btn btn-outline-primary" onClick={check} disabled={text.trim().length < 3}>Suggest</button>
        </div>
        {result && <p className="small mt-2 mb-0">Suggested: <b>{result.specialization.replace("-", " ")}</b>. This is not a diagnosis.</p>}
        {result?.urgent && <div className="alert alert-danger py-2 mt-2 mb-0">This may be an emergency. Call 108 or go to the nearest hospital now.</div>}
        {error && <p className="small text-danger mt-2 mb-0">{error}</p>}
      </div>
    </div>
  );
}

export default function FindDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [search, setSearch] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [loading, setLoading] = useState(true);
  const [bookingDoctor, setBookingDoctor] = useState(null);
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    api.get("/doctors/specializations/").then(({ data }) => setSpecializations(data.results ?? data));
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (specialization) params.specialization = specialization;
    api
      .get("/doctors/", { params })
      .then(({ data }) => active && setDoctors(data.results ?? data))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [search, specialization]);

  return (
    <div>
      <h4 className="mb-3">Find a doctor</h4>
      {successMsg && <div className="alert alert-success">{successMsg}</div>}
      <SymptomChecker onSuggest={setSpecialization} />
      <div className="row g-2 mb-3">
        <div className="col-md-6">
          <input
            className="form-control"
            placeholder="Search by name, city, hospital..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="col-md-4">
          <select className="form-select" value={specialization} onChange={(e) => setSpecialization(e.target.value)}>
            <option value="">All specializations</option>
            {specializations.map((s) => (
              <option key={s.id} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <p className="text-muted">Loading...</p>
      ) : doctors.length === 0 ? (
        <p className="text-muted">No doctors match your search.</p>
      ) : (
        <div className="row g-3">
          {doctors.map((d) => (
            <div className="col-md-6" key={d.id}>
              <div className="card cv-card h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <h5 className="card-title mb-1">Dr. {d.name}</h5>
                      <p className="text-muted small mb-1">
                        {d.hospital_name || "Independent practice"} &middot; {d.city}
                      </p>
                    </div>
                    {!d.is_accepting_patients && <span className="badge bg-secondary">Not accepting</span>}
                  </div>
                  <p className="small mb-1">
                    {d.specializations.map((s) => s.name).join(", ") || "General practice"}
                  </p>
                  <p className="small text-muted mb-2">
                    {d.years_of_experience} yrs experience &middot; Fee: &#8377;{d.consultation_fee}
                  </p>
                  {d.bio && <p className="small mb-2">{d.bio}</p>}
                  <button
                    className="btn btn-primary btn-sm"
                    disabled={!d.is_accepting_patients}
                    onClick={() => setBookingDoctor(d)}
                  >
                    Book appointment
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {bookingDoctor && (
        <BookModal
          doctor={bookingDoctor}
          onClose={() => setBookingDoctor(null)}
          onBooked={() => {
            setBookingDoctor(null);
            setSuccessMsg(`Appointment requested with Dr. ${bookingDoctor.name}. Check "My appointments" for details.`);
          }}
        />
      )}
    </div>
  );
}
