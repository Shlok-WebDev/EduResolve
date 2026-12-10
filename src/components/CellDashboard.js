import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { loadSubmittedComplaints, updateSubmittedComplaint } from "../utils/complaints";

const navItems = [
  ["⌂", "Overview"],
  ["▤", "Assigned Cases"],
  ["◷", "In Progress"],
  ["✓", "Resolved Cases"],
  ["!", "Escalations"],
];

const loadCases = () => {
  const routedCases = loadSubmittedComplaints()
    .filter((complaint) => complaint.assignedCell === "North Zone Cell")
    .map((complaint) => ({
      ...complaint,
      student: complaint.student || "Shlok Chaubey",
      priority: complaint.priority || "Medium",
      status: complaint.status === "Forwarded" || complaint.status === "Submitted"
        ? "New"
        : complaint.status || "New",
      submitted: complaint.date,
      range: "North Zone",
    }));
  return routedCases;
};

export default function CellDashboard({ identifier }) {
  const [activeNav, setActiveNav] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [priorityFilter, setPriorityFilter] = useState("All Priority");
  const [cases, setCases] = useState(loadCases);
  const [notice, setNotice] = useState("");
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

  const showNotice = (message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2500);
  };

  const updateCase = (id, status, message) => {
    setCases((current) => current.map((item) => item.id === id ? { ...item, status } : item));
    updateSubmittedComplaint(id, { status });
    showNotice(message);
  };

  const reviewCase = (item) => {
    setSelectedCase(item);
  };

  const startInvestigation = (item) => {
    if (item.status !== "New") {
      return;
    }

    updateCase(item.id, "In Progress", `Investigation started for ${item.id}`);
    setActiveNav("In Progress");
    setStatusFilter("All Status");
    setSelectedCase({ ...item, status: "In Progress" });
  };

  const sectionCases = cases.filter((item) => {
    if (activeNav === "Assigned Cases") return item.status === "New";
    if (activeNav === "In Progress") return item.status === "In Progress";
    if (activeNav === "Resolved Cases") return item.status === "Resolved";
    if (activeNav === "Escalations") return item.status === "Escalated";
    return true;
  });

  const filteredCases = sectionCases.filter((item) =>
    (statusFilter === "All Status" || item.status === statusFilter) &&
    (priorityFilter === "All Priority" || item.priority === priorityFilter)
  );
  const resolvedCount = cases.filter((item) => item.status === "Resolved").length;
  const awaitingCount = cases.filter((item) => item.status === "New").length;
  const inProgressCount = cases.filter((item) => item.status === "In Progress").length;
  const openCount = cases.length - resolvedCount;
  const resolutionRate = cases.length ? Math.round((resolvedCount / cases.length) * 100) : 0;

  return (
    <div className="cell-dashboard">
      {notice && <div className="cell-toast" role="status">{notice}</div>}
      <aside className={`cell-sidebar ${menuOpen ? "open" : ""}`}>
        <div className="cell-brand">
          <div className="cell-brand-mark">ER</div>
          <div><strong>EduResolve</strong><small>Cell Personnel</small></div>
        </div>

        <nav className="cell-nav" aria-label="Cell personnel navigation">
          <p>CASE OPERATIONS</p>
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

        <div className="cell-jurisdiction">
          <span>MY JURISDICTION</span>
          <strong>North Zone</strong>
          <small>3 institutions assigned</small>
        </div>

        <div className="cell-sidebar-footer">
          <button type="button" onClick={() => showNotice("Support center opened")}>? Help & Support</button>
          <Link to="/login">↪ Sign out</Link>
        </div>
      </aside>

      <main className="cell-main">
        <header className="cell-header">
          <button className="cell-menu-button" type="button" onClick={() => setMenuOpen((open) => !open)} aria-label="Toggle cell personnel menu">☰</button>
          <div className="cell-search"><span aria-hidden="true">⌕</span><input aria-label="Search assigned cases" placeholder="Search case ID, student or institution..." /></div>
          <div className="cell-header-actions">
            <button type="button" aria-label="Notifications" onClick={() => showNotice(`You have ${awaitingCount} cases awaiting review`)}>♢<span>{awaitingCount}</span></button>
            <div className="cell-avatar">CO</div>
            <div className="cell-profile"><strong>Cell Officer</strong><small>{identifier || "cell@gmail"}</small></div>
          </div>
        </header>

        <div className="cell-content">
          <section className="cell-welcome">
            <div><p>NORTH ZONE • GOVERNMENT ENGINEERING REGION</p><h1>Assigned Case Review</h1></div>
            <button type="button" onClick={() => showNotice("Case assignment queue opened")}>＋ Assign Case</button>
          </section>

          <section className="cell-stats" aria-label="Case summary">
            <article><span className="cell-stat-icon blue">▤</span><div><small>Assigned Cases</small><strong>{cases.length}</strong><em>Within my jurisdiction</em></div></article>
            <article><span className="cell-stat-icon amber">◷</span><div><small>Awaiting Review</small><strong>{awaitingCount}</strong><em>Action required</em></div></article>
            <article><span className="cell-stat-icon purple">↗</span><div><small>In Progress</small><strong>{inProgressCount}</strong><em>Active investigations</em></div></article>
            <article><span className="cell-stat-icon green">✓</span><div><small>Resolved</small><strong>{resolvedCount}</strong><em>Closed cases</em></div></article>
          </section>

          <section className="cell-grid">
            <article className="cell-panel queue-panel">
              <div className="cell-panel-heading">
                <div><p>Jurisdiction queue</p><h2>{activeNav === "Overview" ? "Assigned Cases" : activeNav}</h2></div>
                <div className="cell-filter">
                  <select aria-label="Filter cases by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                    <option>All Status</option><option>New</option><option>In Progress</option><option>Awaiting Student</option><option>Escalated</option><option>Resolved</option>
                  </select>
                  <select aria-label="Filter cases by priority" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}>
                    <option>All Priority</option><option>High</option><option>Medium</option><option>Low</option>
                  </select>
                </div>
              </div>

              <div className="cell-case-table">
                <div className="cell-table-head"><span>Complaint</span><span>Student</span><span>Priority</span><span>Status</span><span>Submitted</span><span>Action</span></div>
                {filteredCases.map((item) => (
                  <div className="cell-table-row" key={item.id}>
                    <div>
                      <strong>{item.id}</strong>
                      <small>{item.subject}</small>
                      <em>{item.institution}</em>
                      {item.description && <em>{item.description}</em>}
                    </div>
                    <span>{item.student}{item.rollNumber && <small className="cell-roll-number">{item.rollNumber}</small>}</span>
                    <span className={`cell-priority priority-${item.priority.toLowerCase()}`}>{item.priority}</span>
                    <span className={`cell-status status-${item.status.toLowerCase().replaceAll(" ", "-")}`}>{item.status}</span>
                    <span>{item.submitted}</span>
                    <div className="cell-row-actions">
                      <button type="button" onClick={() => reviewCase(item)}>Review</button>
                      {item.status === "In Progress" && <button type="button" className="resolve" onClick={() => updateCase(item.id, "Resolved", `${item.id} marked as resolved`)}>Resolve</button>}
                      {item.status !== "Escalated" && item.status !== "Resolved" && <button type="button" className="escalate" onClick={() => updateCase(item.id, "Escalated", `${item.id} escalated to administrator`)}>Escalate</button>}
                    </div>
                  </div>
                ))}
                {filteredCases.length === 0 && (
                  <div className="cell-empty">
                    {cases.length === 0
                      ? "No student complaints have been assigned yet."
                      : sectionCases.length === 0
                        ? `No cases in ${activeNav.toLowerCase()} yet.`
                        : "No cases match the selected filters."}
                  </div>
                )}
              </div>
            </article>

            <aside className="cell-side-panels">
              <article className="cell-panel workload-panel">
                <div className="cell-panel-heading"><div><p>My workload</p><h2>Resolution Progress</h2></div></div>
                <div className="workload-ring" style={{ background: `conic-gradient(#4f9a80 0 ${resolutionRate}%, #edf1f1 ${resolutionRate}% 100%)` }}><div><strong>{resolutionRate}%</strong><small>Resolved</small></div></div>
                <div className="workload-details"><span><small>Resolved</small><strong>{resolvedCount}</strong></span><span><small>Open</small><strong>{openCount}</strong></span><span><small>Awaiting</small><strong>{awaitingCount}</strong></span></div>
              </article>

              <article className="cell-panel activity-panel">
                <div className="cell-panel-heading"><div><p>Latest updates</p><h2>Case Activity</h2></div></div>
                <div className="cell-activity">
                  {cases.slice(0, 3).map((item) => (
                    <div key={item.id}>
                      <i className={item.status === "Resolved" ? "green" : item.status === "Escalated" ? "amber" : "blue"}></i>
                      <span><strong>{item.id} · {item.subject}</strong><small>{item.status}</small></span>
                    </div>
                  ))}
                  {cases.length === 0 && <div className="cell-empty">No case activity yet.</div>}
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
            aria-labelledby="cell-case-title"
          >
            <header className="cell-case-modal-heading">
              <div>
                <p>CASE REVIEW • {selectedCase.id}</p>
                <h2 id="cell-case-title">{selectedCase.subject}</h2>
              </div>
              <button type="button" aria-label="Close case details" onClick={() => setSelectedCase(null)}>×</button>
            </header>
            <div className="cell-case-details">
              <dl>
                <div><dt>Student</dt><dd>{selectedCase.student || "Shlok Chaubey"}</dd></div>
                <div><dt>Roll number</dt><dd>{selectedCase.rollNumber || "Not provided"}</dd></div>
                <div><dt>Institution</dt><dd>{selectedCase.institution}</dd></div>
                <div><dt>Category</dt><dd>{selectedCase.category}</dd></div>
                <div><dt>Priority</dt><dd>{selectedCase.priority}</dd></div>
                <div><dt>Submitted</dt><dd>{selectedCase.submitted}</dd></div>
                <div><dt>Assigned cell</dt><dd>{selectedCase.assignedCell || "North Zone Cell"}</dd></div>
                <div><dt>Current status</dt><dd>{selectedCase.status}</dd></div>
              </dl>
              <section className="cell-case-description">
                <h3>Complaint details</h3>
                <p>{selectedCase.description || "No additional description is available for this sample case."}</p>
              </section>
            </div>
            <footer className="cell-case-modal-actions">
              {selectedCase.status === "New" && (
                <button type="button" onClick={() => startInvestigation(selectedCase)}>Start Investigation</button>
              )}
              <button type="button" className="close-details" onClick={() => setSelectedCase(null)}>Close</button>
            </footer>
          </section>
        </div>
      )}
    </div>
  );
}
