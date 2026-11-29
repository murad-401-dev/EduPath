import { useState, useEffect } from "react";
import { formatDate } from "../utils/deadline.js";

function ApplicationGuidance({ applicationId, token }) {
  const [guidance, setGuidance] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadGuidance() {
      try {
        const response = await fetch("/api/applications/" + applicationId + "/guidance", {
          headers: { Authorization: "Bearer " + token }
        });
        const data = await response.json();

        if (!response.ok) {
          setError(data.message);
          return;
        }
        setGuidance(data);
      } catch (err) {
        setError("Could not connect to the server. Is the backend running?");
      }
    }

    loadGuidance();
  }, [applicationId, token]);

  return (
    <div className="card">
      <h3>How to Apply</h3>
      {error && <p className="error">{error}</p>}
      {!guidance && !error && <p>Loading guidance...</p>}

      {guidance && (
        <>
          <ol className="guide-steps">
            {guidance.steps.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ol>
          <a className="btn btn-small" href={guidance.officialUrl} target="_blank" rel="noreferrer">
            Open Official Website
          </a>
          <p className="muted">
            {guidance.note} Information last verified on {formatDate(guidance.lastVerified)}.
          </p>
        </>
      )}
    </div>
  );
}

export default ApplicationGuidance;
