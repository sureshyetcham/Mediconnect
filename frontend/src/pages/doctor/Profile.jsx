import { useEffect, useState } from "react";
import api from "../../services/api";

export default function DoctorProfilePage() {
  const [profile, setProfile] = useState(null);
  const [specializations, setSpecializations] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    Promise.all([api.get("/doctors/me/"), api.get("/doctors/specializations/"), api.get("/hospitals/")]).then(
      ([profileRes, specRes, hospRes]) => {
        setProfile(profileRes.data);
        setSpecializations(specRes.data.results ?? specRes.data);
        setHospitals(hospRes.data.results ?? hospRes.data);
        setLoading(false);
      }
    );
  }, []);

  function update(field, value) {
    setProfile((p) => ({ ...p, [field]: value }));
  }

  function toggleSpecialization(id) {
    setProfile((p) => {
      const current = p.specializations.map((s) => s.id);
      const has = current.includes(id);
      const nextIds = has ? current.filter((x) => x !== id) : [...current, id];
      return { ...p, specialization_ids: nextIds, specializations: specializations.filter((s) => nextIds.includes(s.id)) };
    });
  }

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const payload = {
        ...profile,
        specialization_ids: profile.specialization_ids ?? profile.specializations.map((s) => s.id),
      };
      const { data } = await api.patch("/doctors/me/", payload);
      setProfile(data);
      setMessage("Profile saved.");
    } catch {
      setMessage("Could not save your profile. Please check the fields.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-muted">Loading...</p>;
  if (!profile) return <p className="text-muted">Could not load your profile.</p>;

  const selectedIds = (profile.specialization_ids ?? profile.specializations.map((s) => s.id)) || [];

  return (
    <div>
      <h4 className="mb-3">My profile</h4>
      <div className="card cv-card" style={{ maxWidth: 640 }}>
        <div className="card-body">
          {message && <div className="alert alert-info py-2">{message}</div>}
          <form onSubmit={onSubmit}>
            <div className="row g-2">
              <div className="col-6">
                <label className="form-label">First name</label>
                <input
                  className="form-control mb-2"
                  value={profile.first_name || ""}
                  onChange={(e) => update("first_name", e.target.value)}
                />
              </div>
              <div className="col-6">
                <label className="form-label">Last name</label>
                <input
                  className="form-control mb-2"
                  value={profile.last_name || ""}
                  onChange={(e) => update("last_name", e.target.value)}
                />
              </div>
            </div>
            <label className="form-label">Email</label>
            <input className="form-control mb-2" value={profile.email || ""} disabled />
            <div className="row g-2">
              <div className="col-6">
                <label className="form-label">Phone</label>
                <input
                  className="form-control mb-2"
                  value={profile.phone || ""}
                  onChange={(e) => update("phone", e.target.value)}
                />
              </div>
              <div className="col-6">
                <label className="form-label">City</label>
                <input
                  className="form-control mb-2"
                  value={profile.city || ""}
                  onChange={(e) => update("city", e.target.value)}
                />
              </div>
            </div>
            <label className="form-label">Hospital</label>
            <select
              className="form-select mb-2"
              value={profile.hospital || ""}
              onChange={(e) => update("hospital", e.target.value || null)}
            >
              <option value="">Independent practice</option>
              {hospitals.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
            <label className="form-label">Registration number</label>
            <input
              className="form-control mb-2"
              value={profile.registration_number || ""}
              onChange={(e) => update("registration_number", e.target.value)}
            />
            <label className="form-label">Qualifications</label>
            <input
              className="form-control mb-2"
              value={profile.qualifications || ""}
              onChange={(e) => update("qualifications", e.target.value)}
            />
            <div className="row g-2">
              <div className="col-6">
                <label className="form-label">Years of experience</label>
                <input
                  type="number"
                  min={0}
                  className="form-control mb-2"
                  value={profile.years_of_experience || 0}
                  onChange={(e) => update("years_of_experience", Number(e.target.value))}
                />
              </div>
              <div className="col-6">
                <label className="form-label">Consultation fee (&#8377;)</label>
                <input
                  type="number"
                  min={0}
                  className="form-control mb-2"
                  value={profile.consultation_fee || 0}
                  onChange={(e) => update("consultation_fee", e.target.value)}
                />
              </div>
            </div>
            <label className="form-label d-block">Specializations</label>
            <div className="mb-2">
              {specializations.map((s) => (
                <div className="form-check form-check-inline" key={s.id}>
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id={`spec-${s.id}`}
                    checked={selectedIds.includes(s.id)}
                    onChange={() => toggleSpecialization(s.id)}
                  />
                  <label className="form-check-label small" htmlFor={`spec-${s.id}`}>
                    {s.name}
                  </label>
                </div>
              ))}
            </div>
            <label className="form-label">Bio</label>
            <textarea
              className="form-control mb-2"
              rows={3}
              value={profile.bio || ""}
              onChange={(e) => update("bio", e.target.value)}
            />
            <div className="form-check mb-3">
              <input
                className="form-check-input"
                type="checkbox"
                id="accepting"
                checked={profile.is_accepting_patients}
                onChange={(e) => update("is_accepting_patients", e.target.checked)}
              />
              <label className="form-check-label" htmlFor="accepting">
                Currently accepting new patients
              </label>
            </div>
            <button className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save profile"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
