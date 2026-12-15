import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({
    email: "",
    password: "",
    password_confirm: "",
    first_name: "",
    last_name: "",
    phone: "",
    role: "patient",
    city: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await register(form);
      nav(user.role === "doctor" ? "/app/doctor" : "/app/patient");
    } catch (err) {
      const data = err.response?.data;
      const msgs = data && typeof data === "object"
      ? Object.entries(data).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(" ") : v}`)
      : [];
      
      setError(msgs.length ? msgs.join(" | ") : "Registration failed.");    
    } 
      finally {
      setLoading(false);
    }
  }

  return (
    <div className="cv-auth">
      <div className="card shadow cv-auth-card" style={{ maxWidth: 480 }}>
        <h1 className="h4 mb-1">Create your account</h1>
        <p className="text-muted">Register as a patient or a doctor</p>
        {error && <div className="alert alert-danger py-2">{error}</div>}
        <form onSubmit={onSubmit}>
          <div className="row g-2">
            <div className="col-6">
              <label className="form-label">First name</label>
              <input
                className="form-control mb-2"
                value={form.first_name}
                onChange={(e) => update("first_name", e.target.value)}
                required
              />
            </div>
            <div className="col-6">
              <label className="form-label">Last name</label>
              <input
                className="form-control mb-2"
                value={form.last_name}
                onChange={(e) => update("last_name", e.target.value)}
                required
              />
            </div>
          </div>
          <label className="form-label">Email</label>
          <input
            type="email"
            className="form-control mb-2"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            required
          />
          <label className="form-label">Phone</label>
          <input
            className="form-control mb-2"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
            placeholder="10-digit number"
          />
          <label className="form-label">City</label>
          <input className="form-control mb-2" value={form.city} onChange={(e) => update("city", e.target.value)} />
          <label className="form-label">I am a</label>
          <select className="form-select mb-2" value={form.role} onChange={(e) => update("role", e.target.value)}>
            <option value="patient">Patient</option>
            <option value="doctor">Doctor</option>
          </select>
          <label className="form-label">Password</label>
          <input
            type="password"
            className="form-control mb-2"
            value={form.password}
            onChange={(e) => update("password", e.target.value)}
            required
            minLength={8}
          />
          <label className="form-label">Confirm password</label>
          <input
            type="password"
            className="form-control mb-3"
            value={form.password_confirm}
            onChange={(e) => update("password_confirm", e.target.value)}
            required
          />
          <button className="btn btn-primary w-100" disabled={loading}>
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>
        <p className="mt-3 mb-0 small">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
