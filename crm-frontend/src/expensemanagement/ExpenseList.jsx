import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2, Save, X } from "lucide-react";
import "./ExpenseList.css"; 

export default function ExpenseList() {
  const [list, setList] = useState([]);
  const [month, setMonth] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});

  const fetchExpenses = (m = "") => {
    const q = m ? `?month=${m}` : "";
    axios
      .get(`http://127.0.0.1:8000/api/expense/${q}`)
      .then((res) => setList(res.data))
      .catch((err) => console.log(err));
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const downloadPDF = () => {
    if (!month) return alert("Choose month first (YYYY-MM)");
    window.open(
      `http://127.0.0.1:8000/api/expense/report/pdf/?month=${month}`,
      "_blank"
    );
  };

  const deleteExpense = (id) => {
    if (window.confirm("Are you sure you want to delete this expense?")) {
      axios
        .delete(`http://127.0.0.1:8000/api/expense/${id}/`)
        .then(() => {
          alert("Deleted!");
          fetchExpenses(month);
        })
        .catch((err) => console.log(err));
    }
  };

  const startEdit = (expense) => {
    setEditingId(expense.id);
    setEditForm({ ...expense });
  };

  const saveEdit = () => {
    axios
      .put(`http://127.0.0.1:8000/api/expense/${editingId}/`, editForm)
      .then(() => {
        alert("Expense Updated!");
        setEditingId(null);
        fetchExpenses(month);
      })
      .catch((err) => console.log(err));
  };

  return (
    <div className="container" style={{ padding: "30px 20px" }}>
      {/* ===== HEADER ===== */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 style={{ color: "#0f2733", fontWeight: "700", margin: 0 }}>💸 Expense List</h3>
        <Link
          to="/add-expense"
          className="btn btn-primary d-flex align-items-center gap-2"
          style={{ padding: "10px 20px", borderRadius: "10px", fontWeight: "600", backgroundColor: "#6366f1", border: "none" }}
        >
          <Plus size={20} /> Add Expense
        </Link>
      </div>

      {/* ===== FILTER BAR ===== */}
      <div className="d-flex justify-content-between align-items-center mb-4 p-3" style={{ background: "#fff", borderRadius: "10px", border: "1px solid #edf1f5" }}>
        <div className="d-flex gap-3 align-items-center" style={{ flex: "1" }}>
          <div style={{ width: "220px" }}>
            <input
              type="month"
              className="form-control"
              value={month}
              onChange={(e) => {
                setMonth(e.target.value);
                fetchExpenses(e.target.value);
              }}
              style={{ borderRadius: "8px", border: "1px solid #cbd5e1" }}
            />
          </div>
          <button
            className="btn btn-light"
            onClick={() => fetchExpenses(month)}
            style={{ borderRadius: "8px", fontWeight: "600", border: "1px solid #cbd5e1", backgroundColor: "#fff" }}
          >
            Filter
          </button>
        </div>

        <button 
          className="btn btn-outline-primary d-flex align-items-center gap-2" 
          onClick={downloadPDF}
          style={{ borderRadius: "8px", fontWeight: "600", border: "2px solid #6366f1", color: "#6366f1" }}
        >
          Download PDF
        </button>
      </div>

      {/* ===== TABLE CONTENT ===== */}
      <div style={{ background: "#fff", borderRadius: "12px", padding: "20px", border: "1px solid #edf1f5" }}>
        <div className="table-responsive">
          <table className="table" style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #edf1f5", color: "#64748b", fontSize: "14px", textTransform: "uppercase" }}>
                <th style={{ padding: "12px 15px", border: "none" }}>Date</th>
                <th style={{ padding: "12px 15px", border: "none" }}>Title</th>
                <th style={{ padding: "12px 15px", border: "none" }}>Category</th>
                <th style={{ padding: "12px 15px", border: "none" }}>Amount</th>
                <th style={{ padding: "12px 15px", border: "none" }}>Note</th>
                <th style={{ padding: "12px 15px", border: "none", textAlign: "right" }}>Actions</th>
              </tr>
            </thead>

            <tbody>
              {list.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center p-5 text-muted">No expenses found for this period.</td>
                </tr>
              ) : (
                list.map((i) => (
                  <React.Fragment key={i.id}>
                    <tr style={{ borderBottom: "1px solid #edf1f5" }}>
                      <td style={{ padding: "15px", color: "#64748b" }}>{i.date}</td>
                      <td style={{ padding: "15px", color: "#334155", fontWeight: "600" }}>{i.title}</td>
                      <td style={{ padding: "15px" }}>
                        <span style={{
                          padding: "4px 10px",
                          borderRadius: "6px",
                          fontSize: "12px",
                          fontWeight: "600",
                          backgroundColor: "#f1f5f9",
                          color: "#475569"
                        }}>
                          {i.category}
                        </span>
                      </td>
                      <td style={{ padding: "15px", color: "#ef4444", fontWeight: "700" }}>₹{i.amount}</td>
                      <td style={{ padding: "15px", color: "#64748b", maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {i.note || "—"}
                      </td>

                      <td style={{ padding: "15px", textAlign: "right" }}>
                        <div className="d-flex gap-2 justify-content-end">
                          <button
                            className="btn btn-sm btn-light"
                            style={{ border: "1px solid #cbd5e1", borderRadius: "6px", color: "#f59e0b" }}
                            onClick={() => startEdit(i)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="btn btn-sm btn-light"
                            style={{ border: "1px solid #cbd5e1", borderRadius: "6px", color: "#ef4444" }}
                            onClick={() => deleteExpense(i.id)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* ===== INLINE EDIT FORM ===== */}
                    {editingId === i.id && (
                      <tr>
                        <td colSpan="6">
                          <div className="p-3 bg-light rounded border mt-2 mb-2">
                            <div className="row g-3">
                              <div className="col-md-3">
                                <label className="form-label small fw-bold">Title</label>
                                <input
                                  type="text"
                                  className="form-control form-control-sm"
                                  value={editForm.title || ""}
                                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                                />
                              </div>
                              <div className="col-md-3">
                                <label className="form-label small fw-bold">Amount</label>
                                <input
                                  type="number"
                                  className="form-control form-control-sm"
                                  value={editForm.amount || ""}
                                  onChange={(e) => setEditForm({ ...editForm, amount: e.target.value })}
                                />
                              </div>
                              <div className="col-md-6 d-flex align-items-end gap-2">
                                <button className="btn btn-sm btn-success px-3" onClick={saveEdit} style={{ backgroundColor: "#10b981", border: "none" }}>
                                  <Save size={14} className="me-1" /> Save
                                </button>
                                <button className="btn btn-sm btn-secondary px-3" onClick={() => setEditingId(null)}>
                                  <X size={14} className="me-1" /> Cancel
                                </button>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}