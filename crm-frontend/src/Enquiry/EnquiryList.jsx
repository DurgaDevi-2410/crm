import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

export default function EnquiryList() {
  const [list, setList] = useState([]);

  useEffect(() => {
    axios.get("http://localhost:8000/api/enquiry/")
      .then(res => setList(res.data))
      .catch(err => console.log(err));
  }, []);

  return (
    <div className="container" style={{ padding: "30px 20px" }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h3 style={{ color: "#0f2733", fontWeight: "600", margin: 0 }}>Enquiry List</h3>
        <Link to="/add-enquiry1" className="btn btn-primary" style={{ padding: "8px 20px", borderRadius: "8px", fontWeight: "500" }}>
          + Add Enquiry
        </Link>
      </div>

      <div style={{ background: "#fff", borderRadius: "10px", padding: "20px", border: "1px solid #edf1f5" }}>
        <table className="table" style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #edf1f5", color: "#64748b", fontSize: "14px", textTransform: "uppercase" }}>
              <th style={{ padding: "12px 15px", border: "none" }}>Name</th>
              <th style={{ padding: "12px 15px", border: "none" }}>Phone</th>
              <th style={{ padding: "12px 15px", border: "none" }}>Course</th>
              <th style={{ padding: "12px 15px", border: "none" }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {list.length > 0 ? (
              list.map((e) => (
                <tr key={e.id} style={{ borderBottom: "1px solid #edf1f5" }}>
                  <td style={{ padding: "15px", color: "#334155", fontWeight: "500" }}>{e.name}</td>
                  <td style={{ padding: "15px", color: "#475569" }}>{e.phone}</td>
                  <td style={{ padding: "15px", color: "#475569" }}>{e.course_name}</td>
                  <td style={{ padding: "15px" }}>
                    <span style={{
                      padding: "5px 12px",
                      borderRadius: "20px",
                      fontSize: "13px",
                      fontWeight: "500",
                      backgroundColor: e.status === "New" ? "#e0f2fe" : "#f1f5f9",
                      color: e.status === "New" ? "#0284c7" : "#475569"
                    }}>
                      {e.status}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="text-center" style={{ padding: "20px", color: "#64748b" }}>
                  No enquiries found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
