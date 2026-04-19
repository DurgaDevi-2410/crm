import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./StaffList.css";
import axios from "axios";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import "jspdf-autotable";
import { FaPlus, FaTrash, FaEdit, FaTimes } from "react-icons/fa";

export default function StaffList() {
  const [staffList, setStaffList] = useState([]);
  const [filterRole, setFilterRole] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const rowsPerPage = 5;

  const API_URL = "http://127.0.0.1:8000/api/staff/";

  // Load data from API
  const fetchStaff = async () => {
    try {
      const response = await axios.get(API_URL);
      setStaffList(response.data);
    } catch (error) {
      console.error("Error fetching staff:", error);
      alert("❌ Failed to load staff data");
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  // Delete staff from API
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this staff member?")) {
      try {
        await axios.delete(`${API_URL}${id}/`);
        alert("🗑️ Staff member deleted successfully!");
        fetchStaff();
      } catch (error) {
        console.error("Error deleting staff:", error);
        alert("❌ Failed to delete staff.");
      }
    }
  };

  // Edit: navigate to add_staff with id query param
  const handleEditClick = (id) => {
    window.location.href = `/add_staff?id=${id}`;
  };

  // Filters
  const filteredStaff = staffList.filter((staff) => {
    return (
      (filterRole === "All" || staff.role === filterRole) &&
      (filterStatus === "All" || staff.status === filterStatus)
    );
  });

  // Pagination
  const indexOfLast = currentPage * rowsPerPage;
  const indexOfFirst = indexOfLast - rowsPerPage;
  const currentData = filteredStaff.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredStaff.length / rowsPerPage);

  // Export → Excel
  const exportToExcel = () => {
    const ws = XLSX.utils.json_to_sheet(staffList);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "StaffData");
    XLSX.writeFile(wb, "StaffData.xlsx");
  };

  // Export → PDF
  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text("Staff Details", 14, 10);
    doc.autoTable({
      head: [["ID", "Name", "Email", "Role", "Status"]],
      body: staffList.map((s) => [s.id, s.name, s.email, s.role, s.status]),
    });
    doc.save("StaffData.pdf");
  };

  return (
    <div className="staff-container">
      <div className="header-section">
        <h2>Staff</h2>

        {/* Add Staff Button */}
        <button className="add-btn">
          <Link to="/add_staff">
            <FaPlus
              style={{ fontSize: "1rem", color: "white", width: "30px" }}
            />
          </Link>
        </button>
      </div>

      {/* Filters + export */}
      <div className="filters">
        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
        >
          <option value="All">All Roles</option>
          <option value="Trainer">Trainer</option>
          <option value="Counselor">Counselor</option>
          <option value="Admin">Admin</option>
        </select>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
          <option value="On Leave">On Leave</option>
        </select>

        <div style={{ marginLeft: "auto", display: "flex", gap: "8px" }}>
          <button onClick={exportToExcel}>Export Excel</button>
          <button onClick={exportToPDF}>Export PDF</button>
        </div>
      </div>

      {/* Table */}
      <table>
        <thead>
          <tr>
            <th>Photo</th>
            <th>Staff ID</th>
            <th>Name</th>
            <th>Role</th>
            <th>Status</th>
            <th style={{ textAlign: "center" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentData.length === 0 ? (
            <tr>
              <td colSpan="6" style={{ textAlign: "center" }}>
                No staff found
              </td>
            </tr>
          ) : (
            currentData.map((staff) => (
              <tr key={staff.id}>
                <td>
                  {staff.photo ? (
                   <img
                          src={staff.photo}
                          alt={staff.name}
                          className="student-avatar rounded-circle"
                          onError={(e) => (e.target.src = "/placeholder.png")}
                        />
                  ) : (
                    "No Image"
                  )}
                </td>
                <td>{staff.id}</td>
                <td>{staff.name}</td>
                <td>{staff.role}</td>
                <td>{staff.status}</td>
                <td
                  style={{
                    display: "flex",
                    gap: "8px",
                    justifyContent: "center",
                  }}
                >
                  <button
                    onClick={() => setSelectedStaff(staff)}
                    className="action-btn view-btn"
                  >
                    View
                  </button>
                  <button
                    onClick={() => handleEditClick(staff.id)}
                    className="action-btn edit-btn"
                    title="Edit"
                  >
                    <FaEdit />
                  </button>
                  <button
                    onClick={() => handleDelete(staff.id)}
                    className="action-btn delete-btn"
                    title="Delete"
                  >
                    <FaTrash />
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Pagination */}
      <div className="pagination">
        {currentPage > 1 && (
          <button onClick={() => setCurrentPage(currentPage - 1)}>Prev</button>
        )}
        {Array.from({ length: totalPages }, (_, i) => (
          <button
            key={i}
            className={currentPage === i + 1 ? "active" : ""}
            onClick={() => setCurrentPage(i + 1)}
          >
            {i + 1}
          </button>
        ))}
        {currentPage < totalPages && (
          <button onClick={() => setCurrentPage(currentPage + 1)}>Next</button>
        )}
      </div>

      {/* Modal View */}
      {selectedStaff && (
        <div className="modal">
          <div className="modal-content">
            <button
              className="close-btn"
              onClick={() => setSelectedStaff(null)}
            >
              <FaTimes />
            </button>
            <h3>{selectedStaff.name} - Full Profile</h3>
            {selectedStaff.photo && (
              <img
                src={`http://127.0.0.1:8000${selectedStaff.photo}`}
                alt="Profile"
                className="modal-img"
              />
            )}
            <p>
              <b>Email:</b> {selectedStaff.email}
            </p>
            <p>
              <b>Phone:</b> {selectedStaff.phone}
            </p>
            <p>
              <b>Role:</b> {selectedStaff.role}
            </p>
            <p>
              <b>Status:</b> {selectedStaff.status}
            </p>
            <p>
              <b>Expertise:</b> {selectedStaff.expertise}
            </p>
            <p>
              <b>Joining Date:</b> {selectedStaff.joiningDate}
            </p>

            <hr style={{ margin: "15px 0" }} />

            <div style={{ display: "flex", justifyContent: "space-around" }}>
              <button
                className="modal-action-btn edit-btn"
                onClick={() => handleEditClick(selectedStaff.id)}
              >
                <FaEdit />
              </button>
              <button
                className="modal-action-btn delete-btn"
                onClick={() => handleDelete(selectedStaff.id)}
              >
                <FaTrash />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
