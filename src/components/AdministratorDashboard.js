import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { loadSubmittedComplaints } from "../utils/complaints";

const navItems = [
  ["⌂", "Overview"],
  ["▤", "Case Management"],
  ["◫", "Institutions"],
  ["♙", "Users & Roles"],
  ["▧", "Reports & Analytics"],
  ["⚙", "System Settings"],
];

const loadCases = () => loadSubmittedComplaints();

export default function AdministratorDashboard({ identifier }) {
  const [activeNav, setActiveNav] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [notice, setNotice] = useState("");
  const [cases, setCases] = useState(loadCases);
  const [selectedCase, setSelectedCase] = useState(null);

  useEffect(() => {
    const syncCases = (event) => {
      if (event.key && event.key !== "eduresolve-complaints") {
        return;
      }
      setCases(loadCases());
    };

    window.addEventListener("storage", syncCases);
    return () => window.removeEventListener("storage", syncCases);
  }, []);

  const filteredCases = statusFilter === "All Status"
    ? cases
    : cases.filter((item) => item.status === statusFilter);
  const pendingCount = cases.filter((item) => item.status === "Forwarded").length;
  const escalatedCount = cases.filter((item) => item.status === "Escalated").length;
  const resolvedCount = cases.filter((item) => item.status === "Resolved").length;
  const openCount = cases.length - resolvedCount;
  const resolutionRate = cases.length ? Math.round((resolvedCount / cases.length) * 100) : 0;

  const handleAction = (message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2500);
  };

  return (
    <div className="admin-dashboard">
      {notice && <div className="admin-toast" role="status">{notice}</div>}
      <aside className={`admin-sidebar ${menuOpen ? "open" : ""}`}>
        <div className="admin-brand">
          <div className="admin-brand-mark">ER</div>
          <div><strong>EduResolve</strong><small>Administration</small></div>
        </div>
        <nav className="admin-nav" aria-label="Administrator navigation">
          <p>MANAGEMENT</p>
          {navItems.map(([icon, label]) => (
            <button
              type="button"
              key={label}
              className={activeNav === label ? "active" : ""}
              onClick={() => {
                setActiveNav(label);
                setMenuOpen(false);
              }}
            >
              <span aria-hidden="true">{icon}</span>{label}
            </button>
          ))}
        </nav>
        <div className="admin-sidebar-footer">
          <button type="button" onClick={() => handleAction("Support center opened")}>? Support Center</button>
          <Link to="/login">↪ Sign out</Link>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <button className="admin-menu-button" type="button" onClick={() => setMenuOpen((open) => !open)} aria-label="Toggle administrator menu">☰</button>
          <div className="admin-search"><span aria-hidden="true">⌕</span><input aria-label="Search administration" placeholder="Search cases, institutions, users..." /></div>
          <div className="admin-header-actions">
            <button type="button" aria-label="Notifications" onClick={() => handleAction(`${pendingCount} complaints are awaiting review`)}>♢<span>{pendingCount}</span></button>
            <div className="admin-avatar">AD</div>
            <div className="admin-profile"><strong>Administrator</strong><small>{identifier || "admin@gmail"}</small></div>
          </div>
        </header>

        <div className="admin-content">
          <section className="admin-welcome">
            <div><p>SYSTEM OVERVIEW</p><h1>Administrator Dashboard</h1></div>
            <div className="admin-welcome-actions">
              <button type="button" className="secondary" onClick={() => handleAction("Report export started")}>⇩ Export Report</button>
              <button type="button" onClick={() => handleAction("Case creation form opened")}>＋ Create Case</button>
            </div>
          </section>

          <section className="admin-stats" aria-label="System statistics">
            <article><span className="admin-stat-icon blue">▤</span><div><small>Total Cases</small><strong>{cases.length}</strong><em>Student submissions</em></div></article>
            <article><span className="admin-stat-icon amber">◷</span><div><small>Pending Review</small><strong>{pendingCount}</strong><em>Awaiting cell review</em></div></article>
            <article><span className="admin-stat-icon red">!</span><div><small>Escalated</small><strong>{escalatedCount}</strong><em>Requires attention</em></div></article>
            <article><span className="admin-stat-icon green">✓</span><div><small>Resolved</small><strong>{resolvedCount}</strong><em>{resolutionRate}% resolution rate</em></div></article>
          </section>

          <section className="admin-grid">
            <article className="admin-panel case-panel">
              <div className="admin-panel-heading">
                <div><p>Recent submissions</p><h2>Case Management</h2></div>
                <div className="admin-filter">
                  <select aria-label="Filter cases by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                    <option>All Status</option>
                    <option>Forwarded</option>
                    <option>In Progress</option>
                    <option>Escalated</option>
                    <option>Resolved</option>
                  </select>
                  <button type="button" onClick={() => setStatusFilter("All Status")}>View All →</button>
                </div>
              </div>
              <div className="admin-case-table">
                <div className="admin-table-head"><span>Case / Student</span><span>Institution</span><span>Priority</span><span>Status</span><span>Submitted</span><span>Action</span></div>
                {filteredCases.map((item) => (
                  <div className="admin-table-row" key={item.id}>
                    <div><strong>{item.id}</strong><small>{item.subject}</small><small>{item.student} · {item.rollNumber}</small></div>
                    <span>{item.institution}<small>{item.assignedCell}</small></span>
                    <span className={`priority priority-${(item.priority || "Medium").toLowerCase()}`}>{item.priority || "Medium"}</span>
                    <span className={`case-status status-${item.status.toLowerCase().replace(" ", "-")}`}>{item.status}</span>
                    <span>{item.date}</span>
                    <button type="button" onClick={() => setSelectedCase(item)}>Review</button>
                  </div>
                ))}
                {filteredCases.length === 0 && <div className="admin-empty">No student complaints have been submitted yet.</div>}
              </div>
            </article>

            <aside className="admin-side-panels">
              <article className="admin-panel resolution-panel">
                <div className="admin-panel-heading"><div><p>Performance</p><h2>Resolution Rate</h2></div><button type="button" onClick={() => handleAction("Detailed analytics opened")}>•••</button></div>
                <div className="resolution-chart">
                  <div className="donut" style={{ background: `conic-gradient(#4f9a80 0 ${resolutionRate}%, #e8eef0 ${resolutionRate}% 100%)` }}><div><strong>{resolutionRate}%</strong><small>Resolved</small></div></div>
                  <div className="chart-legend"><span><i className="resolved"></i>Resolved <strong>{resolvedCount}</strong></span><span><i className="pending"></i>Open <strong>{openCount}</strong></span></div>
                </div>
              </article>

              <article className="admin-panel quick-panel">
                <div className="admin-panel-heading"><div><p>Shortcuts</p><h2>Quick Actions</h2></div></div>
                <div className="quick-actions">
                  <button type="button" onClick={() => handleAction("User management opened")}><span>♙</span><strong>Manage Users</strong><small>Add or update accounts</small></button>
                  <button type="button" onClick={() => handleAction("Institution registry opened")}><span>◫</span><strong>Institutions</strong><small>Review registrations</small></button>
                  <button type="button" onClick={() => handleAction("System configuration opened")}><span>⚙</span><strong>System Settings</strong><small>Configure workflows</small></button>
                </div>
              </article>
            </aside>
          </section>
        </div>
      </main>
      {selectedCase && (
        <div
          className="cell-case-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedCase(null);
          }}
        >
          <section
            className="cell-case-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-case-title"
          >
            <header className="cell-case-modal-heading">
              <div>
                <p>CASE DETAILS • {selectedCase.id}</p>
                <h2 id="admin-case-title">{selectedCase.subject}</h2>
              </div>
              <button type="button" aria-label="Close case details" onClick={() => setSelectedCase(null)}>×</button>
            </header>
            <div className="cell-case-details">
              <dl>
                <div><dt>Student</dt><dd>{selectedCase.student}</dd></div>
                <div><dt>Roll number</dt><dd>{selectedCase.rollNumber}</dd></div>
                <div><dt>Institution</dt><dd>{selectedCase.institution}</dd></div>
                <div><dt>Assigned cell</dt><dd>{selectedCase.assignedCell}</dd></div>
                <div><dt>Category</dt><dd>{selectedCase.category}</dd></div>
                <div><dt>Priority</dt><dd>{selectedCase.priority || "Medium"}</dd></div>
                <div><dt>Submitted</dt><dd>{selectedCase.date}</dd></div>
                <div><dt>Status</dt><dd>{selectedCase.status}</dd></div>
              </dl>
              <section className="cell-case-description">
                <h3>Complaint details</h3>
                <p>{selectedCase.description || "No additional description is available."}</p>
              </section>
            </div>
            <footer className="cell-case-modal-actions">
              <button type="button" className="close-details" onClick={() => setSelectedCase(null)}>Close</button>
            </footer>
          </section>
        </div>
      )}
    </div>
  );
}
