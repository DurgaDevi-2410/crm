import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FiUser,
  FiCalendar,
  FiMail,
  FiDownload,
  FiEdit,
  FiPlus,
} from "react-icons/fi";
import * as XLSX from "xlsx";
import "./StudentList.css";

const BASE_URL = "http://127.0.0.1:8000";

export default function StudentList() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [activeTab, setActiveTab] = useState("students");
  const [selectedCourse, setSelectedCourse] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`${BASE_URL}/api/students/`).then(res => setStudents(res.data));
    axios.get(`${BASE_URL}/api/courses/`).then(res => setCourses(res.data));
  }, []);

  // ===== IMAGE URL =====
  const getPhotoUrl = (photo) => {
    if (!photo) return null;
    return photo.startsWith("http") ? photo : `${BASE_URL}${photo}`;
  };

  // ===== FILTER =====
  const filteredStudents = selectedCourse
    ? students.filter(
        s => s.course?.toLowerCase() === selectedCourse.toLowerCase()
      )
    : students;

  // ===== EXCEL DOWNLOAD =====
  const downloadExcel = () => {
    const data = filteredStudents.map((s, i) => ({
      "S.No": i + 1,
      "Student ID": s.studentID,
      Name: s.studentName,
      Course: s.course,
      Email: s.email,
      "Enroll Date": s.enrollDate,
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Students");
    XLSX.writeFile(wb, "Students_List.xlsx");
  };

  return (
    <div className="students-page">

      {/* ================= HEADER ================= */}
      {/* ================= HEADER ================= */}
<div className="students-header">

  {/* LEFT SIDE */}
  <div className="header-left">
    <div className="tabs">
      <span
        className={activeTab === "students" ? "active-tab" : ""}
        onClick={() => {
          setActiveTab("students");
          setSelectedCourse(null);
        }}
      >
        Students
      </span>

      <span
        className={activeTab === "courses" ? "active-tab" : ""}
        onClick={() => setActiveTab("courses")}
      >
        Courses
      </span>
    </div>

    {/* ✅ ADD COURSE BUTTON (LEFT SIDE) */}
    {activeTab === "courses" && (
      <button
        className="add-course-btn"
        onClick={() => navigate("/add_courses")}
      >
        <FiPlus /> Add Course
      </button>
    )}
  </div>

  {/* RIGHT SIDE */}
  {activeTab === "students" && (
    <div className="header-actions">
      <button className="icon-btn" onClick={downloadExcel}>
        <FiDownload />
      </button>

      <Link to="/add-student" className="add-student-btn">
        + Add Student
      </Link>
    </div>
  )}
</div>


      {/* ================= STUDENTS ================= */}
      {activeTab === "students" && (
        <>
          {selectedCourse && (
            <p className="filter-text">
              Showing students of <b>{selectedCourse}</b>
            </p>
          )}

          <div className="students-grid">
            {filteredStudents.map((s) => (
              <div
                key={s.id}
                className="student-card clickable"
                onClick={() => navigate(`/students/${s.id}`)}
              >

                {/* EDIT ICON */}
                <button
                  className="edit-icon"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/add-student/${s.id}`);
                  }}
                >
                  <FiEdit />
                </button>

                <div className="card-top">
                  {getPhotoUrl(s.photo) ? (
                    <img src={getPhotoUrl(s.photo)} className="avatar" />
                  ) : (
                    <div className="avatar placeholder">
                      {s.studentName?.[0]}
                    </div>
                  )}

                  <div className="name-block">
                    <h4>{s.studentName}</h4>
                    <span className="sub-text">{s.course}</span>
                  </div>
                </div>

                <div className="card-divider"></div>

                <div className="card-details">
                  <div><FiUser /> {s.studentID}</div>
                  <div><FiCalendar /> {s.enrollDate}</div>
                  <div><FiMail /> {s.email}</div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* ================= COURSES ================= */}
      {activeTab === "courses" && (
        <div className="courses-grid">
          {courses.map((c) => {
            const courseStudents = students.filter(
              s => s.course?.toLowerCase() === c.courseName.toLowerCase()
            );

            return (
              <div
                key={c.id}
                className="course-card clickable"
                onClick={() => {
                  setSelectedCourse(c.courseName);
                  setActiveTab("students");
                }}
              >
                <h4>{c.courseName.toUpperCase()}</h4>

                <div className="card-divider"></div>

                <div className="course-footer">
                  <div className="avatar-group">
                    {courseStudents.slice(0, 3).map((s, i) =>
                      getPhotoUrl(s.photo) ? (
                        <img
                          key={i}
                          src={getPhotoUrl(s.photo)}
                          className="mini-avatar-img"
                        />
                      ) : (
                        <div key={i} className="mini-avatar">
                          {s.studentName?.[0]}
                        </div>
                      )
                    )}
                  </div>

                  <span className="employee-count">
                    +{courseStudents.length} Students
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
