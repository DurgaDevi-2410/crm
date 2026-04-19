import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import "./CoursesPrograms.css";
import { FaPlus, FaFileExcel, FaFilePdf } from "react-icons/fa";

export default function CoursesPrograms() {
  const [courses, setCourses] = useState([]);
  const [editingCourse, setEditingCourse] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [formData, setFormData] = useState({
    id: "",
    courseName: "",
    duration: "",
    fees: "",
    mode: "",
    trainer: "",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // ✅ Fetch courses from Django API
  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await axios.get("http://127.0.0.1:8000/api/courses/");
      setCourses(response.data);
    } catch (error) {
      console.error("Error fetching courses:", error);
    }
  };

  // ✅ Delete course from Django
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this course?")) {
      try {
        await axios.delete(`http://127.0.0.1:8000/api/courses/${id}/`);
        fetchCourses();
      } catch (error) {
        console.error("Error deleting course:", error);
      }
    }
  };

  // ✅ Edit course
  const handleEdit = (course) => {
    setEditingCourse(course.id);
    setFormData(course);
    setOpenMenuId(null);
  };

  // ✅ Save edited course to Django
  const handleSave = async () => {
    try {
      await axios.put(`http://127.0.0.1:8000/api/courses/${editingCourse}/`, formData);
      fetchCourses();
      setEditingCourse(null);
      resetForm();
    } catch (error) {
      console.error("Error updating course:", error);
    }
  };

  const resetForm = () => {
    setFormData({
      id: "",
      courseName: "",
      duration: "",
      fees: "",
      mode: "",
      trainer: "",
    });
  };

  // ✅ Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // ✅ Filtered search
  const filteredCourses = courses.filter((course) =>
    Object.values(course)
      .join(" ")
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  // ✅ Pagination logic
  const totalPages = Math.ceil(filteredCourses.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentCourses = filteredCourses.slice(indexOfFirstItem, indexOfLastItem);

  const nextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const prevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const goToPage = (page) => setCurrentPage(page);

  // ✅ Export Excel
  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredCourses);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Courses");
    XLSX.writeFile(workbook, "Courses_List.xlsx");
  };

  // ✅ Export PDF
  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.text("Courses / Programs Report", 14, 10);
    autoTable(doc, {
      startY: 20,
      head: [["ID", "Course Name", "Duration", "Fees", "Mode", "Trainer"]],
      body: filteredCourses.map((c) => [
        c.id,
        c.courseName,
        c.duration,
        c.fees,
        c.mode,
        c.trainer,
      ]),
    });
    doc.save("Courses_List.pdf");
  };

  // ✅ Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = () => setOpenMenuId(null);
    window.addEventListener("click", handleClickOutside);
    return () => window.removeEventListener("click", handleClickOutside);
  }, []);

  return (
    <div className="container mt-4 p-4 shadow-sm rounded-lg bg-white">
      {/* Header */}
      <div className="mb-4 d-flex justify-content-between align-items-center">
        <h1>Courses / Programs</h1>

        <div className="d-flex align-items-center custom-search-exports">
          <input
            type="text"
            placeholder="Search..."
            className="form-control me-2"
            style={{
              width: "250px",
              borderRadius: "10px",
              height: "38px",
              marginTop: "23px",
            }}
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />

          <Link
            to="/add_courses"
            className="btn me-2"
            style={{
              backgroundColor: "#343a40",
              borderColor: "#343a40",
              borderRadius: "50%",
              width: "38px",
              height: "38px",
              padding: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "none",
            }}
          >
            <FaPlus style={{ fontSize: "1rem", color: "white", width: "30px" }} />
          </Link>

          <button
            className="btn me-2"
            onClick={exportToExcel}
            style={{
              backgroundColor: "#28a745",
              borderColor: "#28a745",
              color: "white",
              fontWeight: "bold",
              width: "100px",
              height: "40px",
            }}
          >
            <FaFileExcel style={{ marginRight: "5px" }} /> Excel
          </button>

          <button
            className="btn"
            onClick={exportToPDF}
            style={{
              backgroundColor: "#dc3545",
              borderColor: "#dc3545",
              color: "white",
              fontWeight: "bold",
              width: "100px",
              height: "40px",
            }}
          >
            <FaFilePdf style={{ marginRight: "5px" }} /> PDF
          </button>
        </div>
      </div>

      {filteredCourses.length === 0 ? (
        <p className="text-center text-gray-500 py-4">No courses found.</p>
      ) : (
        <>
          <div className="table-responsive custom-table-container">
            <table className="table table-hover custom-table">
              <thead className="custom-table-header">
                <tr>
                  <th>ID</th>
                  <th>Course Name</th>
                  <th>Duration</th>
                  <th>Fees</th>
                  <th>Mode</th>
                  <th>Trainer</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentCourses.map((course) =>
                  editingCourse === course.id ? (
                    <tr key={course.id}>
                      <td>{course.id}</td>
                      <td>
                        <input
                          type="text"
                          name="courseName"
                          value={formData.courseName}
                          onChange={handleChange}
                          className="form-control form-control-sm"
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          name="duration"
                          value={formData.duration}
                          onChange={handleChange}
                          className="form-control form-control-sm"
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          name="fees"
                          value={formData.fees}
                          onChange={handleChange}
                          className="form-control form-control-sm"
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          name="mode"
                          value={formData.mode}
                          onChange={handleChange}
                          className="form-control form-control-sm"
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          name="trainer"
                          value={formData.trainer}
                          onChange={handleChange}
                          className="form-control form-control-sm"
                        />
                      </td>
                      <td>
                        <button
                          className="btn btn-success btn-sm me-2"
                          onClick={handleSave}
                        >
                          ✅ Save
                        </button>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => setEditingCourse(null)}
                        >
                          ❌ Cancel
                        </button>
                      </td>
                    </tr>
                  ) : (
                    <tr key={course.id}>
                      <td>{course.id}</td>
                      <td>{course.courseName}</td>
                      <td>{course.duration}</td>
                      <td>₹{course.fees}</td>
                      <td>
                        <span className="status-badge">{course.mode}</span>
                      </td>
                      <td>{course.trainer}</td>
                      <td style={{ position: "relative" }}>
                        <button
                          className="custom-table-actions-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(openMenuId === course.id ? null : course.id);
                          }}
                          title="More Actions"
                        >
                          ⋮
                        </button>

                        {openMenuId === course.id && (
                          <div className="action-menu">
                            <button onClick={() => handleEdit(course)}>Edit</button>
                            <button onClick={() => handleDelete(course.id)}>Delete</button>
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>

          <div className="d-flex justify-content-center align-items-center mt-3 pagination-controls">
            <button
              className="btn pagination-btn"
              onClick={prevPage}
              disabled={currentPage === 1}
              style={{ width: "100px", height: "40px" }}
            >
              &lt; Prev
            </button>

            {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
              <button
                key={page}
                onClick={() => goToPage(page)}
                className={`btn pagination-page-btn ${
                  currentPage === page ? "active" : ""
                }`}
                style={{ width: "40px", height: "40px" }}
              >
                {page}
              </button>
            ))}

            <button
              className="btn pagination-btn"
              onClick={nextPage}
              disabled={currentPage === totalPages}
              style={{ width: "100px", height: "40px" }}
            >
              Next &gt;
            </button>
          </div>
        </>
      )}
    </div>
  );
}
