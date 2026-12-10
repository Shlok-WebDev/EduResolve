import { fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';
import CellDashboard from './components/CellDashboard';
import AdministratorDashboard from './components/AdministratorDashboard';

beforeEach(() => {
  localStorage.clear();
  window.history.pushState({}, '', '/');
});

test('renders the EduResolve login page', () => {
  render(<App />);
  expect(screen.getByText(/sign in to your account/i)).toBeInTheDocument();
  expect(screen.getByLabelText(/student id \/ email/i)).toHaveValue('');
  expect(screen.getByLabelText(/^password$/i)).toHaveValue('');
  expect(screen.getByRole('button', { name: /student: report and track complaints/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /administrator: manage the complete system/i })).toBeInTheDocument();
});

test('allows the student to sign in with the updated sample credentials', () => {
  render(<App />);
  fireEvent.change(screen.getByLabelText(/student id \/ email/i), { target: { value: 'Shlok1' } });
  fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'shlok' } });
  fireEvent.click(screen.getByRole('button', { name: /sign in as student/i }));

  expect(screen.getByRole('heading', { name: /good morning, shlok/i })).toBeInTheDocument();
  expect(screen.getByText('No complaints filed yet. Use “File a Complaint” to submit your first case.')).toBeInTheDocument();
  expect(screen.getAllByText('0')).toHaveLength(4);
});

test('lets a student submit a complaint and see it in their case list', () => {
  const { unmount } = render(<App />);
  fireEvent.change(screen.getByLabelText(/student id \/ email/i), { target: { value: 'Shlok1' } });
  fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'shlok' } });
  fireEvent.click(screen.getByRole('button', { name: /sign in as student/i }));
  fireEvent.click(screen.getByRole('button', { name: /file a complaint/i }));

  fireEvent.click(screen.getByRole('button', { name: /fill sample complaint details/i }));
  expect(screen.getByLabelText(/complaint subject/i)).toHaveValue('Hostel maintenance delay');
  expect(screen.getByLabelText(/category/i)).toHaveValue('Infrastructure');
  expect(screen.getByLabelText(/institution/i)).toHaveValue('Govt. Engineering College');
  expect(screen.getByLabelText(/student roll number/i)).toHaveValue('0133cy241127');
  expect(screen.getByLabelText(/what happened/i)).toHaveValue('The hostel water supply has been unreliable for several days. I have informed the hostel office, but the issue has not been resolved.');
  fireEvent.click(screen.getByRole('button', { name: /submit complaint/i }));

  expect(screen.getByText('EDR-2026-1049')).toBeInTheDocument();
  expect(screen.getByText('Hostel maintenance delay')).toBeInTheDocument();
  expect(screen.getByText(/roll no\. 0133cy241127/i)).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent(/EDR-2026-1049/);
  const myComplaintsButton = screen.getByRole('button', { name: /my complaints/i });
  fireEvent.click(myComplaintsButton);
  expect(myComplaintsButton).toHaveClass('active');
  expect(screen.getByText('EDR-2026-1049')).toBeInTheDocument();

  unmount();
  const { unmount: unmountCell } = render(<CellDashboard identifier="Shlok2" />);
  expect(screen.getByText('EDR-2026-1049')).toBeInTheDocument();
  expect(screen.getByText('The hostel water supply has been unreliable for several days. I have informed the hostel office, but the issue has not been resolved.')).toBeInTheDocument();
  expect(screen.getByText('0133cy241127')).toBeInTheDocument();

  fireEvent.click(screen.getAllByRole('button', { name: 'Review' })[0]);
  const caseDetails = screen.getByRole('dialog');
  expect(within(caseDetails).getByText('Shlok Chaubey')).toBeInTheDocument();
  expect(within(caseDetails).getByText('0133cy241127')).toBeInTheDocument();
  expect(within(caseDetails).getByText('The hostel water supply has been unreliable for several days. I have informed the hostel office, but the issue has not been resolved.')).toBeInTheDocument();
  expect(within(caseDetails).getByText('New')).toBeInTheDocument();
  expect(within(caseDetails).getByRole('button', { name: /start investigation/i })).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem('eduresolve-complaints'))[0].status).toBe('Forwarded');
  fireEvent.click(within(caseDetails).getByRole('button', { name: /start investigation/i }));
  expect(within(caseDetails).getByText('In Progress')).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem('eduresolve-complaints'))[0].status).toBe('In Progress');
  fireEvent.click(within(caseDetails).getByRole('button', { name: /close case details/i }));
  expect(screen.getByRole('button', { name: 'In Progress' })).toHaveClass('active');
  expect(screen.getByText('EDR-2026-1049')).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'Assigned Cases' }));
  expect(screen.queryByText('EDR-2026-1049')).not.toBeInTheDocument();
  expect(screen.getByText('No cases in assigned cases yet.')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'In Progress' }));
  expect(screen.getByText('EDR-2026-1049')).toBeInTheDocument();

  unmountCell();
  render(<AdministratorDashboard identifier="Shlok2" />);
  expect(screen.getByText('EDR-2026-1049')).toBeInTheDocument();
  expect(screen.getByText('Hostel maintenance delay')).toBeInTheDocument();
  expect(screen.getByText(/Shlok Chaubey/)).toBeInTheDocument();
  const adminCaseRow = screen.getByText('EDR-2026-1049').closest('.admin-table-row');
  expect(within(adminCaseRow).getByText('In Progress')).toBeInTheDocument();
  fireEvent.click(within(adminCaseRow).getByRole('button', { name: /review/i }));
  const adminCaseDetails = screen.getByRole('dialog');
  expect(within(adminCaseDetails).getByText('Shlok Chaubey')).toBeInTheDocument();
  expect(within(adminCaseDetails).getByText('0133cy241127')).toBeInTheDocument();
  expect(within(adminCaseDetails).getByText('The hostel water supply has been unreliable for several days. I have informed the hostel office, but the issue has not been resolved.')).toBeInTheDocument();
});

test('allows the administrator to sign in with the sample credentials', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /administrator: manage the complete system/i }));
  fireEvent.change(screen.getByLabelText(/official email/i), { target: { value: 'Shlok2' } });
  fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'shlok' } });
  fireEvent.click(screen.getByRole('button', { name: /sign in as administrator/i }));

  expect(screen.getByRole('heading', { name: /administrator dashboard/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /case management/i })).toBeInTheDocument();
  expect(screen.getByText('No student complaints have been submitted yet.')).toBeInTheDocument();
});

test('allows cell personnel to sign in with the sample credentials', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /cell personnel: review assigned cases/i }));
  fireEvent.change(screen.getByLabelText(/official email/i), { target: { value: 'Shlok2' } });
  fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'shlok' } });
  fireEvent.click(screen.getByRole('button', { name: /sign in as cell personnel/i }));

  expect(screen.getByRole('heading', { name: /assigned case review/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /assigned cases/i })).toBeInTheDocument();
  expect(screen.getByText('No student complaints have been assigned yet.')).toBeInTheDocument();
});

test('updates the cell dashboard when a student submits a complaint in another tab', () => {
  render(<CellDashboard identifier="Shlok2" />);
  expect(screen.queryByText('EDR-2026-1049')).not.toBeInTheDocument();

  const complaint = {
    id: 'EDR-2026-1049',
    subject: 'Hostel maintenance delay',
    student: 'Shlok Chaubey',
    rollNumber: '0133cy241127',
    institution: 'Govt. Engineering College',
    category: 'Infrastructure',
    description: 'The hostel water supply has been unreliable for several days.',
    assignedCell: 'North Zone Cell',
    priority: 'Medium',
    status: 'Forwarded',
    date: '10 Dec 2026',
  };
  localStorage.setItem('eduresolve-complaints', JSON.stringify([complaint]));
  fireEvent(window, new Event('storage'));

  expect(screen.getByText('EDR-2026-1049')).toBeInTheDocument();
  expect(screen.getByText('Shlok Chaubey')).toBeInTheDocument();
  expect(screen.getByText('0133cy241127')).toBeInTheDocument();
});
