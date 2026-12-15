import { useEffect, useState } from "react";
import api from "../services/api";

export default function HospitalsPage() {
  const [hospitals, setHospitals] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get("/hospitals/", { params: search ? { search } : {} })
      .then(({ data }) => active && setHospitals(data.results ?? data))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [search]);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="mb-0">Hospitals</h4>
        <input
          className="form-control"
          style={{ maxWidth: 280 }}
          placeholder="Search by name or city"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      {loading ? (
        <p className="text-muted">Loading...</p>
      ) : hospitals.length === 0 ? (
        <p className="text-muted">No hospitals found.</p>
      ) : (
        <div className="row g-3">
          {hospitals.map((h) => (
            <div className="col-md-6" key={h.id}>
              <div className="card cv-card h-100">
                <div className="card-body">
                  <h5 className="card-title">{h.name}</h5>
                  <p className="card-text mb-1 text-muted">
                    <i className="bi bi-geo-alt me-1" />
                    {h.city}
                    {h.address_line ? ` — ${h.address_line}` : ""}
                  </p>
                  {h.phone && (
                    <p className="card-text mb-1 small">
                      <i className="bi bi-telephone me-1" />
                      {h.phone}
                    </p>
                  )}
                  {h.description && <p className="card-text small mt-2">{h.description}</p>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
