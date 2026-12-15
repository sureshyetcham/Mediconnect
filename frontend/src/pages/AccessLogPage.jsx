import { useEffect, useState } from "react";
import api from "../services/api";

export default function AccessLogPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/audit/me/")
      .then(({ data }) => setLogs(data.results ?? data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h4 className="mb-3">Access log</h4>
      <p className="text-muted small">
        A record of actions taken on your account — who accessed what and when.
      </p>
      {loading ? (
        <p className="text-muted">Loading...</p>
      ) : logs.length === 0 ? (
        <p className="text-muted">No activity recorded yet.</p>
      ) : (
        <div className="table-responsive">
          <table className="table table-sm align-middle bg-white cv-card">
            <thead>
              <tr>
                <th>When</th>
                <th>Actor</th>
                <th>Action</th>
                <th>Resource</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="small">{new Date(log.created_at).toLocaleString()}</td>
                  <td className="small">{log.actor_name || log.actor_email}</td>
                  <td className="small text-capitalize">{log.action.replace("_", " ")}</td>
                  <td className="small">{log.resource_type}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
