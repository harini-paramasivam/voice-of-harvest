import React, { useState, useEffect } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import { useLanguage } from "../context/LanguageContext";

const styles = {
  root: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    background: "linear-gradient(to bottom, #607D3B 50%,#355E3B  50%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    fontFamily: "Arial, Helvetica, sans-serif"
  },
  card: {
    width: "100%",
    maxWidth: 500,
    background: "rgba(255,255,255,0.92)",
    boxShadow: "0 22px 56px rgba(0,0,0,0.25)",
    borderRadius: 20,
    padding: "46px 40px",
    border: "1px solid rgba(255,255,255,0.65)",
    display: "flex",
    flexDirection: "column",
    alignItems: "stretch",
    zIndex: 1
  },
  formTitle: {
    margin: 0,
    fontSize: "2.2rem",
    fontWeight: 700,
    color: "#0f1f1c"
  },
  formSubtitle: {
    margin: "12px 0 36px",
    fontSize: "1rem",
    color: "rgba(20, 35, 32, 0.82)",
    lineHeight: 1.45
  },
  input: {
    width: "100%",
    padding: "14px 16px",
    fontSize: "1rem",
    border: "1px solid rgba(0,0,0,0.18)",
    borderRadius: 12,
    marginBottom: 16,
    background: "rgba(255, 255, 255, 0.95)",
    boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
    color: "#1f2a33"
  },
  languageselectBtn: {
    width: "100%",
    background: "#2c7a2e",
    color: "#ffffff",
    border: "none",
    padding: "14px 0",
    borderRadius: 12,
    fontWeight: 700,
    fontSize: "1.18rem",
    cursor: "pointer",
    marginBottom: 13,
    marginTop: 8,
    boxShadow: "0 3px 12px rgba(0,0,0,0.18)",
    transition: "transform 160ms ease, box-shadow 160ms ease"
  },
  forgot: {
    color: "rgba(0, 48, 24, 0.95)",
    fontSize: "1rem",
    textDecoration: "underline",
    background: "none",
    border: "none",
    cursor: "pointer",
    marginBottom: 18,
    alignSelf: "flex-end"
  },
  divider: {
    width: "100%",
    height: "1.5px",
    background: "rgba(0,0,0,0.12)",
    margin: "14px 0",
    borderRadius: 2
  },
  newAccount: {
    width: "100%",
    background: "rgba(44, 122, 46, 0.95)",
    color: "#ffffff",
    border: "none",
    padding: "12px 0",
    borderRadius: 12,
    fontWeight: 700,
    fontSize: "1.1rem",
    cursor: "pointer",
    marginBottom: 4,
    textAlign: "center",
    textDecoration: "none"
  },
  pageLink: {
    position: "fixed",
    bottom: 24,
    right: 50,
    fontSize: "1rem",
    color: "#ffffff",
    textAlign: "center"
  }
};

// Responsive styling (UNCHANGED)
const responsiveStyle = `
@media (max-width: 900px) {
  .login-root {
    flex-direction: column !important;
  }
  .login-card {
    width: 92% !important;
    max-width: 440px !important;
    padding: 32px 26px !important;
  }
}

/* Input focus + button hover styling, to improve contrast and interactivity */
.login-input:focus {
  outline: none;
  box-shadow: 0 0 0 3px rgba(44, 122, 46, 0.35);
}

.login-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 18px rgba(0,0,0,0.22);
}

.login-btn:active {
  transform: translateY(0);
}
`;

export default function Login({ setLoggedIn }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { language, getText } = useLanguage();

  const t = (key) => getText(key, language);

  const ui = {
    languageselect: t("login"),
    email: t("emailPlaceholder"),
    password: t("password"),
    forgot: t("forgotPassword"),
    createAccount: t("createAccount"),
    title: t("title"),
    subtitle: t("subtitle")
  };

  async function handlelanguageselect(e) {
    e.preventDefault();
    setError("");
    try {
      await signInWithEmailAndPassword(auth, form.email, form.password);
      setLoggedIn(true);
      navigate("/home");
    } catch (err) {
      setError(`${t("invalidCredentials")} ${err.message ? `(${err.message})` : ""}`);
    }
  }

  return (
    <div className="login-root" style={styles.root}>
      <style>{responsiveStyle}</style>
      <div className="login-card" style={styles.card}>
        <h1 style={styles.formTitle}>{ui.title}</h1>
        <p style={styles.formSubtitle}>{ui.subtitle}</p>
        <form onSubmit={handlelanguageselect}>
          <h2 style={{ color: "#0f1f1c", fontWeight: 600, marginBottom: 18 }}>
            {ui.languageselect}
          </h2>
          <input
            type="text"
            placeholder={ui.email}
            className="login-input"
            style={styles.input}
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
            required
          />
          <input
            type="password"
            placeholder={ui.password}
            className="login-input"
            style={styles.input}
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
            required
          />
          {error && (
            <div style={{
              color: "red",
              marginBottom: 10,
              marginTop: -10,
              width: "100%",
              textAlign: "center"
            }}>
              {error}
            </div>
          )}
          <button className="login-btn" style={styles.languageselectBtn} type="submit">
            {ui.languageselect}
          </button>
          <button
            type="button"
            style={styles.forgot}
            onClick={() => navigate("/security-questions")}
          >
            {ui.forgot}
          </button>
          <div style={styles.divider}></div>
          <button
            className="login-btn"
            type="button"
            style={styles.newAccount}
            onClick={() => navigate("/register")}
          >
            {ui.createAccount}
          </button>
        </form>
      </div>
      <div style={styles.pageLink}></div>
    </div>
  );
}
