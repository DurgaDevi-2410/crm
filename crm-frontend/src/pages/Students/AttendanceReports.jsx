import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./StudentAttendance.css";

export default function AttendanceReports() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [attendanceList, setAttendanceList] = useState([]);

  const [filterCourse, setFilterCourse] = useState("");
  const [filterStudent, setFilterStudent] = useState("");
  const [filterFrom, setFilterFrom] = useState("");
  const [filterTo, setFilterTo] = useState("");

  const [loading, setLoading] = useState(false);

  // Fetch Students & Courses
  const fetchStudentsCourses = async () => {
    try {
      const [sRes, cRes] = await Promise.all([
        axios.get("http://127.0.0.1:8000/api/students/"),
        axios.get("http://127.0.0.1:8000/api/courses/"),
      ]);

      setStudents(Array.isArray(sRes.data) ? sRes.data : []);
      setCourses(Array.isArray(cRes.data) ? cRes.data : []);
    } catch (error) {
      console.error("Error loading students/courses:", error);
      alert("Failed to load students or courses (see console).");
    }
  };

  // Fetch Attendance
  const fetchAttendance = async () => {
    setLoading(true);
    try {
      let res;

      try {
        res = await axios.get("http://127.0.0.1:8000/api/attendance/all/");
      } catch {
        res = await axios.get("http://127.0.0.1:8000/api/attendance/");
      }

      if (Array.isArray(res.data)) {
        setAttendanceList(res.data);
      } else {
        const arr = Object.values(res.data).find((v) => Array.isArray(v));
        setAttendanceList(arr || []);
      }
    } catch (error) {
      console.error("Error loading attendance:", error);
      alert("Failed to load attendance (see console).");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchStudentsCourses();
    fetchAttendance();
  }, []);

  // Normalize attendance
  const normalizedAttendance = useMemo(() => {
    return (attendanceList || []).map((a) => ({
      date: a.date || "",
      course: a.courseName || "",   // ✔ FIXED
      studentName: a.studentName || "",
      status: a.status || "Absent",
    }));
  }, [attendanceList]);

  // Filter attendance
  const filteredAttendance = useMemo(() => {
    return normalizedAttendance
      .filter((a) => (filterCourse ? a.course === filterCourse : true))
      .filter((a) =>
        filterStudent
          ? a.studentName.toLowerCase().includes(filterStudent.toLowerCase())
          : true
      )
      .filter((a) => (filterFrom ? new Date(a.date) >= new Date(filterFrom) : true))
      .filter((a) => (filterTo ? new Date(a.date) <= new Date(filterTo) : true))
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [normalizedAttendance, filterCourse, filterStudent, filterFrom, filterTo]);

  return (
    <section className="reports">
      <h2>Attendance Reports</h2>

      {/* FILTERS */}
      <div className="filters">
        <div>
          <label>Course</label>
          <select
            value={filterCourse}
            onChange={(e) => setFilterCourse(e.target.value)}
          >
            <option value="">All</option>
            {courses.map((c) => (
              <option key={c.id} value={c.courseName}>
                {c.courseName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label>Student</label>
          <input
            placeholder="Search student"
            value={filterStudent}
            onChange={(e) => setFilterStudent(e.target.value)}
          />
        </div>

        <div>
          <label>From</label>
          <input
            type="date"
            value={filterFrom}
            onChange={(e) => setFilterFrom(e.target.value)}
          />
        </div>

        <div>
          <label>To</label>
          <input
            type="date"
            value={filterTo}
            onChange={(e) => setFilterTo(e.target.value)}
          />
        </div>
      </div>

      {/* TABLE */}
      {loading ? (
        <div className="empty">Loading...</div>
      ) : filteredAttendance.length ? (
        <table className="report-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Course</th>
              <th>Student</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {filteredAttendance.map((a, i) => (
              <tr key={i}>
                <td>{a.date}</td>
                <td>{a.course}</td>
                <td>{a.studentName}</td>
                <td>{a.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="empty">No attendance records</div>
      )}
    </section>
  );
}
