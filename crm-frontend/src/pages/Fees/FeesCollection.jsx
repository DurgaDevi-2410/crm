 // src/components/FeesCollection.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Plus } from "lucide-react";
import "./FeesCollection.css";

const API_BASE = "http://127.0.0.1:8000/api"; // adjust if needed

export default function FeesCollection() {
  const [students, setStudents] = useState([]);
  const [paymentAmounts, setPaymentAmounts] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [historyModal, setHistoryModal] = useState({ open: false, studentIndex: null });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/students/`);
      const mapped = res.data.map((s) => ({
        ...s,
        totalFee: Number(s.totalFee || 0),
        amountPaid: Number(s.amountPaid || 0),
        pendingAmount: Number(s.dueAmount || Math.max(0, (s.totalFee || 0) - (s.amountPaid || 0))),
        payments: s.payments || [],
      }));
      setStudents(mapped);
    } catch (err) {
      console.error("Fetch students error:", err);
      alert("Failed to load students from server.");
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentChange = (index, value) => {
    setPaymentAmounts({
      ...paymentAmounts,
      [index]: value,
    });
  };

  const handlePaymentSubmit = async (index) => {
    let raw = paymentAmounts[index];
    let payment = Number(raw);
    if (!payment || payment <= 0) return alert("Enter a valid payment amount");

    const student = students[index];
    const cap = Number(student.pendingAmount || 0);
    if (payment > cap) payment = cap;

    try {
      const payload = { amount: payment, date: new Date().toISOString().split("T")[0] };
      
      // ✅ Fix: stringify payload and send proper header
      const res = await axios.post(
        `${API_BASE}/students/${student.id}/payment/`,
        JSON.stringify(payload),
        { headers: { "Content-Type": "application/json" } }
      );

      const updatedStudent = {
        ...res.data,
        totalFee: Number(res.data.totalFee || 0),
        amountPaid: Number(res.data.amountPaid || 0),
        pendingAmount: Number(res.data.dueAmount || Math.max(0, (res.data.totalFee || 0) - (res.data.amountPaid || 0))),
        payments: res.data.payments || [],
      };

      const updatedStudents = [...students];
      updatedStudents[index] = updatedStudent;
      setStudents(updatedStudents);
      setPaymentAmounts({ ...paymentAmounts, [index]: "" });
      alert(`✅ Payment of ${payment} recorded for ${student.studentName}`);
    } catch (err) {
      console.error("Payment error:", err.response ? err.response.data : err);
      alert("Failed to record payment. See console for details.");
    }
  };

  const filteredStudents = students.filter(
    (student) =>
      (student.studentName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (student.course || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openHistory = (index) => setHistoryModal({ open: true, studentIndex: index });
  const closeHistory = () => setHistoryModal({ open: false, studentIndex: null });

  const sanitizeText = (text) => (text ? String(text).replace(/&/g, "and") : "");

  // Export Excel
  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      students.map((s) => ({
        Name: sanitizeText(s.studentName),
        Gender: s.gender,
        DOB: s.dob,
        Mobile: s.contact,
        Email: s.email,
        Address: sanitizeText(s.address),
        City: sanitizeText(s.city),
        State: sanitizeText(s.state),
        Pincode: s.pincode,
        Course: sanitizeText(s.course),
        Batch: sanitizeText(s.batch),
        TotalFee: s.totalFee,
        Paid: s.amountPaid,
        Pending: s.pendingAmount === 0 ? "Fees Completed" : s.pendingAmount,
        Payments: (s.payments || []).map((p) => `${p.amount} on ${p.date}`).join(", "),
      }))
    );
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Fees Report");
    XLSX.writeFile(workbook, "Fees_Report.xlsx");
  };

  // Export all PDF
  const exportAllPDF = () => {
    const doc = new jsPDF();
    doc.text("💰 Fees Collection Report", 14, 10);
    autoTable(doc, {
      startY: 20,
      head: [["S.No", "Name", "Course", "Total Fee", "Paid", "Pending", "Payments"]],
      body: students.map((s, i) => [
        i + 1,
        sanitizeText(s.studentName),
        sanitizeText(s.course),
        s.totalFee,
        s.amountPaid,
        s.pendingAmount === 0 ? "Fees Completed" : s.pendingAmount,
        (s.payments || []).map((p) => `${p.amount} on ${p.date}`).join(", "),
      ]),
    });
    doc.save("Fees_Report.pdf");
  };

  const generateStudentPDF = (index) => {
    const student = students[index];
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(`Student Report - ${sanitizeText(student.studentName)}`, 14, 15);

    doc.setFontSize(12);
    let y = 25;
    doc.text(" Personal Details", 14, y); y += 6;
    doc.text(`Name: ${sanitizeText(student.studentName)}`, 14, y); y += 6;
    doc.text(`Gender: ${student.gender || "-"}`, 14, y); y += 6;
    doc.text(`DOB: ${student.dob || "-"}`, 14, y); y += 6;
    doc.text(`Mobile: ${student.contact || "-"}`, 14, y); y += 6;
    doc.text(`Email: ${student.email || "-"}`, 14, y); y += 10;
    doc.text(" Course & Admission", 14, y); y += 6;
    doc.text(`Course: ${sanitizeText(student.course) || "-"}`, 14, y); y += 6;
    doc.text(`Batch: ${sanitizeText(student.batch) || "-"}`, 14, y); y += 6;
    doc.text("Fee Details", 14, y); y += 6;
    doc.text(`Total Fee: ${student.totalFee}`, 14, y); y += 6;
    doc.text(`Amount Paid: ${student.amountPaid}`, 14, y); y += 6;
    doc.text(`Pending Amount: ${student.pendingAmount === 0 ? "Fees Completed" : student.pendingAmount}`, 14, y); y += 10;
    doc.text(" Payment History", 14, y); y += 6;
    const paymentData = (student.payments || []).map((p, i) => [i + 1, p.amount, p.date]);
    autoTable(doc, { startY: y, head: [["S.No", "Amount", "Date"]], body: paymentData });
    doc.save(`${sanitizeText(student.studentName)}_Report.pdf`);
  };

  return (
    <div className="container" style={{ padding: "30px 20px" }}>
      {/* ===== HEADER ===== */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 style={{ color: "#0f2733", fontWeight: "700", margin: 0 }}>💰 Fees Collection</h3>
        <button 
          onClick={fetchStudents} 
          className="btn btn-light d-flex align-items-center gap-2"
          style={{ borderRadius: "8px", fontWeight: "600", border: "1px solid #cbd5e1", backgroundColor: "#fff" }}
        >
          <Plus size={18} style={{ transform: "rotate(45deg)" }} /> Refresh
        </button>
      </div>

      {/* ===== SEARCH & EXPORT BAR ===== */}
      <div className="d-flex justify-content-between align-items-center mb-4 p-3" style={{ background: "#fff", borderRadius: "10px", border: "1px solid #edf1f5" }}>
        <div style={{ flex: "1", maxWidth: "400px" }}>
          <input
            type="text"
            placeholder="🔍 Search by Name or Course..."
            className="form-control"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ borderRadius: "8px", padding: "10px 15px", border: "1px solid #cbd5e1" }}
          />
        </div>

        <div className="d-flex gap-3">
          <button
            onClick={exportToExcel}
            className="btn btn-success"
            style={{ padding: "10px 20px", borderRadius: "8px", fontWeight: "600", backgroundColor: "#10b981", border: "none" }}
          >
            📗 Export Excel
          </button>
          <button
            onClick={exportAllPDF}
            className="btn btn-primary"
            style={{ padding: "10px 20px", borderRadius: "8px", fontWeight: "600", backgroundColor: "#6366f1", border: "none" }}
          >
            📄 Export All PDF
          </button>
        </div>
      </div>

      {/* ===== TABLE CONTENT ===== */}
      <div style={{ background: "#fff", borderRadius: "12px", padding: "20px", border: "1px solid #edf1f5" }}>
        {loading ? (
          <div className="text-center p-5">Loading students...</div>
        ) : filteredStudents.length === 0 ? (
          <div className="text-center p-5 text-muted">No students found.</div>
        ) : (
          <div className="table-responsive">
            <table className="table" style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "2px solid #edf1f5", color: "#64748b", fontSize: "14px", textTransform: "uppercase" }}>
                  <th style={{ padding: "12px 10px", border: "none" }}>S.No</th>
                  <th style={{ padding: "12px 10px", border: "none" }}>Name</th>
                  <th style={{ padding: "12px 10px", border: "none" }}>Course</th>
                  <th style={{ padding: "12px 10px", border: "none" }}>Total Fee</th>
                  <th style={{ padding: "12px 10px", border: "none" }}>Paid</th>
                  <th style={{ padding: "12px 10px", border: "none" }}>Pending</th>
                  <th style={{ padding: "12px 10px", border: "none" }}>Payment</th>
                  <th style={{ padding: "12px 10px", border: "none" }}>History</th>
                  <th style={{ padding: "12px 10px", border: "none" }}>PDF</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student, index) => {
                  const isCompleted = student.pendingAmount === 0;
                  return (
                    <tr key={student.id} style={{ borderBottom: "1px solid #edf1f5", backgroundColor: isCompleted ? "#f8fafc" : "transparent" }}>
                      <td style={{ padding: "15px", color: "#64748b" }}>{index + 1}</td>
                      <td style={{ padding: "15px", color: "#334155", fontWeight: "600" }}>{sanitizeText(student.studentName)}</td>
                      <td style={{ padding: "15px", color: "#475569" }}>{sanitizeText(student.course)}</td>
                      <td style={{ padding: "15px", color: "#334155", fontWeight: "600" }}>₹{student.totalFee}</td>
                      <td style={{ padding: "15px", color: "#10b981", fontWeight: "600" }}>₹{student.amountPaid}</td>
                      <td style={{ padding: "15px" }}>
                        <span style={{
                          padding: "4px 10px",
                          borderRadius: "20px",
                          fontSize: "12px",
                          fontWeight: "700",
                          backgroundColor: isCompleted ? "#e0f2fe" : "#fef3c7",
                          color: isCompleted ? "#0369a1" : "#92400e"
                        }}>
                          {isCompleted ? "✅ Completed" : `₹${student.pendingAmount}`}
                        </span>
                      </td>
                      <td style={{ padding: "15px" }}>
                        <div className="d-flex gap-2">
                          <input
                            type="number"
                            placeholder="Amt"
                            className="form-control form-control-sm"
                            style={{ width: "80px", borderRadius: "6px" }}
                            value={paymentAmounts[index] || ""}
                            onChange={(e) => handlePaymentChange(index, e.target.value)}
                            disabled={isCompleted}
                          />
                          <button
                            className="btn btn-sm btn-success"
                            onClick={() => handlePaymentSubmit(index)}
                            disabled={!paymentAmounts[index] || Number(paymentAmounts[index]) <= 0 || isCompleted}
                            style={{ borderRadius: "6px", backgroundColor: "#10b981", border: "none" }}
                          >
                            Pay
                          </button>
                        </div>
                      </td>
                      <td style={{ padding: "15px" }}>
                        <button 
                          className="btn btn-sm btn-light" 
                          onClick={() => openHistory(index)}
                          style={{ border: "1px solid #cbd5e1", borderRadius: "6px", color: "#6366f1", fontWeight: "600" }}
                        >
                          View
                        </button>
                      </td>
                      <td style={{ padding: "15px" }}>
                        <button 
                          className="btn btn-sm btn-light" 
                          onClick={() => generateStudentPDF(index)}
                          style={{ border: "1px solid #cbd5e1", borderRadius: "6px", color: "#9333ea", fontWeight: "600" }}
                        >
                          PDF
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ===== HISTORY MODAL ===== */}
      {historyModal.open && (
        <div className="fixed-overlay d-flex justify-content-center align-items-center" style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1000 }}>
          <div className="bg-white p-4 rounded shadow-lg" style={{ width: "400px", position: "relative" }}>
            <h4 className="mb-3" style={{ color: "#0f2733", fontWeight: "700" }}>
              Payment History
            </h4>
            <p className="text-muted mb-4">{sanitizeText(students[historyModal.studentIndex].studentName)}</p>
            
            <div style={{ maxHeight: "300px", overflowY: "auto" }}>
              {(students[historyModal.studentIndex].payments || []).length === 0 ? (
                <div className="text-center p-3 text-muted">No payments yet.</div>
              ) : (
                <ul className="list-group list-group-flush">
                  {(students[historyModal.studentIndex].payments || []).map((p, i) => (
                    <li key={i} className="list-group-item d-flex justify-content-between align-items-center">
                      <span style={{ fontWeight: "600", color: "#10b981" }}>₹{p.amount}</span>
                      <span style={{ fontSize: "12px", color: "#64748b" }}>{p.date}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mt-4 text-end">
              <button className="btn btn-primary w-100" onClick={closeHistory} style={{ borderRadius: "8px", backgroundColor: "#6366f1", border: "none" }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
