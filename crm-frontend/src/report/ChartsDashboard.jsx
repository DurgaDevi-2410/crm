import React from "react";
import StudentReports from "./StudentReports";
import StaffReports from "./StaffReports";
import FinancialReports from "./FinancialReports";
import "./ChartsDashboard.css";

export default function ReportsDashboard() {
  return (
    <div>
      <h2>Reports Dashboard</h2>

      <div className="card">
        <h3>Quick Overview</h3>
        <p>Use the menu to open detailed reports. Below are quick embeds:</p>

        <div className="grid-2">
          <div className="card">
            <StudentReports />
          </div>
          <div className="card">
            <StaffReports />
          </div>
        </div>

        <div className="card" style={{ marginTop: 12 }}>
          <FinancialReports />
        </div>
      </div>
    </div>
  );
}
