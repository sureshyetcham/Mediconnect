import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState(import.meta.env.DEV ? "patient@mediconnect.local" : "");
  const [password, setPassword] = useState(import.meta.env.DEV ? "Patient@12345" : "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(email, password);
      nav(user.role === "doctor" ? "/app/doctor" : "/app/patient");
    } catch (err) {
      setError(err.response?.data?.detail || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="cv-login">
      <div className="cv-login-hero">
        <div className="d-flex align-items-center gap-2 mb-4 fs-4 fw-bold">
          <span className="cv-logo"><i className="bi bi-heart-pulse-fill" /></span> MediConnect
        </div>
        <h1 className="mb-3">Your health records and doctors, in one place.</h1>
        <p className="mb-4" style={{ color: "rgba(255,255,255,.85)" }}>
          Book appointments, keep your medical history safe, and get guided to the right specialist.
        </p>
        <ul className="list-unstyled mb-0">
          <li><i className="bi bi-calendar2-check" /> Easy online appointment booking</li>
          <li><i className="bi bi-shield-lock" /> Secure records with a full access log</li>
          <li><i className="bi bi-stars" /> AI symptom checker suggests the right specialist</li>
        </ul>
      </div>
      <div className="cv-login-form">
        <div>
          <h2 className="h3 mb-1">Welcome back</h2>
          <p className="text-muted mb-4">Sign in to continue to MediConnect.</p>
          {error && <div className="alert alert-danger py-2">{error}</div>}
          <form onSubmit={onSubmit}>
            <label className="form-label">Email</label>
            <input type="email" className="form-control mb-3" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <label className="form-label">Password</label>
            <input type="password" className="form-control mb-4" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button className="btn btn-primary w-100 py-2" disabled={loading}>
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
          <p className="mt-4 mb-0 small text-muted">
            New here? <Link to="/register" className="fw-semibold">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}