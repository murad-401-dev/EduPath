import { useState } from "react";

function RequirementTracker({ application, token, onUpdate }) {
  const [newText, setNewText] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function send(method, url, body) {
    setMessage("");
    setError("");
    setSaving(true);
    try {
      const response = await fetch("/api/applications/" + application._id + url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token
        },
        body: body ? JSON.stringify(body) : undefined
      });
      const data = await response.json();
      setSaving(false);

      if (!response.ok) {
        setError(data.message);
        return false;
      }
      onUpdate(data.application);
      setMessage(data.message);
      return true;
    } catch (err) {
      setSaving(false);
      setError("Could not connect to the server. Is the backend running?");
      return false;
    }
  }

  function toggleRequirement(requirement) {
    send("PUT", "/requirements/" + requirement._id, { done: !requirement.done });
  }

  function removeRequirement(requirement) {
    send("DELETE", "/requirements/" + requirement._id);
  }

  async function handleAdd(event) {
    event.preventDefault();
    if (!newText.trim()) {
      setError("Please write the requirement");
      return;
    }
    const added = await send("POST", "/requirements", { text: newText });
    if (added) {
      setNewText("");
    }
  }

  const pending = application.requirements.filter((item) => !item.done);
  const completed = application.requirements.filter((item) => item.done);

  function renderRow(requirement) {
    return (
      <div className="shortlist-row" key={requirement._id}>
        <label className={requirement.done ? "check-label done-text" : "check-label"}>
          <input
            type="checkbox"
            checked={requirement.done}
            disabled={saving}
            onChange={() => toggleRequirement(requirement)}
          />
          {requirement.text}
        </label>
        <button className="btn-link" disabled={saving} onClick={() => removeRequirement(requirement)}>
          Remove
        </button>
      </div>
    );
  }

  return (
    <div className="card">
      <h3>Application Requirements</h3>
      <p className="muted">
        {completed.length} of {application.requirements.length} completed. Tick a requirement when you
        have done it.
      </p>
      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      <p className="list-title">Pending ({pending.length})</p>
      {pending.length === 0 && <p className="muted">Nothing pending. Well done!</p>}
      {pending.map(renderRow)}

      <p className="list-title">Completed ({completed.length})</p>
      {completed.length === 0 && <p className="muted">No requirement completed yet.</p>}
      {completed.map(renderRow)}

      <form className="add-row" onSubmit={handleAdd}>
        <input
          type="text"
          placeholder="Add your own requirement, e.g. Ask a professor for a reference"
          maxLength={200}
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
        />
        <button type="submit" className="btn btn-small" disabled={saving}>
          Add
        </button>
      </form>
    </div>
  );
}

export default RequirementTracker;
