import { useState } from "react";

const statuses = ["Not started", "In progress", "Ready"];

function statusClass(status) {
  if (status === "Ready") return "badge badge-yes";
  if (status === "In progress") return "badge badge-partial";
  return "badge badge-none";
}

function DocumentChecklist({ application, token, onUpdate }) {
  const [newName, setNewName] = useState("");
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

  function changeStatus(document, status) {
    send("PUT", "/documents/" + document._id, { status });
  }

  function removeDocument(document) {
    send("DELETE", "/documents/" + document._id);
  }

  async function handleAdd(event) {
    event.preventDefault();
    if (!newName.trim()) {
      setError("Please write the document name");
      return;
    }
    const added = await send("POST", "/documents", { name: newName });
    if (added) {
      setNewName("");
    }
  }

  function countStatus(status) {
    return application.documents.filter((item) => item.status === status).length;
  }

  return (
    <div className="card">
      <h3>Document Checklist</h3>
      <p className="muted">
        Ready {countStatus("Ready")} · In progress {countStatus("In progress")} · Not started{" "}
        {countStatus("Not started")}
      </p>
      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      {application.documents.length === 0 && <p className="muted">No documents in the checklist.</p>}
      {application.documents.map((document) => (
        <div className="shortlist-row doc-row" key={document._id}>
          <span>
            {document.name} <span className={statusClass(document.status)}>{document.status}</span>
          </span>
          <span className="doc-actions">
            <select
              aria-label={"Status of " + document.name}
              value={document.status}
              disabled={saving}
              onChange={(e) => changeStatus(document, e.target.value)}
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            <button className="btn-link" disabled={saving} onClick={() => removeDocument(document)}>
              Remove
            </button>
          </span>
        </div>
      ))}

      <form className="add-row" onSubmit={handleAdd}>
        <input
          type="text"
          placeholder="Add a document, e.g. Portfolio"
          maxLength={100}
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />
        <button type="submit" className="btn btn-small" disabled={saving}>
          Add
        </button>
      </form>
    </div>
  );
}

export default DocumentChecklist;
