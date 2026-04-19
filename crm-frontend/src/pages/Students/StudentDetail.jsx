import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { FiEdit, FiEye } from "react-icons/fi";
import "./StudentDetail.css";

const BASE_URL = "http://127.0.0.1:8000";

export default function StudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [activeTab, setActiveTab] = useState("week");

  useEffect(() => {
    fetchStudent();
    fetchAttendance();
  }, [id]);

  const fetchStudent = async () => {
    const res = await axios.get(`${BASE_URL}/api/students/${id}/`);
    setStudent(res.data);
  };

  const fetchAttendance = async () => {
    const res = await axios.get(
      `${BASE_URL}/api/attendance/?student=${id}`
    );
    setAttendance(res.data);
  };

  if (!student) return <p>Loading...</p>;

  const getPhotoUrl = (photo) => {
    if (!photo) return null;
    return photo.startsWith("http") ? photo : `${BASE_URL}${photo}`;
  };

  return (
    <div className="student-detail-wrapper">

      {/* TOP BAR */}
      <div className="detail-topbar">
        <div className="top-left">
          <button className="back-btn" onClick={() => navigate(-1)}>←</button>
          <h3>{student.studentName}</h3>
        </div>
        <button className="generate-btn">Generate</button>
      </div>

      {/* PROFILE */}
      <div className="detail-card">
        <Link to={`/add-student/${student.id}`} className="edit-btn">
          <FiEdit /> Edit
        </Link>

        <div className="detail-left">
          {getPhotoUrl(student.photo) ? (
            <img src={getPhotoUrl(student.photo)} alt={student.studentName} />
          ) : (
            <div className="detail-avatar">{student.studentName?.[0]}</div>
          )}
        </div>

        <div className="detail-right">
          <Detail label="Name" value={student.studentName} />
          <Detail label="Course" value={student.course} />
          <Detail label="Batch" value={student.batch} />
          <Detail label="Gender" value={student.gender} />
          <Detail label="DOB" value={student.dob} />
          <Detail label="Enroll Date" value={student.enrollDate} />
          <Detail label="Mobile" value={student.contact} />
          <Detail label="Email" value={student.email} />
          <Detail label="Payment Status" value={student.paymentStatus} />
          <Detail label="Course Status" value={student.courseCompletedStatus} />
          <Detail label="Address" value={student.address} full />
        </div>
      </div>

      {/* ATTENDANCE */}
      <div className="attendance-card">

        <div className="attendance-header">
          <h4>Attendance</h4>
          <div className="attendance-tabs">
            <span className={activeTab === "week" ? "active-tab" : ""}
              onClick={() => setActiveTab("week")}>
              This Week
            </span>
            <span className={activeTab === "month" ? "active-tab" : ""}
              onClick={() => setActiveTab("month")}>
              This Month
            </span>
          </div>
        </div>

        <table className="attendance-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Check-In</th>
              <th>Check-Out</th>
              <th>Working Hours</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {attendance.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ textAlign: "center" }}>
                  No attendance records
                </td>
              </tr>
            ) : (
              attendance.map((a) => (
                <tr key={a.id}>
                  <td>{a.date}</td>
                  <td>{a.check_in}</td>
                  <td>{a.check_out}</td>
                  <td>{a.working_hours}</td>
                  <td><FiEye /></td>
                </tr>
              ))
            )}
          </tbody>
        </table>

      </div>
    </div>
  );
}

const Detail = ({ label, value, full }) => (
  <div className={`detail-item ${full ? "full" : ""}`}>
    <span>{label}</span>
    <b>{value || "-"}</b>
  </div>
);
