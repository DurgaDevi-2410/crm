// src/report/ReportsDashboard.js (ChartsDashboard.jsx)

import React from "react";
import StudentReports from "./StudentReports";
import StaffReports from "./StaffReports";
import FinancialReports from "./FinancialReports";
import "./ChartsDashboard.css";

export default function ReportsDashboard() {
  return (
    <div className="main-dashboard-container">
      <h2>Reports Dashboard</h2>

      <div className="card quick-overview">
        <h3>Quick Overview</h3>
        <p>Use the menu to open detailed reports. Below are quick embeds:</p>

        <div className="grid-2">
          <div className="card embed-card">
            <StudentReports key="student-embed" />
          </div>
          <div className="card embed-card">
            <StaffReports key="staff-embed" />
          </div>
        </div>

        <div className="card embed-card" style={{ marginTop: 12 }}>
          <FinancialReports key="finance-embed" />
        </div>
      </div>
    </div>
  );
}