import React, { useState } from "react";

const styles = {
  root: {
    position: "fixed",
    top: 0, left: 0, width: "100vw", height: "100vh",
    background: "#ffffffff",
    zIndex: -1
  },
  page: {
    minHeight: "100vh",
    width: "100vw",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontFamily: "Arial, Helvetica, sans-serif"
  },
  card: {
    minWidth: 366,
    maxWidth: 406,
    background: "#fff",
    boxShadow: "0 6px 30px rgba(0,0,0,0.13)",
    borderRadius: 12,
    padding: "35px 34px 28px 34px",
    textAlign: "center"
  },
  input: {
    width: "100%",
    padding: "13px 12px",
    fontSize: "1rem",
    border: "1px solid #ccd0d5",
    borderRadius: 7,
    marginBottom: 14,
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
    fontSize: "1.08rem",
    cursor: "pointer",
    marginTop: 10,
    marginBottom: 8,
    boxShadow: "0 2px 8px rgba(0,0,0,0.07)",
  }
};

export default function SecurityQuestions() {
  const [form, setForm] = useState({
    email: "",
    security1: "",
    security2: ""
  });

  function handleRecover(e) {
    e.preventDefault();
    // Verify answers and allow password reset
  }

  return (
    <>
      <div style={styles.root}></div>
      <div style={styles.page}>
        <form style={styles.card} onSubmit={handleRecover}>
          <h2 style={{ color: "#000000ff", fontWeight: 700, marginBottom: 20 }}>Security Questions</h2>
          <input
            type="text"
            placeholder="Email address or phone number"
            style={styles.input}
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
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
          <button style={styles.submitBtn} type="submit">Recover Account</button>
        </form>
      </div>
    </>
  );
}
