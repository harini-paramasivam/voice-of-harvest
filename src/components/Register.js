import React, { useState } from "react";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";
 // Ensure this path matches your project

const styles = {
  root: {
    position: "fixed",
    top: 0, left: 0, width: "100vw", height: "100vh",
    background: "#6B8E23",
    zIndex: -1
  },
  page: {
    minHeight: "100vh",
    width: "100vw",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontFamily: "Arial, Helvetica, sans-serif",
  },
  card: {
    minWidth: 366,
    maxWidth: 406,
    background: "#fff",
    boxShadow: "0 6px 30px rgba(0,0,0,0.13)",
    borderRadius: 12,
    padding: "36px 34px 30px 34px",
    textAlign: "center"
  },
  input: {
    width: "90%",
    padding: "10px 10px",
    fontSize: "1rem",
    border: "1px solid #ccd0d5",
    borderRadius: 6,
    marginBottom: 15,
    background: "#f7f7f7"
  },
  submitBtn: {
    width: "100%",
    background: "#6B8E23",
    color: "#fff",
    border: "none",
    padding: "13px 0",
    borderRadius: 7,
    fontWeight: 700,
    fontSize: "1.1rem",
    cursor: "pointer",
    marginTop: 12,
    marginBottom: 8,
    boxShadow: "0 2px 8px rgba(0,0,0,0.07)",
  }
};

export default function Register() {
  const [form, setForm] = useState({
    email: "",
    password: "",
    name: "",
    security1: "",
    security2: ""
  });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleRegister(e) {
    e.preventDefault();
    setError("");
    try {
      // Create user in Firebase Auth
      await createUserWithEmailAndPassword(auth, form.email, form.password);
       

      // Update name (displayName)
      await updateProfile(auth.currentUser, { displayName: form.name });

      // Send user info to backend to store in local SQLite as well
      (async () => {
        try {
          // use apiFetch so ngrok/local resolution applies
          const { apiFetch } = await import("../utils/apiBase");
          await apiFetch("/api/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              uid: auth.currentUser.uid,
              email: form.email,
              displayName: form.name,
              phone: ""
            })
          });
        } catch (e) {
          console.warn("Backend register failed:", e);
        }
      })();

      // TODO: Store security questions (security1, security2) to Firestore here if needed

      // On successful registration
      navigate("/languageselect");
    } catch (err) {
      setError("Registration failed: " + err.message);
    }
  }

  return (
    <>
      <div style={styles.root}></div>
      <div style={styles.page}>
        <form style={styles.card} onSubmit={handleRegister}>
          <h2 style={{ color: "#000000ff", fontWeight: 600, marginBottom: 18 }}>Create Account</h2>
          <input
            type="text"
            placeholder="Full Name"
            style={styles.input}
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Email address or phone number"
            style={styles.input}
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
            required
          />
          <input
            type="password"
            placeholder="Password"
            style={styles.input}
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="What is your childhood nickname?"
            style={styles.input}
            value={form.security1}
            onChange={e => setForm({ ...form, security1: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="What was your first pet’s name?"
            style={styles.input}
            value={form.security2}
            onChange={e => setForm({ ...form, security2: e.target.value })}
            required
          />
          {error && (
            <div style={{ color: "red", marginBottom: 10, width: "100%" }}>
              {error}
            </div>
          )}
          <button style={styles.submitBtn} type="submit">Sign Up</button>
        </form>
      </div>
    </>
  );
}
