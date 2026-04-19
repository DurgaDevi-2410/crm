// src/report/StudentReports.jsx

import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer
} from "recharts";
import axios from "axios";
import { exportJsonToExcel } from "./utils/exportExcel";
import { exportJsonToPDF } from "./utils/exportPDF";
import "./StudentReports.css";

export default function StudentReports() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  // ---------------- FETCH STUDENTS (Django) ----------------
  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/students/");
      const data = Array.isArray(res.data) ? res.data : [];
      setStudents(data);
    } catch (err) {
      console.error("Failed to load students:", err);
      alert("Failed to load students");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // ---------------- SEARCH ----------------
  const filtered = students.filter(
    (s) =>
      s.studentName?.toLowerCase().includes(search.toLowerCase()) ||
      (s.studentID + "").includes(search)
  );

  // ---------------- SAFE NUMBER ----------------
  const toNumber = (v) => Number(v || 0);

  // ---------------- SUMMARY ----------------
  const totalStudents = filtered.length;
  const totalPaid = filtered.reduce((sum, s) => sum + toNumber(s.amountPaid), 0);
  const totalDue = filtered.reduce((sum, s) => sum + toNumber(s.dueAmount), 0);

  const avgAttendance = Math.round(
    filtered.reduce((sum, s) => {
      const att = Array.isArray(s.attendance) ? s.attendance : [];
      const p = att.filter(a => a.status === "Present").length;
      return sum + (att.length ? (p / att.length) * 100 : 0);
    }, 0) / (filtered.length || 1)
  );

  // ---------------- CHARTS ----------------
  const attendanceData = useMemo(
    () =>
      filtered.map((s) => {
        const att = Array.isArray(s.attendance) ? s.attendance : [];
        const p = att.filter((a) => a.status === "Present").length;
        const percent = Math.round((att.length ? p / att.length : 0) * 100);
        return {
          name: s.studentName || "Student",
          attendance: percent,
        };
      }),
    [filtered]
  );

  const feesData = useMemo(
    () =>
      filtered.map((s) => ({
        name: s.studentName || "",
        paid: toNumber(s.amountPaid),
        due: toNumber(s.dueAmount),
      })),
    [filtered]
  );

  // ---------------- EXPORT DATA ----------------
  const exportRows = filtered.map((s) => [
    s.studentID,
    s.studentName,
    s.course,
    s.batch,
    toNumber(s.amountPaid),
    toNumber(s.dueAmount),
  ]);

  return (
    <div className="report-dashboard">
      <h2 className="title">📊 Student Report Dashboard</h2>

      {/* -------- Summary Cards -------- */}
      <div className="stats-cards">
        <div className="card stat">
          <h4>Total Students</h4>
          <p>{totalStudents}</p>
        </div>
        <div className="card stat">
          <h4>Total Fees Collected</h4>
          <p>₹ {totalPaid}</p>
        </div>
        <div className="card stat">
          <h4>Total Fees Due</h4>
          <p>₹ {totalDue}</p>
        </div>
        <div className="card stat">
          <h4>Avg Attendance</h4>
          <p>{avgAttendance}%</p>
        </div>
      </div>

      {/* -------- Charts -------- */}
      <div className="chart-grid">
        {/* Attendance Bar Chart */}
        <div className="card chart-box">
          <h4>Attendance Overview</h4>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={attendanceData}>
              <XAxis dataKey="name" hide />
              <YAxis />
              <Tooltip />
              <Bar dataKey="attendance" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Fees Line Chart */}
        <div className="card chart-box">
          <h4>Fees Paid vs Due</h4>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={feesData}>
              <XAxis dataKey="name" hide />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="paid" />
              <Line type="monotone" dataKey="due" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* -------- Search + Export Buttons -------- */}
      <div className="d-flex justify-content-between align-items-center mb-4 p-3" style={{ background: "#fff", borderRadius: "10px", border: "1px solid #edf1f5" }}>
        <div style={{ flex: "1", maxWidth: "400px" }}>
          <input
            className="form-control"
            placeholder="🔍 Search student name or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ borderRadius: "8px", padding: "10px 15px", border: "1px solid #cbd5e1", width: "100%" }}
          />
        </div>

        <div className="d-flex gap-3">
          <button
            className="btn btn-success"
            disabled={loading || filtered.length === 0}
            onClick={() =>
              exportJsonToExcel(filtered, "Students", "Students_Report.xlsx")
            }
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
            disabled={loading || filtered.length === 0}
            onClick={() =>
              exportJsonToPDF(
                "Student Report",
                ["ID", "Name", "Course", "Batch", "Paid", "Due"],
                exportRows,
                "Students_Report.pdf"
              )
            }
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

      {/* -------- Student Table -------- */}
      <div style={{ background: "#fff", borderRadius: "10px", padding: "20px", border: "1px solid #edf1f5", marginTop: "20px" }}>
        <h4 style={{ color: "#0f2733", fontWeight: "600", marginBottom: "20px" }}>Student List</h4>
        <table className="table" style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #edf1f5", color: "#64748b", fontSize: "14px", textTransform: "uppercase" }}>
              <th style={{ padding: "12px 15px", border: "none" }}>ID</th>
              <th style={{ padding: "12px 15px", border: "none" }}>Name</th>
              <th style={{ padding: "12px 15px", border: "none" }}>Course</th>
              <th style={{ padding: "12px 15px", border: "none" }}>Batch</th>
              <th style={{ padding: "12px 15px", border: "none" }}>Paid</th>
              <th style={{ padding: "12px 15px", border: "none" }}>Due</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length > 0 ? (
              filtered.map((s) => (
                <tr key={s.studentID} style={{ borderBottom: "1px solid #edf1f5" }}>
                  <td style={{ padding: "15px", color: "#334155", fontWeight: "500" }}>#{s.studentID}</td>
                  <td style={{ padding: "15px", color: "#334155", fontWeight: "500" }}>{s.studentName}</td>
                  <td style={{ padding: "15px", color: "#475569" }}>{s.course}</td>
                  <td style={{ padding: "15px", color: "#475569" }}>{s.batch}</td>
                  <td style={{ padding: "15px", color: "#10b981", fontWeight: "600" }}>₹{toNumber(s.amountPaid)}</td>
                  <td style={{ padding: "15px", color: "#ef4444", fontWeight: "600" }}>₹{toNumber(s.dueAmount)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="text-center" style={{ padding: "20px", color: "#64748b" }}>
                  No students found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
