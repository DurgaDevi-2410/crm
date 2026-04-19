import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

// Components
import Sidebar from "./components/Sidebar/Sidebar";
import SidebarApp from "./components/Sidebar/SidebarApp";
import Navbar  from "./components/Sidebar/Navbar";

// Pages
import Login from "./login/Login";

export default function App() {
  const { user } = useAuth();

  return (
    <Router>
      <Routes>

        {/* LOGIN PAGE */}
        <Route
          path="/login"
          element={
            user ? <Navigate to="/" replace /> : <Login />
          }
        />

        {/* MAIN APP (Requires login) */}
        <Route
          path="/*"
          element={
            user ? (
              <div className="d-flex" style={{ flexWrap: "wrap" }}>

                {/* LEFT SIDEBAR / TOP NAVBAR */}
                <Sidebar />

                {/* RIGHT CONTENT (all pages) */}
                <div className="flex-grow-1 p-3" style={{ width: "100%" }}>
                  <SidebarApp />
        
                </div>

              </div>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

      </Routes>
    </Router>
  );
}
