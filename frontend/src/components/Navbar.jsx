import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        🥗 Food Waste Tracker
      </Link>
      {user && (
        <div className="nav-links">
          <Link to="/">Dashboard</Link>
          <Link to="/inventory">Inventory</Link>
          <span className="nav-user">Hi, {user.name}</span>
          <button className="btn-link" onClick={handleLogout}>
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}
