// Dashboard.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";

import {
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  ComposedChart,
  Line,
  Area,
} from "recharts";

import {
  Users,
  ClipboardList,
  Wallet,
  CheckCircle,
  Layers,
  UserCheck,
  BellRing,
  AlertTriangle,
} from "lucide-react";

import "./Dashboard.css";

const COLORS = ["#4e73df", "#1cc88a", "#36b9cc", "#f6c23e", "#e74a3b"];

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/dashboard/");
      setData(res.data);
      console.log("FULL DASHBOARD RESPONSE:", res.data);
    } catch (err) {
      console.error("API Error:", err);
    }
  };

  if (!data) return <div className="loader-container">Loading...</div>;

  // === Cards ===
  const cards = data.cards || {};

  // === Monthly Students ===
  const monthlyStudents =
    data.monthly_students?.map((m) => ({
      month: m.month,
      count: m.count,
    })) || [];

  // === Gender Data (ensure numeric) ===
  const genderData = [
    { name: "Male", value: Number(data.gender_counts?.male || 0) },
    { name: "Female", value: Number(data.gender_counts?.female || 0) },
    { name: "Other", value: Number(data.gender_counts?.other || 0) },
  ];

  console.log("GENDER DATA:", genderData);

  // === Stacked Area chart data (convert course_popularity to stacked shape) ===
  const courseData =
    data.course_popularity?.map((c, index) => ({
      name: c.course || "Unknown",
      value: index === 0 ? c.count : 0,
      value2: index === 1 ? c.count : 0,
      value3: index === 2 ? c.count : 0,
      value4: index === 3 ? c.count : 0,
    })) || [];

  return (
    <div className="dashboard-wrapper">
      <h1 className="welcome-text">Welcome Back!</h1>

      {/* ================= KPI CARDS ================= */}
      <div className="row g-4 mt-2">
        <div className="col-md-3">
          <div className="kpi-box">
            <div className="kpi-top">
              <div className="kpi-icon blue">
                <Users size={22} color="white" />
              </div>
              <span className="kpi-label">Total Students</span>
            </div>
            <div className="kpi-value">{cards.total_students || 0}</div>
            <div className="mini-chart blue-bg"></div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="kpi-box">
            <div className="kpi-top">
              <div className="kpi-icon yellow">
                <ClipboardList size={22} color="white" />
              </div>
              <span className="kpi-label">Today's Follow-ups</span>
            </div>
            <div className="kpi-value">{cards.todays_followups || 0}</div>
            <div className="mini-chart yellow-bg"></div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="kpi-box">
            <div className="kpi-top">
              <div className="kpi-icon red">
                <Wallet size={22} color="white" />
              </div>
              <span className="kpi-label">Pending Fees (₹)</span>
            </div>
            <div className="kpi-value">
              ₹ {Number(cards.pending_fees || 0).toFixed(2)}
            </div>
            <div className="mini-chart red-bg"></div>
          </div>
        </div>

        <div className="col-md-3">
          <div className="kpi-box">
            <div className="kpi-top">
              <div className="kpi-icon green">
                <CheckCircle size={22} color="white" />
              </div>
              <span className="kpi-label">Attendance Today</span>
            </div>
            <div className="kpi-value">{cards.attendance_today || 0}%</div>
            <div className="mini-chart green-bg"></div>
          </div>
        </div>
      </div>

      {/* ================= CHARTS SECTION ================= */}
      <div className="row g-4 mt-3">
        {/* MONTHLY STUDENTS SPLINE CHART */}
        <div className="col-lg-6">
          <div className="chart-card">
            <h6>Monthly Students Joined</h6>

            <ResponsiveContainer width="100%" height={260}>
              <ComposedChart data={monthlyStudents}>
                <defs>
                  <linearGradient id="gradientColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4e73df" stopOpacity={0.7} />
                    <stop offset="100%" stopColor="#4e73df" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />

                <Line
                  type="basis"
                  dataKey="count"
                  stroke="#4e73df"
                  strokeWidth={3}
                  dot={{ r: 5, fill: "#4e73df" }}
                />

                <Area
                  type="basis"
                  dataKey="count"
                  fill="url(#gradientColor)"
                  stroke="none"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* RIGHT SIDE CHARTS */}
        <div className="col-lg-6">
          {/* GENDER BAR CHART */}
          <div className="chart-card mb-3">
            <h6>Gender-wise Students</h6>

            {genderData.every((g) => g.value === 0) ? (
              <p className="empty-text">No gender data available</p>
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart
                  data={genderData}
                  layout="vertical"
                  margin={{ top: 10, right: 20, left: 20, bottom: 10 }}
                >
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={100} />
                  <Tooltip formatter={(v) => `${v} students`} />
                  <Bar dataKey="value" barSize={20} radius={[8, 8, 8, 8]} animationDuration={800}>
                    <Cell key="male" fill="#2459f8" />
                    <Cell key="female" fill="#e84c7e" />
                    <Cell key="other" fill="#1cc88a" />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* STACKED AREA CHART */}
          <div className="chart-card">
            <h6>Course Enrollment Growth (Stacked Area)</h6>

            {courseData.length === 0 ? (
              <p className="empty-text">No course data available</p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <ComposedChart data={courseData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stackId="1"
                    stroke="#4e73df"
                    fill="#4e73df55"
                  />
                  <Area
                    type="monotone"
                    dataKey="value2"
                    stackId="1"
                    stroke="#1cc88a"
                    fill="#1cc88a55"
                  />
                  <Area
                    type="monotone"
                    dataKey="value3"
                    stackId="1"
                    stroke="#f6c23e"
                    fill="#f6c23e55"
                  />
                  <Area
                    type="monotone"
                    dataKey="value4"
                    stackId="1"
                    stroke="#e74a3b"
                    fill="#e74a3b55"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* ================= INFO CARDS ================= */}
      <div className="row g-4 mt-4">
        <div className="col-md-3">
          <div className="info-card">
            <Layers size={26} />
            <h4>Total Courses</h4>
            <p>{cards.total_courses || 0}</p>
          </div>
        </div>

        <div className="col-md-3">
          <div className="info-card">
            <UserCheck size={26} />
            <h4>Active Students</h4>
            <p>{cards.active_students || 0}</p>
          </div>
        </div>

        <div className="col-md-3">
          <div className="info-card">
            <Users size={26} />
            <h4>New Admissions (Month)</h4>
            <p>{cards.new_admissions_month || 0}</p>
          </div>
        </div>

        <div className="col-md-3">
          <div className="info-card">
            <Wallet size={26} />
            <h4>Fees Collected (Month)</h4>
            <p>₹ {cards.fees_collected_month || 0}</p>
          </div>
        </div>
      </div>

      {/* ================= ALERT CARDS ================= */}
      <div className="row g-4 mt-4">
        <div className="col-md-4">
          <div className="alert-card red-alert">
            <AlertTriangle size={24} />
            <div>
              <h5>Fees Due Today</h5>
              <p>{cards.fees_due_today || 0} students</p>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="alert-card yellow-alert">
            <BellRing size={24} />
            <div>
              <h5>Follow-up Alerts</h5>
              <p>{cards.followup_alerts || 0} pending</p>
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="alert-card blue-alert">
            <AlertTriangle size={24} />
            <div>
              <h5>Low Attendance Alerts</h5>
              <p>{cards.low_attendance_alerts || 0} students</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
