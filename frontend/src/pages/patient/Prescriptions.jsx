import { useEffect, useState } from "react";
import api from "../../services/api";

export default function PatientPrescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/prescriptions/")
      .then(({ data }) => setPrescriptions(data.results ?? data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h4 className="mb-3">Prescriptions</h4>
      {loading ? (
        <p className="text-muted">Loading...</p>
      ) : prescriptions.length === 0 ? (
        <p className="text-muted">No prescriptions yet.</p>
      ) : (
        <div className="row g-3">
          {prescriptions.map((rx) => (
            <div className="col-md-6" key={rx.id}>
              <div className="card cv-card h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between">
                    <h6 className="card-title">Dr. {rx.doctor_name}</h6>
                    <span className="small text-muted">{new Date(rx.created_at).toLocaleDateString()}</span>
                  </div>
                  {rx.valid_until && <p className="small text-muted">Valid until {rx.valid_until}</p>}
                  <ul className="list-unstyled mb-2">
                    {rx.items.map((item) => (
                      <li key={item.id} className="border-bottom py-1 small">
                        <strong>{item.medication_name}</strong> — {item.dosage}, {item.frequency}
                        {item.duration ? `, ${item.duration}` : ""}
                        {item.instructions && <div className="text-muted">{item.instructions}</div>}
                      </li>
                    ))}
                  </ul>
                  {rx.notes && <p className="small mb-0">{rx.notes}</p>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
