import { useState } from "react";
import { formatDate, daysLeftText, deadlineBadgeClass, todayText } from "../utils/deadline.js";

function DeadlineEditor({ application, token, onUpdate }) {
  const [deadline, setDeadline] = useState(application.deadline ? application.deadline.slice(0, 10) : "");
  const [note, setNote] = useState(application.deadlineNote || "");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function saveDeadline(newDeadline) {
    setMessage("");
    setError("");

    if (newDeadline && newDeadline < todayText()) {
      setError("Deadline cannot be in the past");
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/applications/" + application._id + "/deadline", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token
        },
        body: JSON.stringify({ deadline: newDeadline, deadlineNote: note })
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message);
      } else {
        onUpdate(data.application);
        setDeadline(newDeadline);
        setMessage(data.message);
      }
    } catch (err) {
      setError("Could not connect to the server. Is the backend running?");
    }
    setSaving(false);
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!deadline) {
      setError("Please choose a date");
      return;
    }
    saveDeadline(deadline);
  }

  return (
    <div className="card">
      <h3>Application Deadline</h3>
      <p>
        <span className={deadlineBadgeClass(application.daysLeft)}>{daysLeftText(application.daysLeft)}</span>
        {application.deadline && <strong> {formatDate(application.deadline)}</strong>}
      </p>
      <p className="muted">
        Check the deadline on the official website and save it here. You will see it in your Deadlines
        planner.
      </p>
      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      <form onSubmit={handleSubmit}>
        <div className="filter-row">
          <div>
            <label htmlFor="deadline">Deadline date</label>
            <input
              id="deadline"
              type="date"
              min={todayText()}
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="deadlineNote">Note (optional)</label>
            <input
              id="deadlineNote"
              type="text"
              maxLength={200}
              placeholder="e.g. Winter semester round"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
        </div>
        <div className="card-buttons">
          <button type="submit" className="btn btn-small" disabled={saving}>
            {saving ? "Saving..." : "Save Deadline"}
          </button>
          {application.deadline && (
            <button type="button" className="btn-link" disabled={saving} onClick={() => saveDeadline("")}>
              Remove deadline
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export default DeadlineEditor;
