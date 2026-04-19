import React from "react";
import "./Navbar.css";
import { Menu } from "lucide-react";

export default function Navbar({ toggleSidebar }) {
  return (
    <nav className="top-navbar">
      <button className="navbar-menu-btn" onClick={toggleSidebar}>
        <Menu size={22} />
      </button>

      <h4 className="navbar-title">Institute CRM Dashboard</h4>

      <div className="navbar-right">
        <img
          src="/d.webp"
          className="navbar-profile-img"
          alt="profile"
        />
      </div>
    </nav>
  );
}
