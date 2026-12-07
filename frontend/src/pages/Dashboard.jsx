import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { formatDate, daysLeftText } from "../utils/deadline.js";

function Dashboard() {
  const token = localStorage.getItem("token");
  const [profile, setProfile] = useState(null);
  const [shortlistCount, setShortlistCount] = useState(0);
  const [applicationCount, setApplicationCount] = useState(0);
  const [nextDeadline, setNextDeadline] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) return;

    async function getData(url) {
      const response = await fetch(url, {
        headers: { Authorization: "Bearer " + token }
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message);
      }
      return data;
    }

    async function loadDashboard() {
      try {
        const [user, shortlist, applications, deadlines] = await Promise.all([
          getData("/api/users/profile"),
          getData("/api/shortlist"),
          getData("/api/applications"),
          getData("/api/applications/deadlines")
        ]);
        setProfile(user);
        setShortlistCount(shortlist.programs.length + shortlist.scholarships.length);
        setApplicationCount(applications.length);
        setNextDeadline(deadlines.upcoming.length > 0 ? deadlines.upcoming[0] : null);
      } catch (err) {
        setError(err.message || "Could not connect to the server. Is the backend running?");
      }
    }

    loadDashboard();
  }, [token]);

  if (!token) {
    return (
      <div className="card">
        <p>
          Please <Link to="/login">log in</Link> to see your dashboard.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <p className="error">{error}</p>
      </div>
    );
  }

  if (!profile) {
    return <p>Loading...</p>;
  }

  const firstName = profile.name.split(" ")[0];
  const academicDone = Boolean(profile.degree && profile.cgpa);
  const preferencesDone = Boolean(profile.preferredDegree && profile.preferredSubject);
  const profileDone = academicDone && preferencesDone;

  const nextSteps = [];
  if (!profileDone) {
    nextSteps.push({ to: "/profile", text: "Complete your academic information and study preferences" });
  }
  nextSteps.push({ to: "/recommended", text: "See the programs recommended for you" });
  if (shortlistCount === 0) {
    nextSteps.push({ to: "/scholarships", text: "Find scholarships and add the ones you like to your shortlist" });
  } else if (applicationCount === 0) {
    nextSteps.push({ to: "/shortlist", text: "Start an application from your shortlist" });
  } else {
    nextSteps.push({ to: "/applications", text: "Continue your application plans" });
  }
  if (applicationCount > 0 && !nextDeadline) {
    nextSteps.push({ to: "/deadlines", text: "Set the deadline for each application" });
  } else {
    nextSteps.push({ to: "/eligibility", text: "Check your eligibility for a program" });
  }

  return (
    <div>
      <div className="card">
        <h2 className="welcome">Welcome back, {firstName}</h2>
        <p className="muted">Here is where your study plan stands today.</p>
      </div>

      <div className="stat-grid">
        <div className="card stat-card">
          <p className="stat-label">Shortlisted</p>
          <p className="stat-value">{shortlistCount}</p>
          <Link to="/shortlist">View shortlist</Link>
        </div>

        <div className="card stat-card">
          <p className="stat-label">Applications</p>
          <p className="stat-value">{applicationCount}</p>
          <Link to="/applications">My applications</Link>
        </div>

        <div className="card stat-card">
          <p className="stat-label">Next deadline</p>
          {nextDeadline ? (
            <>
              <p className="stat-value">{daysLeftText(nextDeadline.daysLeft)}</p>
              <p className="muted stat-note">
                {nextDeadline.title}, {formatDate(nextDeadline.deadline)}
              </p>
            </>
          ) : (
            <p className="stat-value stat-empty">None set</p>
          )}
          <Link to="/deadlines">Deadlines</Link>
        </div>

        <div className="card stat-card">
          <p className="stat-label">Profile</p>
          <p className="stat-value">{profileDone ? "Complete" : "Incomplete"}</p>
          <p className="muted stat-note">
            Academic info {academicDone ? "added" : "missing"} · Preferences{" "}
            {preferencesDone ? "added" : "missing"}
          </p>
          <Link to="/profile">Profile Management</Link>
        </div>
      </div>

      <div className="card">
        <h3>What to do next</h3>
        <ol className="next-steps">
          {nextSteps.map((step) => (
            <li key={step.to}>
              <Link to={step.to}>{step.text}</Link>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export default Dashboard;
