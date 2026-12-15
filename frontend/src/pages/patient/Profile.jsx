import { useEffect, useState } from "react";
import api from "../../services/api";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "unknown"];
const genders = ["male", "female", "other", "unspecified"];

export default function PatientProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api
      .get("/patients/me/")
      .then(({ data }) => setProfile(data))
      .finally(() => setLoading(false));
  }, []);

  function update(field, value) {
    setProfile((p) => ({ ...p, [field]: value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const { data } = await api.patch("/patients/me/", profile);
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

  return (
    <div>
      <h4 className="mb-3">My profile</h4>
      <div className="card cv-card" style={{ maxWidth: 640 }}>
        <div className="card-body">
          {message && <div className="alert alert-info py-2">{message}</div>}
          <p className="text-muted small">
            Patient code: <strong>{profile.patient_code}</strong>
          </p>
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
            <div className="row g-2">
              <div className="col-6">
                <label className="form-label">Date of birth</label>
                <input
                  type="date"
                  className="form-control mb-2"
                  value={profile.date_of_birth || ""}
                  onChange={(e) => update("date_of_birth", e.target.value)}
                />
              </div>
              <div className="col-6">
                <label className="form-label">Gender</label>
                <select
                  className="form-select mb-2"
                  value={profile.gender}
                  onChange={(e) => update("gender", e.target.value)}
                >
                  {genders.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <label className="form-label">Blood group</label>
            <select
              className="form-select mb-2"
              value={profile.blood_group}
              onChange={(e) => update("blood_group", e.target.value)}
            >
              {bloodGroups.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
            <div className="row g-2">
              <div className="col-6">
                <label className="form-label">Emergency contact name</label>
                <input
                  className="form-control mb-2"
                  value={profile.emergency_contact_name || ""}
                  onChange={(e) => update("emergency_contact_name", e.target.value)}
                />
              </div>
              <div className="col-6">
                <label className="form-label">Emergency contact phone</label>
                <input
                  className="form-control mb-2"
                  value={profile.emergency_contact_phone || ""}
                  onChange={(e) => update("emergency_contact_phone", e.target.value)}
                />
              </div>
            </div>
            <label className="form-label">Allergies</label>
            <textarea
              className="form-control mb-2"
              rows={2}
              value={profile.allergies || ""}
              onChange={(e) => update("allergies", e.target.value)}
            />
            <label className="form-label">Existing conditions</label>
            <textarea
              className="form-control mb-2"
              rows={2}
              value={profile.existing_conditions || ""}
              onChange={(e) => update("existing_conditions", e.target.value)}
            />
            <label className="form-label">Current medications</label>
            <textarea
              className="form-control mb-3"
              rows={2}
              value={profile.current_medications || ""}
              onChange={(e) => update("current_medications", e.target.value)}
            />
            <button className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save profile"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
