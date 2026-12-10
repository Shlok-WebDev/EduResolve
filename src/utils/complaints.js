const STORAGE_KEY = "eduresolve-complaints";

export function loadSubmittedComplaints() {
  const savedComplaints = localStorage.getItem(STORAGE_KEY);
  if (!savedComplaints) {
    return [];
  }

  const complaints = JSON.parse(savedComplaints);
  if (!Array.isArray(complaints)) {
    throw new Error("Saved EduResolve complaints must be a list.");
  }

  return complaints;
}

export function saveSubmittedComplaint(complaint) {
  const complaints = loadSubmittedComplaints();
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...complaints, complaint]));
}

export function updateSubmittedComplaint(id, updates) {
  const complaints = loadSubmittedComplaints();
  const complaintIndex = complaints.findIndex((complaint) => complaint.id === id);
  if (complaintIndex < 0) {
    return false;
  }

  complaints[complaintIndex] = { ...complaints[complaintIndex], ...updates };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
  return true;
}
