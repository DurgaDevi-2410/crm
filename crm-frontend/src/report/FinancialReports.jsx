// src/report/FinancialReports.js (FinancialReports.jsx)

import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { exportJsonToExcel } from "./utils/exportExcel"; // Correct path for this structure
import { exportJsonToPDF } from "./utils/exportPDF";     // Correct path for this structure

export default function FinancialReports() {
  const [students, setStudents] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  // ---------------- FETCH DATA (Django) ----------------
  const fetchData = async () => {
    setLoading(true);
    try {
      const [stuRes, expRes] = await Promise.all([
        axios.get("http://127.0.0.1:8000/api/students/"),
        axios.get("http://127.0.0.1:8000/api/expense/")
      ]);
      setStudents(Array.isArray(stuRes.data) ? stuRes.data : []);
      setExpenses(Array.isArray(expRes.data) ? expRes.data : []);
    } catch (err) {
      console.error("Failed to load financial data:", err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ---------------- CALCULATE REVENUE ----------------
  const revenueByMonth = useMemo(() => {
    const map = {};
    students.forEach(s => {
      const payments = Array.isArray(s.payments) ? s.payments : [];
      payments.forEach(p => {
        const m = p.date?.slice(0, 7) || "Unknown";
        map[m] = (map[m] || 0) + (Number(p.amount) || 0);
      });
    });
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, amount]) => ({ month, amount }));
  }, [students]);

  const pendingFees = useMemo(() => {
    return students
      .filter(s => (Number(s.dueAmount) || 0) > 0)
      .filter(s => 
        s.studentName?.toLowerCase().includes(search.toLowerCase()) || 
        (s.studentID + "").includes(search)
      )
      .map(s => ({ id: s.studentID, name: s.studentName, due: s.dueAmount }));
  }, [students, search]);

  const totalRevenue = useMemo(() => {
    return students.reduce((sum, s) => sum + (Number(s.amountPaid) || 0), 0);
  }, [students]);

  const totalExpenses = useMemo(() => {
    return expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  }, [expenses]);

  const profit = totalRevenue - totalExpenses;

  const exportPendingExcel = () => exportJsonToExcel(pendingFees, "PendingFees", "Pending_Fees.xlsx");
  const exportRevenuePDF = () => {
    const head = ["Month", "Amount"];
    const body = revenueByMonth.map(r => [r.month, r.amount]);
    exportJsonToPDF("Revenue By Month", head, body, "Revenue_Report.pdf");
  };

  return (
    <div className="report-dashboard">
      <h2 style={{ color: "#0f2733", fontWeight: "700", marginBottom: "20px" }}>💰 Financial Reports</h2>

      {/* -------- Summary Cards -------- */}
      <div className="stats-cards">
        <div className="card stat" style={{ borderLeft: "5px solid #10b981" }}>
          <h4>Total Revenue</h4>
          <p>₹{totalRevenue}</p>
        </div>
        <div className="card stat" style={{ borderLeft: "5px solid #ef4444" }}>
          <h4>Total Expenses</h4>
          <p>₹{totalExpenses}</p>
        </div>
        <div className="card stat" style={{ borderLeft: "5px solid #6366f1" }}>
          <h4>Net Profit</h4>
          <p style={{ color: profit >= 0 ? "#10b981" : "#ef4444" }}>₹{profit}</p>
        </div>
      </div>

      {/* ----------- Charts ----------- */}
      <div className="chart-grid">
        <div className="card chart-box">
          <h4 style={{ fontWeight: "600" }}>Revenue by Month</h4>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={revenueByMonth}>
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="amount" stroke="#6366f1" strokeWidth={3} dot={{ r: 6 }} activeDot={{ r: 8 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card chart-box">
          <h4 style={{ fontWeight: "600" }}>Pending Fees Overview</h4>
          <div style={{ padding: "20px", textAlign: "center" }}>
            <h1 style={{ fontSize: "3rem", fontWeight: "800", color: "#ef4444" }}>{pendingFees.length}</h1>
            <p style={{ color: "#64748b" }}>Students with pending payments</p>
          </div>
        </div>
      </div>

      {/* -------- Search + Export Buttons -------- */}
      <div className="d-flex justify-content-between align-items-center mb-4 p-3" style={{ background: "#fff", borderRadius: "10px", border: "1px solid #edf1f5" }}>
        <div style={{ flex: "1", maxWidth: "400px" }}>
          <input
            className="form-control"
            placeholder="🔍 Search student by name or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ borderRadius: "8px", padding: "10px 15px", border: "1px solid #cbd5e1", width: "100%" }}
          />
        </div>

        <div className="d-flex gap-3">
          <button
            className="btn btn-success"
            onClick={exportPendingExcel}
            style={{ 
              width: "200px", 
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
            📊 Export Pending Fees
          </button>

          <button
            className="btn btn-danger"
            onClick={exportRevenuePDF}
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
            📄 Export Revenue
          </button>
        </div>
      </div>

      {/* -------- Pending Fees Table -------- */}
      <div style={{ background: "#fff", borderRadius: "10px", padding: "20px", border: "1px solid #edf1f5", marginTop: "20px" }}>
        <h4 style={{ color: "#0f2733", fontWeight: "600", marginBottom: "20px" }}>Pending Fees List</h4>
        <table className="table" style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #edf1f5", color: "#64748b", fontSize: "14px", textTransform: "uppercase" }}>
              <th style={{ padding: "12px 15px", border: "none" }}>ID</th>
              <th style={{ padding: "12px 15px", border: "none" }}>Student Name</th>
              <th style={{ padding: "12px 15px", border: "none" }}>Due Amount</th>
            </tr>
          </thead>
          <tbody>
            {pendingFees.length > 0 ? (
              pendingFees.map((p) => (
                <tr key={p.id} style={{ borderBottom: "1px solid #edf1f5" }}>
                  <td style={{ padding: "15px", color: "#334155", fontWeight: "500" }}>#{p.id}</td>
                  <td style={{ padding: "15px", color: "#334155", fontWeight: "500" }}>{p.name}</td>
                  <td style={{ padding: "15px", color: "#ef4444", fontWeight: "600" }}>₹{p.due}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="3" className="text-center" style={{ padding: "20px", color: "#64748b" }}>
                  No pending fees found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}