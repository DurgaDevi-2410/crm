import React, { useEffect, useState } from "react";
import axios from "axios";

export default function EnquiryList() {
  const [list, setList] = useState([]);

  useEffect(() => {
    fetchEnquiries();
  }, []);

  const fetchEnquiries = () => {
    axios
      .get("http://localhost:8000/api/enquiry/")
      .then((res) => setList(res.data))
      .catch((err) => console.log(err));
  };

  // 🔥 Update status function
  const updateStatus = (id, newStatus) => {
    axios
      .patch(`http://localhost:8000/api/enquiry/${id}/`, { status: newStatus })
      .then(() => {
        alert("Status Updated Successfully!");
        fetchEnquiries(); // refresh list
      })
      .catch((err) => console.log(err));
  };

  return (
    <div className="container" style={{ padding: "30px 20px" }}>
      <h3 style={{ color: "#0f2733", fontWeight: "600", marginBottom: "20px" }}>Follow-up List</h3>

      <div style={{ background: "#fff", borderRadius: "10px", padding: "20px", border: "1px solid #edf1f5" }}>
        <table className="table" style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #edf1f5", color: "#64748b", fontSize: "14px", textTransform: "uppercase" }}>
              <th style={{ padding: "12px 15px", border: "none" }}>#</th>
              <th style={{ padding: "12px 15px", border: "none" }}>Name</th>
              <th style={{ padding: "12px 15px", border: "none" }}>Phone</th>
              <th style={{ padding: "12px 15px", border: "none" }}>Course</th>
              <th style={{ padding: "12px 15px", border: "none" }}>Status</th>
            </tr>
          </thead>

          <tbody>
            {list.map((item, index) => (
              <tr key={item.id} style={{ borderBottom: "1px solid #edf1f5" }}>
                <td style={{ padding: "15px", color: "#334155" }}>{index + 1}</td>
                <td style={{ padding: "15px", color: "#334155", fontWeight: "500" }}>{item.name}</td>
                <td style={{ padding: "15px", color: "#475569" }}>{item.phone}</td>
                <td style={{ padding: "15px", color: "#475569" }}>{item.course_interested}</td>

                {/* 🔥 Status Dropdown */}
                <td style={{ padding: "15px" }}>
                  <select
                    value={item.status}
                    onChange={(e) => updateStatus(item.id, e.target.value)}
                    className="form-select form-select-sm"
                    style={{
                      borderRadius: "8px",
                      padding: "5px 10px",
                      border: "1px solid #cbd5e1",
                      backgroundColor: "#f8fafc",
                      color: "#334155",
                      fontWeight: "500"
                    }}
                  >
                    <option value="New">New</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Interested">Interested</option>
                    <option value="Not Interested">Not Interested</option>
                    <option value="Completed">Completed</option>
                    <option value="Converted">Converted</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
