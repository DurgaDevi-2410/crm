import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  UserCog,
  DollarSign,
  CalendarCheck,
  FileText,
  Archive,
  Bell,
  Search,
} from "lucide-react";
import "./Sidebar.css";

export default function Navbar() {
  const [openDropdown, setOpenDropdown] = useState(null);
  const location = useLocation(); // to detect active route

  const toggleDropdown = (key) => {
    setOpenDropdown(openDropdown === key ? null : key);
  };

  const menu = [
    { key: "dashboard", label: "Dashboard", to: "/", icon: LayoutDashboard },

    { key: "students", label: "Students", to: "/students-dash", icon: Users },

    { key: "courses", label: "Courses", to: "/courses", icon: BookOpen },

    { key: "materials", label: "Materials", to: "/materiallist", icon: Archive },

    {
      key: "attendance",
      label: "Attendance",
      icon: CalendarCheck,
      children: [
        { label: "Student Attendance", to: "/attendance" },
        { label: "Staff Attendance", to: "/staff_attendance" },
      ],
    },

    {
      key: "enquiry",
      label: "Enquiry",
      icon: CalendarCheck,
      children: [
        { label: "Add Enquiry", to: "/add-enquiry" },
        { label: "Follow-Ups", to: "/followuplist" },
      ],
    },

    {
      key: "reports",
      label: "Reports",
      icon: FileText,
      children: [
        { label: "Student Reports", to: "/student-reports" },
        { label: "Staff Reports", to: "/staff-reports" },
        { label: "Financial Reports", to: "/financial-reports" },
      ],
    },

    { key: "fees", label: "Fees", to: "/fees_collection", icon: DollarSign },

    { key: "expenses", label: "Expenses", to: "/expenselist", icon: DollarSign },

    { key: "staff", label: "Staff", to: "/staff_list", icon: UserCog },
  ];

  return (
    <nav className="top-navbar">

      {/* Left */}
      <div className="nav-left">
        <img src="./image.png" className="brand-logo" />
        <h2 className="brand-name">NextGen</h2>
      </div>

      {/* Center Icons */}
      <div className="nav-center">
        {menu.map((m) => {
          const Icon = m.icon;
          const isActive = location.pathname === m.to; // active detection

          return (
            <div key={m.key} className="nav-item-wrapper">
              
              {/* Normal routes */}
              {!m.children ? (
                <NavLink
                  to={m.to}
                  className={isActive ? "nav-pill active-pill" : "nav-icon"}
                >
                  <Icon size={18} />

                  {isActive && <span className="pill-label">{m.label}</span>}
                </NavLink>
              ) : (
                <>
                  {/* Dropdown button */}
                  <button
                    className={
                      openDropdown === m.key
                        ? "nav-pill active-pill"
                        : "nav-icon"
                    }
                    onClick={() => toggleDropdown(m.key)}
                  >
                    <Icon size={18} />

                    {openDropdown === m.key && (
                      <span className="pill-label">{m.label}</span>
                    )}
                  </button>

                  {/* Dropdown menu */}
                  {openDropdown === m.key && (
                    <div className="dropdown-menu">
                      {m.children.map((sub, idx) => (
                        <NavLink
                          key={idx}
                          to={sub.to}
                          className="dropdown-item"
                          onClick={() => setOpenDropdown(null)}
                        >
                          {sub.label}
                        </NavLink>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Right Side */}
      <div className="nav-right">
        <div className="search-box">
          <Search size={16} />
          <input type="text" placeholder="Search here..." />
        </div>

        <div className="notif-icon">
          <Bell size={18} />
        </div>

        <img src="./profile.jpg" className="profile-pic" />
      </div>
    </nav>
  );
}
