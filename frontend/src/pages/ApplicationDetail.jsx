import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import RequirementTracker from "../components/RequirementTracker.jsx";
import DocumentChecklist from "../components/DocumentChecklist.jsx";
import DeadlineEditor from "../components/DeadlineEditor.jsx";
import ApplicationGuidance from "../components/ApplicationGuidance.jsx";

function ApplicationDetail() {
  const token = localStorage.getItem("token");
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const [application, setApplication] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;

    async function loadApplication() {
      try {
        const response = await fetch("/api/applications/" + applicationId, {
          headers: { Authorization: "Bearer " + token }
        });
        const data = await response.json();

        if (!response.ok) {
          setError(data.message);
          return;
        }
        setApplication(data.application);
      } catch (err) {
        setError("Could not connect to the server. Is the backend running?");
      } finally {
        setLoading(false);
      }
    }

    loadApplication();
  }, [token, applicationId]);

  async function handleDelete() {
    if (!window.confirm("Delete this application plan? Your checklist will be lost.")) {
      return;
    }
    try {
      const response = await fetch("/api/applications/" + applicationId, {
        method: "DELETE",
        headers: { Authorization: "Bearer " + token }
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.message);
        return;
      }
      navigate("/applications");
    } catch (err) {
      setError("Could not connect to the server. Is the backend running?");
    }
  }

  if (!token) {
    return (
      <div className="card">
        <p>
          Please <Link to="/login">log in</Link> to see your application plan.
        </p>
      </div>
    );
  }

  if (loading) {
    return <p>Loading application...</p>;
  }

  if (!application) {
    return (
      <div className="card">
        <p className="error">{error}</p>
        <p>
          <Link to="/applications">Back to My Applications</Link>
        </p>
      </div>
    );
  }

  const progress = application.progress;

  return (
    <div>
      <p>
        <Link to="/applications">← My Applications</Link>
      </p>

      <div className="card">
        <span className="badge badge-type">
          {application.itemType === "program" ? "Program" : "Scholarship"}
        </span>
        <h2>{application.title}</h2>
        <p className="muted">{application.subtitle}</p>
        <p className="score-text">{progress.percent}% ready</p>
        <div className="score-bar">
          <div className="score-fill" style={{ width: progress.percent + "%" }}></div>
        </div>
        <p className="muted">
          Requirements {progress.requirementsDone}/{progress.requirementsTotal} done · Documents{" "}
          {progress.documentsReady}/{progress.documentsTotal} ready
        </p>
        {error && <p className="error">{error}</p>}
      </div>

      <RequirementTracker application={application} token={token} onUpdate={setApplication} />
      <DocumentChecklist application={application} token={token} onUpdate={setApplication} />
      <DeadlineEditor application={application} token={token} onUpdate={setApplication} />
      <ApplicationGuidance applicationId={application._id} token={token} />

      <div className="card">
        <button className="btn-link" onClick={handleDelete}>
          Delete this application plan
        </button>
      </div>
    </div>
  );
}

export default ApplicationDetail;
