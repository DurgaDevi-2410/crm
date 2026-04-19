import React, { useState, useEffect, useMemo, useCallback } from "react";
import axios from "axios";
import "../Students/StudentAttendance.css";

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
export default function StaffAttendance() {
  const [allStaff, setAllStaff] = useState([]);
  const [records, setRecords] = useState([]);
  const [selectedRole, setSelectedRole] = useState("");

  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);

  const initial = new Date(date + "T00:00:00");
  const [currentYear, setCurrentYear] = useState(initial.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(initial.getMonth());

  axios.defaults.headers.common["X-Requested-With"] = "XMLHttpRequest";

  // Fetch Staff
  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/api/staff/")
      .then((res) => setAllStaff(Array.isArray(res.data) ? res.data : []))
      .catch(() => setAllStaff([]));
  }, []);

  // Get unique roles for dropdown
  const roles = useMemo(
    () => [...new Set(allStaff.map((s) => s.role))],
    [allStaff]
  );

  // Fetch or Create Attendance
  useEffect(() => {
    if (!selectedRole) return setRecords([]);

    axios
      .get("http://127.0.0.1:8000/api/staffAttendance/", {
        params: { date, role: selectedRole },
      })
      .then((res) => {
        let data = Array.isArray(res.data) ? res.data : [];

        if (data.length > 0) {
          setRecords(
            data.map((r) => ({
              id: r.staffId,
              name: r.staffName,
              status: r.status || "Absent",
              note: r.note || "",
            }))
          );
        } else {
          createDefaultRecords();
        }
      })
      .catch(() => createDefaultRecords());
  }, [selectedRole, date, allStaff]);

  const createDefaultRecords = () => {
    const roleStaff = allStaff.filter((s) => s.role === selectedRole);

    setRecords(
      roleStaff.map((s) => ({
        id: s.id,
        name: s.name,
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
      c[i] = { ...c[i], note };
      return c;
    });
  };

  // Save Attendance
  const saveAttendance = async () => {
    if (!selectedRole) return alert("Select role");

    const payload = {
      records: records.map((r) => ({
        staffId: r.id,
        status: r.status,
        note: r.note,
        date: date,
      })),
    };

    setSaving(true);
    try {
      await axios.post("http://127.0.0.1:8000/api/staffAttendance/", payload);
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
    // Correct timezone shift logic
    const formattedDate = new Date(newDate.getTime() - newDate.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    setDate(formattedDate);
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
      <h2>Staff Attendance</h2>

      <div className="page-layout">
        {/* LEFT SIDEBAR */}
        <div className="sidebar">
          <CalendarView year={currentYear} month={currentMonth} />

          <div className="summary-box total-students">
            <div className="icon">🎓</div>
            <div className="data">
              <div className="count">{summary.total}</div>
              <div className="label">Total Staff</div>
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
            <label>Role *</label>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
            >
              <option value="">-- Select Role --</option>
              {roles.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          {/* TABLE */}
          <div className="student-list">
            {selectedRole ? (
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
                        <td>{r.name}</td>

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
                <div className="empty">No staff found for this role.</div>
              )
            ) : (
              <div className="empty">Select a role.</div>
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
