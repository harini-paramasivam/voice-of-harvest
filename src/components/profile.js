import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAuth } from "firebase/auth";

const styles = {
  bg: { position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh", background: "#3aa227ff", zIndex: -1 },
  topRight: { position: "fixed", top: 28, right: 60, display: "flex", gap: 22, zIndex: 10 },
 backBtn: {
    background: "#ffffffff", color: "#000000ff",
    border: "none", padding: "7px 19px",
    borderRadius: "100px", fontWeight: 600, cursor: "pointer", fontSize: "1rem",
    boxShadow: "0 1px 8px rgba(0,0,0,0.10)"
  },
logoutBtn: {
    background: "#ff4141",
    color: "#fff",
    border: "none",
    padding: "7px 19px",
    borderRadius: "100px",
    fontWeight: 600,
    cursor: "pointer",
    boxShadow: "0 1px 8px rgba(0,0,0,0.08)",
    fontSize: "1rem"
  },
    card: { margin: "0 auto", marginTop: 54, marginBottom: 24, background: "#fff", borderRadius: 28, boxShadow: "0 8px 36px rgba(34,197,94,0.11)", maxWidth: 400, width: "97vw", minHeight: 290, padding: "38px 40px 34px 40px", display: "flex", flexDirection: "column", alignItems: "center" },
  title: { fontSize: "2.09rem", fontWeight: 700, color: "#05953a", marginTop: 0, marginBottom: 10, textAlign: "center", letterSpacing: 1.1 },
  label: { fontWeight: 600, color: "#137835", fontSize: "1.08rem", marginTop: 18, marginBottom: 2 },
  value: { color: "#253321", fontSize: "1.09rem", marginBottom: 5 }
};

export default function Profile({ onLogout }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const auth = getAuth();
    setUser(auth.currentUser);
    // You can also subscribe to auth state changes if needed
    // const unsubscribe = auth.onAuthStateChanged(u => setUser(u));
    // return unsubscribe;
  }, []);

  return (
    <>
      <div style={styles.bg} />
      <div style={styles.topRight}>
        <button style={styles.backBtn} onClick={() => navigate("/home")}>
          <span role="img" aria-label="back">🔙</span> Back
        </button>
        <button style={styles.logoutBtn} onClick={onLogout}>
          <span role="img" aria-label="logout">🔒</span> Logout
        </button>
      </div>
      <div style={styles.card}>
        <div style={styles.title}>Your Profile</div>
        <div style={styles.label}>Full Name:</div>
        <div style={styles.value}>{user?.displayName ? user.displayName : "NA"}</div>
        <div style={styles.label}>Email:</div>
        <div style={styles.value}>{user?.email ? user.email : "NA"}</div>
        <div style={styles.label}>Phone Number:</div>
        <div style={styles.value}>{user?.phoneNumber ? user.phoneNumber : "NA"}</div>
      </div>
    </>
  );
}
