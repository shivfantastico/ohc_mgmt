import React from 'react'

const Dashboard = () => {
  return (
    <div className="dashboard-page">
      <div className="dashboard-shell">
        <div className="dashboard-hero">
          <div className="hero-mark" aria-hidden="true">
            <span className="hero-plus" />
          </div>
          <div className="hero-text">
            <div className="hero-title">Clinical Dashboard</div>
            <div className="hero-subtitle">Overview of daily operations and patient care</div>
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="dashboard-card">
            <div className="card-label">Today&apos;s Tokens</div>
            <div className="card-value">--</div>
            <div className="card-meta">Queue status and intake volume</div>
          </div>
          <div className="dashboard-card">
            <div className="card-label">Patients Seen</div>
            <div className="card-value">--</div>
            <div className="card-meta">Completed consultations</div>
          </div>
          <div className="dashboard-card">
            <div className="card-label">Pending Reviews</div>
            <div className="card-value">--</div>
            <div className="card-meta">Follow-up needed</div>
          </div>
          <div className="dashboard-card">
            <div className="card-label">Stock Alerts</div>
            <div className="card-value">--</div>
            <div className="card-meta">Medicines to replenish</div>
          </div>
        </div>

        <div className="dashboard-panels">
          <div className="dashboard-panel">
            <div className="panel-title">Quick Actions</div>
            <ul className="panel-list">
              <li>Register new token</li>
              <li>Update medicine stock</li>
              <li>Start patient prescription</li>
              <li>Review medical reports</li>
            </ul>
          </div>
          <div className="dashboard-panel">
            <div className="panel-title">Clinic Notes</div>
            <p className="panel-text">
              Maintain accurate patient records and ensure prescriptions are reviewed
              before finalizing reports.
            </p>
            <div className="panel-tag">Compliance checklist ready</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
