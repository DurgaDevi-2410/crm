import React from "react";
import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "../../routes/ProtectedRoute";

// Pages
import Dashboard from "../../pages/Dashboard";

import AddStudent from "../../pages/Students/AddStudent";
import StudentList from "../../pages/Students/StudentsList";
import MarkAttendance from "../../pages/Students/MarkAttendance";
import StudentProfile from "../../pages/Students/StudentProfile";
import AttendanceReports from "../../pages/Students/AttendanceReports";

import CoursesPrograms from "../../pages/Courses/CoursesPrograms";
import AddCourse from "../../pages/Courses/AddCourse";
import AssignmentMaterials from "../../pages/Courses/AssignmentMaterials";

import AddStaff from "../../pages/Staff/AddStaff";
import StaffList from "../../pages/Staff/StaffList";
import StaffAttendance from "../../pages/Staff/StaffAttendance";
import StaffAttendanceReports from "../../pages/Staff/StaffAttendanceReports";

import FeesCollection from "../../pages/Fees/FeesCollection";

import StudentReports from "../../report/StudentReports";
import StaffReports from "../../report/StaffReports";
import FinancialReports from "../../report/FinancialReports";
import ChartsAnalytics from "../../report/ChartsDashboard";


import  EnquiryList from "../../Enquiry/EnquiryList";
import  AddEnquiry from "../../Enquiry/AddEnquiry";
import AddFollowup from "../../Follow-up/AddFollowup";
import  FollowupList from "../../Follow-up/FollowupList";


import ExpenseList from "../../expensemanagement/ExpenseList";
import AddExpense from "../../expensemanagement/AddExpense";


import EventList from "../../Event/EventList";
import AddEvent from "../../Event/AddEvent";
import EventCalendar from "../../Event/EventCalendar";
import MaterialList from "../../materials/MaterialList";
import AddMaterial from "../../materials/AddMaterial";
import StudentDashboard from "../../pages/Students/StudentDashboard";
import StudentDetail from "../../pages/Students/StudentDetail";


export default function SidebarApp() {
  return (
    <Routes>

      {/* ======================= DEFAULT — Admin + Staff ======================= */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      {/* Staff Attendance → Admin + Staff */}
      <Route
        path="/staff_attendance"
        element={
          <ProtectedRoute>
            <StaffAttendance />
          </ProtectedRoute>
        }
      />

      <Route
        path="/staff-report"
        element={
          <ProtectedRoute>
            <StaffAttendanceReports />
          </ProtectedRoute>
        }
      />

      {/* ======================= STUDENT ATTENDANCE — Admin + Staff ======================= */}
      <Route
        path="/attendance"
        element={
          <ProtectedRoute>
            <MarkAttendance />
          </ProtectedRoute>
        }
      />

      <Route
        path="/mark-attendance"
        element={
          <ProtectedRoute>
            <AttendanceReports />
          </ProtectedRoute>
        }
      />

      {/* ======================= ADMIN ONLY ======================= */}

      {/* STUDENTS */}
      <Route
        path="/add-student"
        element={
          <ProtectedRoute role="Admin">
            <AddStudent />
          </ProtectedRoute>
        }
      />

      <Route
        path="/add-student/:id"
        element={
          <ProtectedRoute role="Admin">
            <AddStudent />
          </ProtectedRoute>
        }
      />
        <Route
        path="/students/:id"
        element={
          <ProtectedRoute role="Admin">
            <StudentDetail />
          </ProtectedRoute>
        }
      />

     

      <Route
        path="/students"
        element={
          <ProtectedRoute role="Admin">
            <StudentList />
          </ProtectedRoute>
        }
      />
        <Route
        path="/students-dash"
        element={
          <ProtectedRoute role="Admin">
            <StudentDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute role="Admin">
            <StudentProfile />
          </ProtectedRoute>
        }
      />

      {/* COURSES */}
      <Route
        path="/courses"
        element={
          <ProtectedRoute role="Admin">
            <CoursesPrograms />
          </ProtectedRoute>
        }
      />

      <Route
        path="/add_courses"
        element={
          <ProtectedRoute role="Admin">
            <AddCourse />
          </ProtectedRoute>
        }
      />

      <Route
        path="/assignment"
        element={
          <ProtectedRoute role="Admin">
            <AssignmentMaterials />
          </ProtectedRoute>
        }
      />

      {/* STAFF MANAGEMENT */}
      <Route
        path="/add_staff"
        element={
          <ProtectedRoute role="Admin">
            <AddStaff />
          </ProtectedRoute>
        }
      />

      <Route
        path="/staff_List"
        element={
          <ProtectedRoute role="Admin">
            <StaffList />
          </ProtectedRoute>
        }
      />

      {/* FEES */}
      <Route
        path="/Fees_collection"
        element={
          <ProtectedRoute role="Admin">
            <FeesCollection />
          </ProtectedRoute>
        }
      />

      {/* REPORTS */}
      <Route
        path="/student-reports"
        element={
          <ProtectedRoute role="Admin">
            <StudentReports />
          </ProtectedRoute>
        }
      />

      <Route
        path="/staff-reports"
        element={
          <ProtectedRoute role="Admin">
            <StaffReports />
          </ProtectedRoute>
        }
      />

      <Route
        path="/financial-reports"
        element={
          <ProtectedRoute role="Admin">
            <FinancialReports />
          </ProtectedRoute>
        }
      />


       <Route
        path="/add-enquiry"
        element={
          <ProtectedRoute role="Admin">
            <EnquiryList />
          </ProtectedRoute>
        }
      />

       <Route
        path="/add-enquiry1"
        element={
          <ProtectedRoute role="Admin">
            <AddEnquiry />
          </ProtectedRoute>
        }
      />

       <Route
        path="/followups"
        element={
          <ProtectedRoute role="Admin">
            <AddFollowup />
          </ProtectedRoute>
        }
      />

      <Route
        path="/followuplist"
        element={
          <ProtectedRoute role="Admin">
            <FollowupList />
          </ProtectedRoute>
        }
      />



      <Route
        path="/charts-analytics"
        element={
          <ProtectedRoute role="Admin">
            <ChartsAnalytics />
          </ProtectedRoute>
        }
      />


      <Route
        path="/expenselist"
        element={
          <ProtectedRoute role="Admin">
            <ExpenseList />
          </ProtectedRoute>
        }
      />


      <Route
        path="/add-expense"
        element={
          <ProtectedRoute role="Admin">
            <AddExpense />
          </ProtectedRoute>
        }
      />
       <Route
        path="/event-list"
        element={
          <ProtectedRoute role="Admin">
            <EventList />
          </ProtectedRoute>
        }
      />

        <Route
        path="/addevent"
        element={
          <ProtectedRoute role="Admin">
            <AddEvent />
          </ProtectedRoute>
        }
      />

       <Route
        path="/eventcalendar"
        element={
          <ProtectedRoute role="Admin">
            <EventCalendar />
          </ProtectedRoute>
        }
      />
      

       <Route
        path="/materiallist"
        element={
          <ProtectedRoute role="Admin">
            <MaterialList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/addmaterial"
        element={
          <ProtectedRoute role="Admin">
            <AddMaterial />
          </ProtectedRoute>
        }
      />




      {/* ======================= FORBIDDEN ======================= */}
      <Route
        path="/forbidden"
        element={
          <div
            style={{
              padding: 50,
              fontSize: 26,
              textAlign: "center",
              color: "red",
              fontWeight: "bold",
            }}
          >
            ❌ Access Denied – You don’t have permission!
          </div>
        }
      />

    </Routes>
  );
}
