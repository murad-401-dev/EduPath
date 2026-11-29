import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { formatDate, daysLeftText, deadlineBadgeClass } from "../utils/deadline.js";

function Deadlines() {
  const token = localStorage.getItem("token");
  const [deadlines, setDeadlines] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;

    async function loadDeadlines() {
      try {
        const response = await fetch("/api/applications/deadlines", {
          headers: { Authorization: "Bearer " + token }
        });
        const data = await response.json();

        if (!response.ok) {
          setError(data.message);
          return;
        }
        setDeadlines(data);
      } catch (err) {
        setError("Could not connect to the server. Is the backend running?");
      }
    }

    loadDeadlines();
  }, [token]);

  if (!token) {
    return (
      <div className="card">
        <p>
          Please <Link to="/login">log in</Link> to see your deadlines.
        </p>
      </div>
    );
  }

  function renderRow(item) {
    return (
      <div className="deadline-row" key={item._id}>
        <div className="deadline-date">{formatDate(item.deadline)}</div>
        <div className="deadline-info">
          <Link to={"/applications/" + item._id}>{item.title}</Link>
          <span className="muted">
            {" "}
            {item.itemType === "program" ? "Program" : "Scholarship"} · {item.subtitle}
          </span>
          {item.deadlineNote && <div className="muted">{item.deadlineNote}</div>}
        </div>
        <span className={deadlineBadgeClass(item.daysLeft)}>{daysLeftText(item.daysLeft)}</span>
      </div>
    );
  }

  const next = deadlines && deadlines.upcoming.length > 0 ? deadlines.upcoming[0] : null;

  return (
    <div>
      <div className="card">
        <h2>Deadline Planner</h2>
        <p className="muted">
          All your application and scholarship deadlines, nearest first. Red means 7 days or less,
          yellow means 30 days or less.
        </p>
        {error && <p className="error">{error}</p>}
        {next && (
          <p className="next-deadline">
            Next deadline: <strong>{next.title}</strong> on {formatDate(next.deadline)} (
            {daysLeftText(next.daysLeft)})
          </p>
        )}
      </div>

      {!deadlines && !error && <p>Loading deadlines...</p>}

      {deadlines && (
        <>
          <div className="card">
            <h3>Upcoming ({deadlines.upcoming.length})</h3>
            {deadlines.upcoming.length === 0 && (
              <p className="muted">No upcoming deadlines. Set one on an application plan.</p>
            )}
            {deadlines.upcoming.map(renderRow)}
          </div>

          {deadlines.passed.length > 0 && (
            <div className="card">
              <h3>Passed ({deadlines.passed.length})</h3>
              {deadlines.passed.map(renderRow)}
            </div>
          )}

          <div className="card">
            <h3>No deadline set ({deadlines.withoutDeadline.length})</h3>
            {deadlines.withoutDeadline.length === 0 && deadlines.upcoming.length + deadlines.passed.length > 0 && (
              <p className="muted">Every application has a deadline.</p>
            )}
            {deadlines.withoutDeadline.map((item) => (
              <div className="shortlist-row" key={item._id}>
                <span>
                  {item.title} <span className="muted">· {item.subtitle}</span>
                </span>
                <Link to={"/applications/" + item._id}>Set deadline</Link>
              </div>
            ))}
            {deadlines.withoutDeadline.length + deadlines.upcoming.length + deadlines.passed.length === 0 && (
              <p className="muted">
                Start an application from your <Link to="/shortlist">Shortlist</Link>.
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default Deadlines;
