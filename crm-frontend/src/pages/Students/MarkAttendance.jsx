import React, { useState, useEffect, useMemo, useCallback } from "react";
import axios from "axios";
import "./StudentAttendance.css";

// --- Helper Functions ---
const getMonthInfo = (year, month) => {
  const date = new Date(year, month, 1);
  const startDay = date.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  return { startDay, daysInMonth };
};

const getPrevMonthPaddingDays = (year, month, startDay) => {
  if (startDay === 0) return [];
  const prevMonth = new Date(year, month, 0).getDate();
  const padding = [];
  for (let i = startDay - 1; i >= 0; i--) padding.push(prevMonth - i);
  return padding;
};

// MAIN COMPONENT
export default function MarkAttendance() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [records, setRecords] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState("");

  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);

  const initial = new Date(date + "T00:00:00");
  const [currentYear, setCurrentYear] = useState(initial.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(initial.getMonth());

  axios.defaults.headers.common["X-Requested-With"] = "XMLHttpRequest";

  // Fetch Students
  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/api/students/")
      .then((res) => setStudents(res.data))
      .catch(() => setStudents([]));
  }, []);

  // Fetch Courses
  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/api/courses/")
      .then((res) => setCourses(res.data))
      .catch(() => setCourses([]));
  }, []);

  // Fetch or Create Attendance
  useEffect(() => {
    if (!selectedCourse) return setRecords([]);

    axios
      .get("http://127.0.0.1:8000/api/attendance/", {
        params: { date, course: selectedCourse },
      })
      .then((res) => {
        let data = [];

        if (Array.isArray(res.data)) {
          data = res.data.map((row) => ({
            id: row.student || row.id,
            studentName: row.studentName || "",
            status: row.status || "Absent",
            note: row.note || "",
          }));
        } else if (Array.isArray(res.data.records)) {
          data = res.data.records;
        }

        if (data.length) setRecords(data);
        else createDefaultRecords();
      })
      .catch(() => createDefaultRecords());
  }, [selectedCourse, date, students]);

  const createDefaultRecords = () => {
    const enrolled = students.filter((s) => {
      if (!s) return false;
      if (typeof s.course === "string") return s.course === selectedCourse;
      if (s.course?.courseName) return s.course.courseName === selectedCourse;
      return false;
    });

    setRecords(
      enrolled.map((s) => ({
        id: s.id,
        studentName: s.studentName,
        status: "Absent",
        note: "",
      }))
    );
  };

  // Update attendance
  const setStatus = (i, status) => {
    setRecords((prev) => {
      const c = [...prev];
      c[i] = { ...c[i], status };
      return c;
    });
  };

  const setNote = (i, note) => {
    setRecords((prev) => {
      const c = [...prev];
      c[i].note = note;
      return c;
    });
  };

  // Save Attendance
  const saveAttendance = async () => {
    if (!selectedCourse) return alert("Select course");

    const payload = {
      date,
      course: selectedCourse,
      records: records.map((r) => ({
        id: r.id,
        status: r.status,
        note: r.note,
      })),
    };

    setSaving(true);
    try {
      await axios.post("http://127.0.0.1:8000/api/attendance/", payload);
      alert("Attendance Saved");
    } catch {
      alert("Error saving attendance");
    }
    setSaving(false);
  };

  // --- Calendar Fixes ---
  const prevMonth = useCallback(() => {
    setCurrentMonth((prev) => {
      if (prev === 0) {
        setCurrentYear((y) => y - 1);
        return 11;
      }
      return prev - 1;
    });
  }, []);

  const nextMonth = useCallback(() => {
    setCurrentMonth((prev) => {
      if (prev === 11) {
        setCurrentYear((y) => y + 1);
        return 0;
      }
      return prev + 1;
    });
  }, []);

  const handleDayClick = (day, isCurrent = true) => {
    if (!isCurrent) return;
    const newDate = new Date(currentYear, currentMonth, day);
    setDate(newDate.toISOString().slice(0, 10));
  };

  const selectedDay = useMemo(() => {
    const d = new Date(date + "T00:00:00");
    return d.getFullYear() === currentYear && d.getMonth() === currentMonth
      ? d.getDate()
      : null;
  }, [date, currentMonth, currentYear]);

  // CALENDAR VIEW
  const CalendarView = ({ year, month }) => {
    const { startDay, daysInMonth } = getMonthInfo(year, month);
    const monthYearText = new Date(year, month).toLocaleString("en-US", {
      month: "long",
      year: "numeric",
    });

    const prevDays = getPrevMonthPaddingDays(year, month, startDay);
    const currentDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    const totalCells = 42;
    const nextDays = Array.from({
      length: totalCells - (prevDays.length + currentDays.length),
    }).map((_, i) => i + 1);

    const days = [
      ...prevDays.map((d) => ({ day: d, type: "prev" })),
      ...currentDays.map((d) => ({ day: d, type: "current" })),
      ...nextDays.map((d) => ({ day: d, type: "next" })),
    ];

    return (
      <div className="summary-date-calendar">
        <div className="calendar-header">
          <div className="month-label">{monthYearText}</div>
          <div>
            <button onClick={prevMonth}>‹</button>
            <button onClick={nextMonth}>›</button>
          </div>
        </div>

        <div className="day-grid-header">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>

        <div className="day-grid">
          {days.map((item, i) => {
            const isCurrent = item.type === "current";
            const isSelected = isCurrent && item.day === selectedDay;

            return (
              <div
                key={i}
                className={`day-cell ${
                  isCurrent ? "current-month-day" : "other-month-day"
                } ${isSelected ? "selected-day" : ""}`}
                onClick={() => handleDayClick(item.day, isCurrent)}
              >
                {item.day}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // SUMMARY COUNTS
  const summary = useMemo(() => {
    return {
      total: records.length,
      present: records.filter((r) => r.status === "Present").length,
      absent: records.filter((r) => r.status === "Absent").length,
    };
  }, [records]);

  return (
    <section className="marking">
      <h2>Student Attendance</h2>

      <div className="page-layout">
        {/* LEFT SIDEBAR */}
        <div className="sidebar">
          <CalendarView year={currentYear} month={currentMonth} />

          <div className="summary-box total-students">
            <div className="icon">🎓</div>
            <div className="data">
              <div className="count">{summary.total}</div>
              <div className="label">Total Students</div>
            </div>
          </div>

          <div className="summary-box present-today">
            <div className="icon">✅</div>
            <div className="data">
              <div className="count">{summary.present}</div>
              <div className="label">Present</div>
            </div>
          </div>

          <div className="summary-box absent-today">
            <div className="icon">❌</div>
            <div className="data">
              <div className="count">{summary.absent}</div>
              <div className="label">Absent</div>
            </div>
          </div>
        </div>

        {/* MAIN CONTENT */}
        <div className="main-content">
          <div className="controls">
            <label>Course *</label>
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
            >
              <option value="">-- Select Course --</option>
              {courses.map((c) => (
                <option key={c.id} value={c.courseName || c.name}>
                  {c.courseName || c.name}
                </option>
              ))}
            </select>
          </div>

          {/* TABLE */}
          <div className="student-list">
            {selectedCourse ? (
              records.length ? (
                <table className="att-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Present</th>
                      <th>Absent</th>
                      <th>Note</th>
                    </tr>
                  </thead>

                  <tbody>
                    {records.map((r, i) => (
                      <tr key={i}>
                        <td>{r.id}</td>
                        <td>{r.studentName}</td>

                        <td>
                          <div
                            className={`status-circle ${
                              r.status === "Present" ? "selected" : ""
                            }`}
                            onClick={() => setStatus(i, "Present")}
                          ></div>
                        </td>

                        <td>
                          <div
                            className={`status-circle ${
                              r.status === "Absent" ? "selected" : ""
                            }`}
                            onClick={() => setStatus(i, "Absent")}
                          ></div>
                        </td>

                        <td>
                          <input
                            type="text"
                            value={r.note}
                            placeholder="Add note..."
                            onChange={(e) => setNote(i, e.target.value)}
                            className="note-input"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="empty">No students in this course.</div>
              )
            ) : (
              <div className="empty">Select a course.</div>
            )}
          </div>

          <button className="save-btn" onClick={saveAttendance} disabled={saving}>
            {saving ? "Saving..." : "💾 Save Attendance"}
          </button>
        </div>
      </div>
    </section>
  );
}
