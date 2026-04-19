import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./StaffAttendance.css";

export default function StaffAttendanceReports() {
  const [staffList, setStaffList] = useState([]);
  const [roles, setRoles] = useState([]);
  const [attendanceList, setAttendanceList] = useState([]);

  const [filterStaff, setFilterStaff] = useState("");
  const [filterRole, setFilterRole] = useState("");
  const [filterFrom, setFilterFrom] = useState("");
  const [filterTo, setFilterTo] = useState("");

  const [loading, setLoading] = useState(false);

  // ------------------------ FETCH STAFF ------------------------
  const fetchStaff = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/staff/");
      const data = Array.isArray(res.data) ? res.data : [];

      setStaffList(data);

      const uniqueRoles = [...new Set(data.map((s) => s.role || "Unknown"))];
      setRoles(uniqueRoles);
    } catch (error) {
      console.error("Error loading staff:", error);
      alert("Failed to load staff (check console)");
    }
  };

  // ------------------------ FETCH ATTENDANCE ------------------------
  const fetchAttendance = async () => {
    setLoading(true);

    try {
      let res = await axios.get("http://127.0.0.1:8000/api/staff-attendance/");

      if (Array.isArray(res.data)) {
        setAttendanceList(res.data);
      } else {
        const arr = Object.values(res.data).find((v) => Array.isArray(v));
        setAttendanceList(arr || []);
      }
    } catch (err1) {
      try {
        let res2 = await axios.get(
          "http://127.0.0.1:8000/api/staff-attendance/all/"
        );

        if (Array.isArray(res2.data)) {
          setAttendanceList(res2.data);
        } else {
          const arr = Object.values(res2.data).find((v) => Array.isArray(v));
          setAttendanceList(arr || []);
        }
      } catch (err2) {
        console.error("Attendance load failed:", err2);
        alert("Failed to load attendance");
      }
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchStaff();
    fetchAttendance();
  }, []);

  // ------------------------ NORMALIZE ATTENDANCE ------------------------
  const normalizedAttendance = useMemo(() => {
    return (attendanceList || []).map((a) => {
      const staffObj = staffList.find((s) => s.id === a.staff);

      return {
        date: a.date || "",
        staffName: staffObj?.name || "Unknown",
        role: staffObj?.role || "Unknown",
        status: a.status || "Absent",
      };
    });
  }, [attendanceList, staffList]);

  // ------------------------ FILTER ATTENDANCE ------------------------
  const filteredAttendance = useMemo(() => {
    return normalizedAttendance
      .filter((a) =>
        filterStaff
          ? a.staffName.toLowerCase().includes(filterStaff.toLowerCase())
          : true
      )
      .filter((a) => (filterRole ? a.role === filterRole : true))
      .filter((a) =>
        filterFrom ? new Date(a.date) >= new Date(filterFrom) : true
      )
      .filter((a) => (filterTo ? new Date(a.date) <= new Date(filterTo) : true))
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [normalizedAttendance, filterStaff, filterRole, filterFrom, filterTo]);

  // ------------------------ UI ------------------------
  return (
    <section className="reports">
      <h2>Staff Attendance Reports</h2>

      {/* FILTERS */}
      <div className="filters">
        <div>
          <label>Staff</label>
          <input
            placeholder="Search staff"
            value={filterStaff}
            onChange={(e) => setFilterStaff(e.target.value)}
          />
        </div>

        <div>
          <label>Role</label>
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
          >
            <option value="">All</option>
            {roles.map((r, i) => (
              <option key={i} value={r}>
                {r}
              </option>
            ))}
          </select>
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
              <th>Staff</th>
              <th>Role</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {filteredAttendance.map((a, i) => (
              <tr key={i}>
                <td>{a.date}</td>
                <td>{a.staffName}</td>
                <td>{a.role}</td>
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
