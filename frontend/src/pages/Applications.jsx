import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { formatDate, daysLeftText, deadlineBadgeClass } from "../utils/deadline.js";

function Applications() {
  const token = localStorage.getItem("token");
  const [applications, setApplications] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;

    async function loadApplications() {
      try {
        const response = await fetch("/api/applications", {
          headers: { Authorization: "Bearer " + token }
        });
        const data = await response.json();

        if (!response.ok) {
          setError(data.message);
          return;
        }
        setApplications(data);
      } catch (err) {
        setError("Could not connect to the server. Is the backend running?");
      } finally {
        setLoading(false);
      }
    }

    loadApplications();
  }, [token]);

  if (!token) {
    return (
      <div className="card">
        <p>
          Please <Link to="/login">log in</Link> to plan your applications.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="card">
        <h2>My Applications</h2>
        <p className="muted">
          Plan each application: track requirements and documents, set the deadline, and apply on the
          official website. EduPath does not send applications for you.
        </p>
        {error && <p className="error">{error}</p>}
      </div>

      {loading && <p>Loading applications...</p>}

      {!loading && !error && applications.length === 0 && (
        <div className="card">
          <p>You have not started any application yet.</p>
          <p className="muted">
            Open your <Link to="/shortlist">Shortlist</Link> and click Start Application on a program or
            scholarship.
          </p>
        </div>
      )}

      <div className="program-grid">
        {applications.map((application) => (
          <div className="card program-card" key={application._id}>
            <span className="badge badge-type">
              {application.itemType === "program" ? "Program" : "Scholarship"}
            </span>
            <h3>{application.title}</h3>
            <p>{application.subtitle}</p>
            <p className="score-text">{application.progress.percent}% ready</p>
            <div className="score-bar">
              <div className="score-fill" style={{ width: application.progress.percent + "%" }}></div>
            </div>
            <p className="muted">
              Requirements {application.progress.requirementsDone}/{application.progress.requirementsTotal} done ·
              Documents {application.progress.documentsReady}/{application.progress.documentsTotal} ready
            </p>
            <p>
              <span className={deadlineBadgeClass(application.daysLeft)}>
                {daysLeftText(application.daysLeft)}
              </span>
              {application.deadline && <span className="muted"> {formatDate(application.deadline)}</span>}
            </p>
            <Link className="btn btn-small" to={"/applications/" + application._id}>
              Open Plan
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Applications;
