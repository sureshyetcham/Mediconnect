import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../services/api";

function ConsultationForm({ patientId, onSaved }) {
  const [form, setForm] = useState({ symptoms: "", diagnosis: "", treatment_notes: "", follow_up_date: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await api.post("/records/consultations/", {
        patient: patientId,
        occurred_at: new Date().toISOString(),
        ...form,
        follow_up_date: form.follow_up_date || null,
      });
      setForm({ symptoms: "", diagnosis: "", treatment_notes: "", follow_up_date: "" });
      onSaved();
    } catch (err) {
      setError(err.response?.data?.detail || "Could not save this consultation.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      {error && <div className="alert alert-danger py-2 small">{error}</div>}
      <label className="form-label">Symptoms</label>
      <textarea className="form-control mb-2" rows={2} value={form.symptoms} onChange={(e) => update("symptoms", e.target.value)} />
      <label className="form-label">Diagnosis</label>
      <textarea className="form-control mb-2" rows={2} value={form.diagnosis} onChange={(e) => update("diagnosis", e.target.value)} />
      <label className="form-label">Treatment notes</label>
      <textarea
        className="form-control mb-2"
        rows={2}
        value={form.treatment_notes}
        onChange={(e) => update("treatment_notes", e.target.value)}
      />
      <label className="form-label">Follow-up date (optional)</label>
      <input
        type="date"
        className="form-control mb-3"
        value={form.follow_up_date}
        onChange={(e) => update("follow_up_date", e.target.value)}
      />
      <button className="btn btn-primary btn-sm" disabled={saving}>
        {saving ? "Saving..." : "Add consultation"}
      </button>
    </form>
  );
}

function PrescriptionForm({ patientId, consultations, onSaved }) {
  const [consultationId, setConsultationId] = useState("");
  const [notes, setNotes] = useState("");
  const [validUntil, setValidUntil] = useState("");
  const [items, setItems] = useState([{ medication_name: "", dosage: "", frequency: "", duration: "", instructions: "" }]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function updateItem(idx, field, value) {
    setItems((list) => list.map((it, i) => (i === idx ? { ...it, [field]: value } : it)));
  }

  function addItem() {
    setItems((list) => [...list, { medication_name: "", dosage: "", frequency: "", duration: "", instructions: "" }]);
  }

  function removeItem(idx) {
    setItems((list) => list.filter((_, i) => i !== idx));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await api.post("/prescriptions/", {
        patient: patientId,
        consultation: consultationId || null,
        notes,
        valid_until: validUntil || null,
        items,
      });
      setNotes("");
      setValidUntil("");
      setItems([{ medication_name: "", dosage: "", frequency: "", duration: "", instructions: "" }]);
      onSaved();
    } catch (err) {
      setError(err.response?.data?.detail || "Could not save this prescription.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit}>
      {error && <div className="alert alert-danger py-2 small">{error}</div>}
      <label className="form-label">Link to consultation (optional)</label>
      <select className="form-select mb-2" value={consultationId} onChange={(e) => setConsultationId(e.target.value)}>
        <option value="">None</option>
        {consultations.map((c) => (
          <option key={c.id} value={c.id}>
            {new Date(c.occurred_at).toLocaleDateString()} — {c.diagnosis || "Consultation"}
          </option>
        ))}
      </select>

      {items.map((item, idx) => (
        <div key={idx} className="border rounded p-2 mb-2">
          <div className="row g-2">
            <div className="col-6">
              <input
                className="form-control form-control-sm mb-1"
                placeholder="Medicine name"
                value={item.medication_name}
                onChange={(e) => updateItem(idx, "medication_name", e.target.value)}
                required
              />
            </div>
            <div className="col-6">
              <input
                className="form-control form-control-sm mb-1"
                placeholder="Dosage (e.g. 500mg)"
                value={item.dosage}
                onChange={(e) => updateItem(idx, "dosage", e.target.value)}
                required
              />
            </div>
            <div className="col-6">
              <input
                className="form-control form-control-sm mb-1"
                placeholder="Frequency (e.g. Twice a day)"
                value={item.frequency}
                onChange={(e) => updateItem(idx, "frequency", e.target.value)}
                required
              />
            </div>
            <div className="col-6">
              <input
                className="form-control form-control-sm mb-1"
                placeholder="Duration (e.g. 5 days)"
                value={item.duration}
                onChange={(e) => updateItem(idx, "duration", e.target.value)}
              />
            </div>
            <div className="col-12">
              <input
                className="form-control form-control-sm"
                placeholder="Instructions (optional)"
                value={item.instructions}
                onChange={(e) => updateItem(idx, "instructions", e.target.value)}
              />
            </div>
          </div>
          {items.length > 1 && (
            <button type="button" className="btn btn-link btn-sm text-danger p-0 mt-1" onClick={() => removeItem(idx)}>
              Remove medicine
            </button>
          )}
        </div>
      ))}
      <button type="button" className="btn btn-outline-secondary btn-sm mb-3" onClick={addItem}>
        + Add another medicine
      </button>

      <label className="form-label">Valid until (optional)</label>
      <input type="date" className="form-control mb-2" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} />
      <label className="form-label">Notes</label>
      <textarea className="form-control mb-3" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
      <button className="btn btn-primary btn-sm" disabled={saving}>
        {saving ? "Saving..." : "Save prescription"}
      </button>
    </form>
  );
}

export default function DoctorPatientRecord() {
  const { patientId } = useParams();
  const [profile, setProfile] = useState(null);
  const [consultations, setConsultations] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  function loadAll() {
    setLoading(true);
    setError("");
    Promise.all([
      api.get(`/patients/${patientId}/`),
      api.get("/records/consultations/", { params: { patient: patientId } }),
      api.get("/prescriptions/", { params: { patient: patientId } }),
    ])
      .then(([profileRes, consultRes, rxRes]) => {
        setProfile(profileRes.data);
        setConsultations(consultRes.data.results ?? consultRes.data);
        setPrescriptions(rxRes.data.results ?? rxRes.data);
      })
      .catch((err) => {
        setError(
          err.response?.data?.detail ||
            "You do not have access to this patient's record. You need a shared appointment first."
        );
      })
      .finally(() => setLoading(false));
  }

  useEffect(loadAll, [patientId]);

  if (loading) return <p className="text-muted">Loading...</p>;
  if (error) return <div className="alert alert-warning">{error}</div>;
  if (!profile) return null;

  return (
    <div>
      <h4 className="mb-1">
        {profile.first_name} {profile.last_name}
      </h4>
      <p className="text-muted small mb-4">
        Patient code: {profile.patient_code} &middot; Blood group: {profile.blood_group} &middot; {profile.email}
      </p>

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <div className="card cv-card h-100">
            <div className="card-body small">
              <h6 className="card-title">Health summary</h6>
              <p className="mb-1">
                <strong>Allergies:</strong> {profile.allergies || "None recorded"}
              </p>
              <p className="mb-1">
                <strong>Existing conditions:</strong> {profile.existing_conditions || "None recorded"}
              </p>
              <p className="mb-0">
                <strong>Current medications:</strong> {profile.current_medications || "None recorded"}
              </p>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card cv-card h-100">
            <div className="card-body">
              <h6 className="card-title">Add consultation</h6>
              <ConsultationForm patientId={profile.id} onSaved={loadAll} />
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card cv-card h-100">
            <div className="card-body">
              <h6 className="card-title">Write prescription</h6>
              <PrescriptionForm patientId={profile.id} consultations={consultations} onSaved={loadAll} />
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-md-6">
          <h6>Consultation history</h6>
          {consultations.length === 0 ? (
            <p className="text-muted small">No consultations yet.</p>
          ) : (
            consultations.map((c) => (
              <div className="cv-timeline-item" key={c.id}>
                <div className="d-flex justify-content-between">
                  <strong className="small">{c.diagnosis || "Consultation"}</strong>
                  <span className="small text-muted">{new Date(c.occurred_at).toLocaleString()}</span>
                </div>
                {c.symptoms && <p className="small mb-0">Symptoms: {c.symptoms}</p>}
                {c.treatment_notes && <p className="small mb-0">Treatment: {c.treatment_notes}</p>}
              </div>
            ))
          )}
        </div>
        <div className="col-md-6">
          <h6>Prescriptions</h6>
          {prescriptions.length === 0 ? (
            <p className="text-muted small">No prescriptions yet.</p>
          ) : (
            prescriptions.map((rx) => (
              <div className="card cv-card mb-2" key={rx.id}>
                <div className="card-body py-2">
                  <div className="small text-muted mb-1">{new Date(rx.created_at).toLocaleDateString()}</div>
                  <ul className="mb-0 small ps-3">
                    {rx.items.map((it) => (
                      <li key={it.id}>
                        {it.medication_name} — {it.dosage}, {it.frequency}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
