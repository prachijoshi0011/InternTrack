

import { useState, useEffect } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import './App.css';

function App() {
  const [applications, setApplications] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('newest');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    company: '',
    role: '',
    date: '',
    status: 'Applied'
  });

  // Fetch applications from the backend
  useEffect(() => {
    fetch('http://localhost:5000/api/applications')
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to fetch applications');
        }
        return response.json();
      })
      .then(data => {
        setApplications(data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching applications:', error);
        setError('Could not connect to the backend.');
        setLoading(false);
      });
  }, []);

  // Handle form input changes
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value
    });
  }

  // Reset form
  function resetForm() {
    setFormData({
      company: '',
      role: '',
      date: '',
      status: 'Applied'
    });

    setEditingId(null);
    setShowForm(false);
  }

  // Add or update application
  
async function handleSubmit(event) {
  event.preventDefault();

  try {
    const url = editingId !== null
      ? `http://localhost:5000/api/applications/${editingId}`
      : 'http://localhost:5000/api/applications';

    const method = editingId !== null ? 'PUT' : 'POST';

    const response = await fetch(url, {
      method: method,
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(formData)
    });

    if (!response.ok) {
      throw new Error('Could not save application');
    }

    const savedApplication = await response.json();

    if (editingId !== null) {
      setApplications(prev =>
        prev.map(app =>
          app.id === editingId ? savedApplication : app
        )
      );
    } else {
      setApplications(prev => [...prev, savedApplication]);
    }

    resetForm();

  } catch (error) {
    console.error(error);
    alert('Could not save application. Please try again.');
  }
}
// Update application status
async function handleStatusChange(id, newStatus) {
  try {
    const response = await fetch(
      `http://localhost:5000/api/applications/${id}`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      }
    );

    if (!response.ok) {
      throw new Error('Could not update status');
    }

    const updatedApp = await response.json();

    setApplications(prev =>
      prev.map(app =>
        app.id === id ? updatedApp : app
      )
    );

  } catch (error) {
    console.error(error);
    alert('Could not update status. Please try again.');
  }
}
  // Edit application
  function handleEdit(app) {
    setEditingId(app.id);

    setFormData({
      company: app.company,
      role: app.role,
      date: app.date,
      status: app.status
    });

    setShowForm(true);
  }

  // Delete application
 
async function handleDelete(id) {
  try {
    const response = await fetch(
      `http://localhost:5000/api/applications/${id}`,
      {
        method: 'DELETE'
      }
    );

    if (!response.ok) {
      throw new Error('Could not delete application');
    }

    setApplications(prev =>
      prev.filter(app => app.id !== id)
    );

    if (editingId === id) {
      resetForm();
    }

  } catch (error) {
    console.error(error);
    alert('Could not delete application. Please try again.');
  }
}
// Export applications to CSV
function exportToCSV() {
  if (applications.length === 0) {
    alert('No applications to export.');
    return;
  }

  const headers = ['Company', 'Role', 'Date', 'Status'];

  const rows = applications.map(app => [
    app.company,
    app.role,
    app.date,
    app.status
  ]);

  const csvContent = [
    headers,
    ...rows
  ]
    .map(row =>
      row.map(value =>
        `"${String(value ?? '').replace(/"/g, '""')}"`
      ).join(',')
    )
    .join('\n');

  const blob = new Blob([csvContent], {
    type: 'text/csv;charset=utf-8;'
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = 'InternTrack_Applications.csv';
  link.click();

  URL.revokeObjectURL(url);
}
  // Dashboard statistics

  const filteredApplications = applications.filter((app) => {
  const matchesSearch =
    app.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
    app.role.toLowerCase().includes(searchTerm.toLowerCase());

  const matchesStatus =
    statusFilter === 'All' || app.status === statusFilter;

  return matchesSearch && matchesStatus;
});
const sortedApplications = [...filteredApplications].sort(
  (a, b) => {
    if (sortOrder === 'newest') {
      return new Date(b.date) - new Date(a.date);
    }

    return new Date(a.date) - new Date(b.date);
  }
);
  const total = applications.length;

  const shortlisted = applications.filter(
    app => app.status === 'Shortlisted'
  ).length;

  const underReview = applications.filter(
    app => app.status === 'Under Review'
  ).length;

  const rejected = applications.filter(
    app => app.status === 'Rejected'
  ).length;
  const activeApplications = applications.filter(
  app => app.status === 'Applied' || app.status === 'Under Review'
).length;

const shortlistingRate = applications.length > 0
  ? ((shortlisted / applications.length) * 100).toFixed(1)
  : 0;

const rejectionRate = applications.length > 0
  ? ((rejected / applications.length) * 100).toFixed(1)
  : 0;
  const chartData = [
  { name: 'Applied', value: applications.filter(app => app.status === 'Applied').length },
  { name: 'Shortlisted', value: shortlisted },
  { name: 'Under Review', value: underReview },
  { name: 'Rejected', value: rejected }
];

const chartColors = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444'];

  return (
    <div className="app">

      <aside className="sidebar">
        <h2 className="logo">InternTrack.</h2>

        <p className="menu-title">MENU</p>

        <div className="nav-item active">▦ Dashboard</div>
        <div className="nav-item">▤ Applications</div>
        <div className="nav-item">▣ Interviews</div>
        <div className="nav-item">⚙ Settings</div>

        <div className="sidebar-bottom">
          <div className="profile">PJ</div>

          <div>
            <strong>My Workspace</strong>
            <p>Student Account</p>
          </div>
        </div>
      </aside>

      <main className="main-content">

        <header className="topbar">
          <div>
            <h2>Dashboard</h2>
            <p>Welcome back! Here's your internship progress.</p>
          </div>

          <div className="user-avatar">PJ</div>
        </header>

        <section className="stats">

          <div className="stat-card">
            <p>Total Applications</p>
            <h1>{total}</h1>
            <span>All your applications</span>
          </div>

          <div className="stat-card">
            <p>Shortlisted</p>
            <h1>{shortlisted}</h1>
            <span>Good progress!</span>
          </div>

          <div className="stat-card">
            <p>Under Review</p>
            <h1>{underReview}</h1>
            <span>Waiting for response</span>
          </div>

          <div className="stat-card">
            <p>Rejected</p>
            <h1>{rejected}</h1>
            <span>Keep trying!</span>
          </div>

                </section>

        {/* Dashboard Insights */}
        <section className="insights-section">
          <div className="insight-card">
            <h3>Active Applications</h3>
            <h2>{activeApplications}</h2>
            <p>Applied + Under Review</p>
          </div>

          <div className="insight-card">
            <h3>Shortlisting Rate</h3>
            <h2>{shortlistingRate}%</h2>
            <p>Applications shortlisted</p>
          </div>

          <div className="insight-card">
            <h3>Rejection Rate</h3>
            <h2>{rejectionRate}%</h2>
            <p>Applications rejected</p>
          </div>
        </section>

        <section className="analytics-section">
  <div className="section-heading">
    <div>
      <h2>Application Analytics</h2>
      <p>Overview of your application statuses.</p>
    </div>
  </div>

  <div className="chart-container">
    {applications.length === 0 ? (
      <p>Add applications to see your analytics.</p>
    ) : (
      <ResponsiveContainer width="100%" height={280}>
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={95}
            labelLine={false}
            label={false}
          >
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={chartColors[index]}
              />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    )}
  </div>
</section>

        <section className="applications">

          <div className="section-heading">
            <div>
              <h2>Recent Applications</h2>
              <p>Keep track of your internship applications.</p>
            </div>

            <button
              type="button"
              className="add-button"
              onClick={() => {
                resetForm();
                setShowForm(true);
              }}
            >
              + Add Application
            </button>
          </div>

          {showForm && (
            <form
              className="application-form"
              onSubmit={handleSubmit}
            >

              <h3>
                {editingId !== null
                  ? 'Edit Application'
                  : 'New Internship Application'}
              </h3>

              <label>Company Name</label>

              <input
                type="text"
                name="company"
                placeholder="Enter company name"
                value={formData.company}
                onChange={handleChange}
                required
              />

              <label>Job Role</label>

              <input
                type="text"
                name="role"
                placeholder="Enter internship role"
                value={formData.role}
                onChange={handleChange}
                required
              />

              <label>Application Date</label>

              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
              />

              <label>Application Status</label>

              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option>Applied</option>
                <option>Shortlisted</option>
                <option>Under Review</option>
                <option>Rejected</option>
              </select>

              <button
                type="submit"
                className="save-button"
              >
                Save Application
              </button>

              <button
                type="button"
                onClick={resetForm}
              >
                Cancel
              </button>

            </form>
          )}
<button
  type="button"
  onClick={exportToCSV}
  className="export-button"
>
  Export CSV
</button>
<div className="search-filter">

  <input
    type="text"
    placeholder="Search by company or job role..."
    value={searchTerm}
    onChange={(event) => setSearchTerm(event.target.value)}
  />

</div>
<div className="sort-filter">
  <label>Sort by date:</label>

  <select
    value={sortOrder}
    onChange={(event) => setSortOrder(event.target.value)}
  >
    <option value="newest">Newest First</option>
    <option value="oldest">Oldest First</option>
  </select>
</div>

<div className="status-filters">
  {['All', 'Applied', 'Shortlisted', 'Under Review', 'Rejected'].map(status => (
    <button
      key={status}
      className={statusFilter === status ? 'active-filter' : ''}
      onClick={() => setStatusFilter(status)}
    >
      {status}
    </button>
  ))}
</div>



          <div className="table-wrapper">

            {loading ? (
              <p>Loading applications...</p>
            ) : error ? (
              <p>{error}</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>COMPANY</th>
                    <th>POSITION</th>
                    <th>DATE APPLIED</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {sortedApplications.map(app => (
                                        <tr key={app.id}>

                      <td data-label="Company">
                        <strong>{app.company}</strong>
                      </td>

                      <td data-label="Position">{app.role}</td>

                      <td data-label="Date Applied">{app.date}</td>

                    <td data-label="Status">
  <select
    value={app.status}
    onChange={(e) =>
      handleStatusChange(app.id, e.target.value)
    }
    className={`status ${app.status
      .toLowerCase()
      .replaceAll(' ', '-')}`}
  >
    <option value="Applied">Applied</option>
    <option value="Shortlisted">Shortlisted</option>
    <option value="Under Review">Under Review</option>
    <option value="Rejected">Rejected</option>
  </select>
</td>

                      <td data-label="Action">
                        <button
                          type="button"
                          onClick={() => handleEdit(app)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(app.id)}
                        >
                          Delete
                        </button>
                      </td>

                    </tr>
                  ))}
                  {filteredApplications.length === 0 && (                    <tr>
                      <td colSpan="5">
                        No applications yet. Add your first application!
                      </td>
                    </tr>
                  )}

                </tbody>
              </table>
            )}

          </div>

        </section>

      </main>

    </div>
  );
}

export default App;

