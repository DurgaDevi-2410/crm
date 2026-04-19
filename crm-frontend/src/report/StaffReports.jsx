// src/report/StaffReports.jsx

import React, { useEffect, useMemo, useState } from "react";
import {
  PieChart, Pie, Cell, Tooltip,
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer
} from "recharts";
import axios from "axios";
import { exportJsonToExcel } from "./utils/exportExcel";
import { exportJsonToPDF } from "./utils/exportPDF";
import "./StaffReports.css";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

export default function StaffReports() {
  const [staff, setStaff] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [search, setSearch] = useState("");

  // ------------------- FETCH STAFF DATA -------------------
  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/api/staff/")
      .then((res) => setStaff(res.data))
      .catch((err) => console.error("Error fetching staff:", err));
  }, []);

  // ---------------- FETCH STAFF ATTENDANCE -----------------
  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/api/staff-attendance/")
      .then((res) => setAttendance(res.data))
      .catch((err) => console.error("Error fetching attendance:", err));
  }, []);

  // ------------------- FILTER SEARCH -----------------------
  const filtered = staff.filter(
    (s) =>
      s.name?.toLowerCase().includes(search.toLowerCase()) ||
      (s.id + "").includes(search)
  );

  // ------------------- ROLE COUNTS (Pie Chart) -------------
  const roleCounts = useMemo(() => {
    const map = {};
    staff.forEach((s) => {
      map[s.role] = (map[s.role] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [staff]);

  // ------------------- STATUS COUNTS (Bar Chart) -----------
  const statusCounts = useMemo(() => {
    const map = {};
    staff.forEach((s) => {
      const status = s.status || "Unknown";
      map[status] = (map[status] || 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [staff]);

  // ---------------- EXCEL EXPORT ---------------------------
  const exportAllExcel = () =>
    exportJsonToExcel(filtered, "Staff", "Staff_Report.xlsx");

  // ---------------- PDF EXPORT -----------------------------
  const exportAllPDF = () => {
    const head = ["ID", "Name", "Email", "Role", "Status"];
    const body = filtered.map((s) => [
      s.id,
      s.name,
      s.email,
      s.role,
      s.status,
    ]);
    exportJsonToPDF("Staff Report", head, body, "Staff_Report.pdf");
  };

  return (
    <div className="report-dashboard">
      <h2 style={{ color: "#0f2733", fontWeight: "700", marginBottom: "20px" }}>📊 Staff Report Dashboard</h2>

      {/* ---------- Statistics ---------- */}
      <div className="stats-cards">
        <div className="card stat" style={{ borderLeft: "5px solid #6366f1" }}>
          <h4>Total Staff</h4>
          <p>{staff.length}</p>
        </div>
        <div className="card stat" style={{ borderLeft: "5px solid #10b981" }}>
          <h4>Active Staff</h4>
          <p>{staff.filter((s) => s.status === "Active").length}</p>
        </div>
        <div className="card stat" style={{ borderLeft: "5px solid #f59e0b" }}>
          <h4>Inactive Staff</h4>
          <p>{staff.filter((s) => s.status !== "Active").length}</p>
        </div>
        <div className="card stat" style={{ borderLeft: "5px solid #8b5cf6" }}>
          <h4>Total Roles</h4>
          <p>{roleCounts.length}</p>
        </div>
      </div>

      {/* ----------- Charts ----------- */}
      <div className="chart-grid">
        {/* Role Pie Chart */}
        <div className="card chart-box">
          <h4 style={{ fontWeight: "600" }}>Staff by Role</h4>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={roleCounts}
                dataKey="value"
                nameKey="name"
                outerRadius={80}
                label={({ name, value }) => `${name}: ${value}`}
                labelLine={false}
              >
                {roleCounts.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Status Bar Chart */}
        <div className="card chart-box">
          <h4 style={{ fontWeight: "600" }}>Staff by Status</h4>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={statusCounts}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#00C49F" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* -------- Search + Export Buttons -------- */}
      <div className="d-flex justify-content-between align-items-center mb-4 p-3" style={{ background: "#fff", borderRadius: "10px", border: "1px solid #edf1f5" }}>
        <div style={{ flex: "1", maxWidth: "400px" }}>
          <input
            className="form-control"
            placeholder="🔍 Search staff name or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ borderRadius: "8px", padding: "10px 15px", border: "1px solid #cbd5e1", width: "100%" }}
          />
        </div>

        <div className="d-flex gap-3">
          <button
            className="btn btn-success"
            onClick={exportAllExcel}
            style={{ 
              width: "180px", 
              height: "48px", 
              borderRadius: "10px", 
              fontWeight: "600", 
              backgroundColor: "#10b981", 
              border: "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px"
            }}
          >
            📊 Export Excel
          </button>

          <button
            className="btn btn-danger"
            onClick={exportAllPDF}
            style={{ 
              width: "180px", 
              height: "48px", 
              borderRadius: "10px", 
              fontWeight: "600", 
              backgroundColor: "#ef4444", 
              border: "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px"
            }}
          >
            📄 Export PDF
          </button>
        </div>
      </div>

      {/* -------- Staff Table -------- */}
      <div style={{ background: "#fff", borderRadius: "10px", padding: "20px", border: "1px solid #edf1f5", marginTop: "20px" }}>
        <h4 style={{ color: "#0f2733", fontWeight: "600", marginBottom: "20px" }}>Staff List</h4>
        <table className="table" style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #edf1f5", color: "#64748b", fontSize: "14px", textTransform: "uppercase" }}>
              <th style={{ padding: "12px 15px", border: "none" }}>ID</th>
              <th style={{ padding: "12px 15px", border: "none" }}>Name</th>
              <th style={{ padding: "12px 15px", border: "none" }}>Email</th>
              <th style={{ padding: "12px 15px", border: "none" }}>Role</th>
              <th style={{ padding: "12px 15px", border: "none" }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length > 0 ? (
              filtered.map((s) => (
                <tr key={s.id} style={{ borderBottom: "1px solid #edf1f5" }}>
                  <td style={{ padding: "15px", color: "#334155", fontWeight: "500" }}>#{s.id}</td>
                  <td style={{ padding: "15px", color: "#334155", fontWeight: "500" }}>{s.name}</td>
                  <td style={{ padding: "15px", color: "#475569" }}>{s.email}</td>
                  <td style={{ padding: "15px", color: "#475569" }}>{s.role}</td>
                  <td style={{ padding: "15px" }}>
                    <span style={{
                      padding: "5px 12px",
                      borderRadius: "20px",
                      fontSize: "13px",
                      fontWeight: "500",
                      backgroundColor: s.status === "Active" ? "#e0f2fe" : "#f1f5f9",
                      color: s.status === "Active" ? "#0284c7" : "#475569"
                    }}>
                      {s.status}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="text-center" style={{ padding: "20px", color: "#64748b" }}>
                  No staff found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
