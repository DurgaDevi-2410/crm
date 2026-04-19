import React, { useEffect, useState } from "react";
import axios from "axios";
import StudentList from "./StudentsList";
import {
  FaUserGraduate,
  FaBookOpen,
  FaUserClock,
} from "react-icons/fa";
import "./StudentDashboard.css";

export default function StudentDashboard() {
  const [students, setStudents] = useState([]);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/students/");
      setStudents(res.data);
    } catch (error) {
      console.error("Error fetching students:", error);
    }
  };

  const totalStudents = students.length;
  const enrolledStudents = students.filter((s) => s.course).length;

  const totalCourses = [
    ...new Set(students.map((s) => s.course).filter(Boolean)),
  ].length;

  const fullTimeStudents = students.filter(
    (s) => s.studentType === "Full-Time"
  ).length;

  const partTimeStudents = students.filter(
    (s) => s.studentType === "Part-Time"
  ).length;

  return (
    <div className="student-dashboard container-fluid">

      {/* 🔷 DASHBOARD CARDS */}
      <div className="row g-4 mb-4">

        <div className="col-md-4">
          <div className="dashboard-card">
            <div className="card-icon blue">
              <FaUserGraduate />
            </div>
            <div className="card-content">
              <h6>Total Students</h6>
              <h2>{totalStudents}</h2>
              <p>All registered students</p>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="dashboard-card">
            <div className="card-icon green">
              <FaBookOpen />
            </div>
            <div className="card-content">
              <h6>Courses & Enrollments</h6>
              <h3>{totalCourses} Courses</h3>
              <p>{enrolledStudents} Enrolled</p>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="dashboard-card">
            <div className="card-icon orange">
              <FaUserClock />
            </div>
            <div className="card-content">
              <h6>Student Type</h6>
              <p>Full-Time: <b>{fullTimeStudents}</b></p>
              <p>Part-Time: <b>{partTimeStudents}</b></p>
            </div>
          </div>
        </div>

      </div>

      {/* 🔽 STUDENT LIST */}
      <StudentList />
    </div>
  );
}
