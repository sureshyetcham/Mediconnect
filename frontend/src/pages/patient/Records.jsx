import { useEffect, useState } from "react";
import api from "../../services/api";

export default function PatientRecords() {
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/records/consultations/")
      .then(({ data }) => setConsultations(data.results ?? data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h4 className="mb-3">Medical timeline</h4>
      {loading ? (
        <p className="text-muted">Loading...</p>
      ) : consultations.length === 0 ? (
        <p className="text-muted">No consultations recorded yet.</p>
      ) : (
        <div>
          {consultations.map((c) => (
            <div className="cv-timeline-item" key={c.id}>
              <div className="d-flex justify-content-between">
                <h6 className="mb-1">{c.diagnosis || "Consultation"}</h6>
                <span className="small text-muted">{new Date(c.occurred_at).toLocaleString()}</span>
              </div>
              <p className="small text-muted mb-1">Dr. {c.doctor_name}</p>
              {c.symptoms && (
                <p className="small mb-1">
                  <strong>Symptoms:</strong> {c.symptoms}
                </p>
              )}
              {c.treatment_notes && (
                <p className="small mb-1">
                  <strong>Treatment:</strong> {c.treatment_notes}
                </p>
              )}
              {c.follow_up_date && (
                <p className="small mb-0">
                  <strong>Follow-up:</strong> {c.follow_up_date}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
