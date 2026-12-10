import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { loadSubmittedComplaints, saveSubmittedComplaint } from "../utils/complaints";

export default function StudentDashboard({ identifier }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState("Overview");
  const [complaints, setComplaints] = useState(loadSubmittedComplaints);
  const [complaintFormOpen, setComplaintFormOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [complaintForm, setComplaintForm] = useState({
    subject: "",
    category: "",
    institution: "",
    rollNumber: "",
    description: "",
  });

  useEffect(() => {
    const syncComplaints = (event) => {
      if (event.key && event.key !== "eduresolve-complaints") {
        return;
      }
      setComplaints(loadSubmittedComplaints());
    };

    window.addEventListener("storage", syncComplaints);
    return () => window.removeEventListener("storage", syncComplaints);
  }, []);

  const openComplaintForm = () => {
    setComplaintForm({
      subject: "",
      category: "",
      institution: "",
      rollNumber: "",
      description: "",
    });
    setComplaintFormOpen(true);
    setMenuOpen(false);
  };

  const showMyComplaints = () => {
    setActiveNav("My Complaints");
    setMenuOpen(false);
    const complaintsSection = document.getElementById("my-complaints");
    if (complaintsSection && typeof complaintsSection.scrollIntoView === "function") {
      complaintsSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const fillSampleComplaint = () => {
    setComplaintForm({
      subject: "Hostel maintenance delay",
      category: "Infrastructure",
      institution: "Govt. Engineering College",
      rollNumber: "0133cy241127",
      description: "The hostel water supply has been unreliable for several days. I have informed the hostel office, but the issue has not been resolved.",
    });
  };

  const submitComplaint = (event) => {
    event.preventDefault();
    const complaintId = `EDR-2026-${String(1049 + complaints.length).padStart(4, "0")}`;
    const complaint = {
      id: complaintId,
      subject: complaintForm.subject.trim(),
      category: complaintForm.category,
      date: new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      status: "Forwarded",
      description: complaintForm.description.trim(),
      institution: complaintForm.institution.trim(),
      rollNumber: complaintForm.rollNumber.trim(),
      student: "Shlok Chaubey",
      assignedCell: "North Zone Cell",
    };

    saveSubmittedComplaint(complaint);
    setComplaints((current) => [complaint, ...current]);
    setComplaintFormOpen(false);
    setActiveNav("My Complaints");
    setNotice(`Complaint forwarded to North Zone Cell. Your case ID is ${complaintId}.`);
    window.setTimeout(() => setNotice(""), 4000);
  };

  return (
    <div className="student-dashboard">
      {notice && <div className="student-toast" role="status">{notice}</div>}
      <aside className="student-sidebar">
        <div className="student-logo">
          <div className="student-logo-mark" aria-hidden="true">ER</div>
          <span>EduResolve</span>
        </div>

        <nav className="student-nav" aria-label="Student navigation">
          <button className={activeNav === "Overview" ? "active" : ""} type="button" onClick={() => setActiveNav("Overview")}>
            <span aria-hidden="true">⌂</span> Overview
          </button>
          <button className={activeNav === "My Complaints" ? "active" : ""} type="button" onClick={showMyComplaints}>
            <span aria-hidden="true">▤</span> My Complaints
          </button>
          <button type="button" onClick={openComplaintForm}>
            <span aria-hidden="true">＋</span> New Complaint
          </button>
          <button type="button">
            <span aria-hidden="true">◷</span> Activity
          </button>
        </nav>

        <div className="student-sidebar-footer">
          <button type="button"><span aria-hidden="true">?</span> Help & Support</button>
          <Link to="/login"><span aria-hidden="true">↪</span> Sign out</Link>
        </div>
      </aside>

      <main className="student-main">
        <header className="student-header">
          <button
            className="student-menu-button"
            type="button"
            onClick={() => setMenuOpen((current) => !current)}
            aria-label="Toggle menu"
          >
            ☰
          </button>
          <div className="student-search">
            <span aria-hidden="true">⌕</span>
            <input aria-label="Search complaints" placeholder="Search complaints..." />
          </div>
          <div className="student-profile">
            <button type="button" aria-label="Notifications">♢</button>
            <div className="student-avatar">SC</div>
            <div>
              <strong>Shlok Chaubey</strong>
              <small>{identifier || "shlok@gmail"}</small>
            </div>
          </div>
        </header>

        {menuOpen && (
          <nav className="student-mobile-nav" aria-label="Mobile student navigation">
            <button type="button" onClick={() => { setActiveNav("Overview"); setMenuOpen(false); }}>Overview</button>
            <button type="button" onClick={showMyComplaints}>My Complaints</button>
            <button type="button" onClick={openComplaintForm}>New Complaint</button>
          </nav>
        )}

        <div className="student-content">
          <section className="student-welcome">
            <div>
              <p>{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</p>
              <h1>Good morning, Shlok</h1>
            </div>
            <button type="button" onClick={openComplaintForm}>＋ File a Complaint</button>
          </section>

          <section className="student-stats" aria-label="Complaint summary">
            <article>
              <span className="stat-icon blue" aria-hidden="true">▤</span>
              <div><small>Total Complaints</small><strong>{complaints.length}</strong></div>
              <em>Filed by you</em>
            </article>
            <article>
              <span className="stat-icon amber" aria-hidden="true">◷</span>
              <div><small>Awaiting Review</small><strong>{complaints.filter((item) => item.status === "Forwarded").length}</strong></div>
              <em>Routed to a cell</em>
            </article>
            <article>
              <span className="stat-icon blue" aria-hidden="true">↗</span>
              <div><small>In Progress</small><strong>{complaints.filter((item) => item.status === "In Progress").length}</strong></div>
              <em>Under investigation</em>
            </article>
            <article>
              <span className="stat-icon green" aria-hidden="true">✓</span>
              <div><small>Resolved</small><strong>{complaints.filter((item) => item.status === "Resolved").length}</strong></div>
              <em>Closed cases</em>
            </article>
          </section>

          <section className="student-panel" id="my-complaints" aria-label="My complaints">
            <div className="student-panel-heading">
              <div>
                <p>Recent activity</p>
                <h2>My Complaints</h2>
              </div>
              <button type="button" onClick={showMyComplaints}>View all →</button>
            </div>

            <div className="complaints-table">
              <div className="table-head">
                <span>Complaint ID</span>
                <span>Subject</span>
                <span>Category</span>
                <span>Submitted</span>
                <span>Status</span>
              </div>
              {complaints.map((complaint) => (
                <div className="table-row" key={complaint.id}>
                  <strong>{complaint.id}</strong>
                  <span>{complaint.subject}</span>
                  <span>
                    {complaint.category}
                    {complaint.rollNumber && <small className="complaint-roll">Roll no. {complaint.rollNumber}</small>}
                  </span>
                  <span>{complaint.date}</span>
                  <span className={`status status-${complaint.status.toLowerCase().replace(" ", "-")}`}>
                    {complaint.status}
                  </span>
                </div>
              ))}
              {complaints.length === 0 && (
                <div className="student-empty">
                  No complaints filed yet. Use “File a Complaint” to submit your first case.
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
      {complaintFormOpen && (
        <div className="complaint-modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setComplaintFormOpen(false);
        }}>
          <section
            className="complaint-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="complaint-form-title"
          >
            <div className="complaint-modal-heading">
              <div>
                <p>STUDENT GRIEVANCE</p>
                <h2 id="complaint-form-title">File a new complaint</h2>
                <span>Provide the details below so the appropriate cell can review your case.</span>
              </div>
              <div className="complaint-modal-tools">
                <button
                  type="button"
                  className="sample-fill-dot"
                  aria-label="Fill sample complaint details"
                  title="Fill sample complaint details"
                  onClick={fillSampleComplaint}
                />
                <button type="button" aria-label="Close complaint form" onClick={() => setComplaintFormOpen(false)}>×</button>
              </div>
            </div>
            <form className="complaint-form" onSubmit={submitComplaint}>
              <label htmlFor="complaint-subject">Complaint subject</label>
              <input id="complaint-subject" name="subject" value={complaintForm.subject} onChange={(event) => setComplaintForm((current) => ({ ...current, subject: event.target.value }))} required maxLength={100} placeholder="Briefly describe your issue" />

              <div className="complaint-form-row">
                <div>
                  <label htmlFor="complaint-category">Category</label>
                  <select id="complaint-category" name="category" value={complaintForm.category} onChange={(event) => setComplaintForm((current) => ({ ...current, category: event.target.value }))} required>
                    <option value="" disabled>Select a category</option>
                    <option>Academic</option>
                    <option>Infrastructure</option>
                    <option>Scholarship</option>
                    <option>Placement</option>
                    <option>Faculty</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="complaint-institution">Institution</label>
                  <input id="complaint-institution" name="institution" value={complaintForm.institution} onChange={(event) => setComplaintForm((current) => ({ ...current, institution: event.target.value }))} required maxLength={100} placeholder="Enter your institution" />
                </div>
              </div>

              <label htmlFor="complaint-roll-number">Student roll number</label>
              <input id="complaint-roll-number" name="rollNumber" value={complaintForm.rollNumber} onChange={(event) => setComplaintForm((current) => ({ ...current, rollNumber: event.target.value }))} required maxLength={30} placeholder="Enter your roll number" />

              <label htmlFor="complaint-description">What happened?</label>
              <textarea id="complaint-description" name="description" value={complaintForm.description} onChange={(event) => setComplaintForm((current) => ({ ...current, description: event.target.value }))} required minLength={10} maxLength={2000} rows={5} placeholder="Include relevant details, dates, and steps already taken." />
              <p className="complaint-form-note">Your case will be routed to the cell responsible for your institution and jurisdiction.</p>
              <div className="complaint-form-actions">
                <button type="button" className="cancel" onClick={() => setComplaintFormOpen(false)}>Cancel</button>
                <button type="submit">Submit Complaint <span aria-hidden="true">→</span></button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
