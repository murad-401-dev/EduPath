import { useState } from "react";
import { Routes, Route, Link, NavLink, Navigate, useNavigate } from "react-router-dom";
import Home from "./pages/Home.jsx";
import Register from "./pages/Register.jsx";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import AcademicInfo from "./pages/AcademicInfo.jsx";
import StudyPreferences from "./pages/StudyPreferences.jsx";
import ProfileManagement from "./pages/ProfileManagement.jsx";
import ProgramSearch from "./pages/ProgramSearch.jsx";
import EligibilityCheck from "./pages/EligibilityCheck.jsx";
import ProgramMatches from "./pages/ProgramMatches.jsx";
import Scholarships from "./pages/Scholarships.jsx";
import Shortlist from "./pages/Shortlist.jsx";
import Applications from "./pages/Applications.jsx";
import ApplicationDetail from "./pages/ApplicationDetail.jsx";
import Deadlines from "./pages/Deadlines.jsx";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  function handleLogout() {
    localStorage.removeItem("token");
    setToken(null);
    setMenuOpen(false);
    setSidebarOpen(false);
    navigate("/login");
  }

  function closeSidebar() {
    setSidebarOpen(false);
  }

  const pages = (
    <Routes>
      <Route path="/" element={token ? <Navigate to="/dashboard" /> : <Home />} />
      <Route path="/register" element={<Register setToken={setToken} />} />
      <Route path="/login" element={<Login setToken={setToken} />} />

      <Route path="/setup/academic" element={<AcademicInfo isSetup={true} />} />
      <Route path="/setup/preferences" element={<StudyPreferences isSetup={true} />} />

      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/profile" element={<ProfileManagement />} />
      <Route path="/programs" element={<ProgramSearch />} />

      <Route path="/eligibility" element={<EligibilityCheck />} />
      <Route path="/recommended" element={<ProgramMatches />} />
      <Route path="/matches" element={<Navigate to="/recommended" />} />
      <Route path="/scholarships" element={<Scholarships />} />
      <Route path="/shortlist" element={<Shortlist />} />

      <Route path="/applications" element={<Applications />} />
      <Route path="/applications/:applicationId" element={<ApplicationDetail />} />
      <Route path="/deadlines" element={<Deadlines />} />
    </Routes>
  );

  return (
    <div>
      <nav className="navbar">
        <div className="navbar-left">
          {token && (
            <button className="sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
              Menu
            </button>
          )}
          <Link to={token ? "/dashboard" : "/"} className="logo" onClick={closeSidebar}>
            <img src="/logo.png" alt="EduPath" />
          </Link>
        </div>

        {!token && (
          <div className="nav-links">
            <Link to="/register">Register</Link>
            <Link to="/login">Login</Link>
          </div>
        )}

        {token && (
          <div className="nav-links">
            <div className="menu">
              <button className="menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
                ⋮
              </button>
              {menuOpen && (
                <div className="dropdown">
                  <Link to="/profile" onClick={() => setMenuOpen(false)}>
                    Profile Management
                  </Link>
                  <button onClick={handleLogout}>Logout</button>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      {token ? (
        <div className="app-layout">
          <aside className={sidebarOpen ? "sidebar open" : "sidebar"}>
            <NavLink to="/dashboard" onClick={closeSidebar}>Dashboard</NavLink>

            <p className="sidebar-title">Explore</p>
            <NavLink to="/programs" onClick={closeSidebar}>Program Search</NavLink>
            <NavLink to="/recommended" onClick={closeSidebar}>Recommended</NavLink>
            <NavLink to="/eligibility" onClick={closeSidebar}>Eligibility</NavLink>
            <NavLink to="/scholarships" onClick={closeSidebar}>Scholarships</NavLink>

            <p className="sidebar-title">My plan</p>
            <NavLink to="/shortlist" onClick={closeSidebar}>Shortlist</NavLink>
            <NavLink to="/applications" onClick={closeSidebar}>Applications</NavLink>
            <NavLink to="/deadlines" onClick={closeSidebar}>Deadlines</NavLink>
          </aside>

          <main className="container main-area">{pages}</main>
        </div>
      ) : (
        <main className="container">{pages}</main>
      )}
    </div>
  );
}

export default App;
