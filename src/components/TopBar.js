import React from "react";
import { useNavigate } from "react-router-dom";

const styles = {
  topRight: {
    position: "fixed",
    top: 22,
    right: 44,
    display: "flex",
    gap: "18px",
    zIndex: 10
  },
  profileBtn: {
    background: "#4848ee",
    color: "#fff",
    border: "none",
    padding: "8px 21px",
    borderRadius: "100px",
    fontWeight: 600,
    cursor: "pointer",
    boxShadow: "0 1px 7px rgba(0,0,0,0.07)",
    fontSize: "1.02rem"
  },
  logoutBtn: {
    background: "#ff4141",
    color: "#fff",
    border: "none",
    padding: "8px 21px",
    borderRadius: "100px",
    fontWeight: 600,
    cursor: "pointer",
    boxShadow: "0 1px 7px rgba(0,0,0,0.07)",
    fontSize: "1.02rem"
  },
  backBtn: {
    background: "#e0e9ff",
    color: "#232e9c",
    border: "none",
    padding: "8px 18px",
    borderRadius: "100px",
    fontWeight: 600,
    cursor: "pointer",
    boxShadow: "0 1px 7px rgba(0,0,0,0.07)",
    fontSize: "1.02rem"
  }
};

export default function TopBar({ onLogout, backTo = "/home" }) {
  const navigate = useNavigate();

  return (
    <div style={styles.topRight}>
      <button
        style={styles.backBtn}
        onClick={() => navigate(backTo)}
        title="Back"
      >
        ⬅ Back
      </button>
      <button
        style={styles.profileBtn}
        onClick={() => navigate("/profile")}
        title="Profile"
      >
        <span role="img" aria-label="profile">👤</span> Profile
      </button>
      <button
        style={styles.logoutBtn}
        onClick={onLogout}
        title="Logout"
      >
        <span role="img" aria-label="logout">🔒</span> Logout
      </button>
    </div>
  );
}
