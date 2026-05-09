import React from "react";
import { useLanguage } from "../context/LanguageContext";
import { useNavigate } from "react-router-dom";

// ORDERED LANGUAGES incl. Malayalam
const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "ta", label: "Tamil" },
  { code: "ml", label: "Malayalam" },
  { code: "hi", label: "Hindi" },
  { code: "kn", label: "Kannada" },
  { code: "te", label: "Telugu" }
];

export default function LanguageSelect() {
  const { setLanguage } = useLanguage();
  const navigate = useNavigate();

  const handleSelect = (code) => {
    setLanguage(code);
    navigate("/Login");
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#3aa227ff",
      display: "flex",
      alignItems: "center",
      justifyContent: "center"
    }}>
      <div style={{
        width: "100%",
        maxWidth: 600,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "42px 16px 0 16px"
      }}>
        {/* Logo - adjust src as needed */}
        <img
        src="/images/applogo.png"
        alt="Smart Uzhavan Logo"
        style={{
        width: 130, height: 130,
        marginBottom: 10, borderRadius: "35%"
  }}
/>

       
        <h1 style={{
          color: "#fff", fontSize: "2.3rem", fontWeight: 700, letterSpacing: 2,
          margin: 0, textAlign: "center"
        }}>
          SMART UZHAVAN
        </h1>
        <div style={{
          color: "#000000ff", fontSize: "1.19rem", fontWeight: 500,
          margin: "5px 0 5px 0", textAlign: "center"
        }}>
          AI-BASED CROP DISEASE PRECTION AND MANAGEMENT SYSTEM
        </div>
        <h2 style={{ color: "#fff", fontWeight: 700, marginBottom: 10, textAlign: "center", marginTop: "6px" }}>
          Select Language
        </h2>
        <div style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center"
        }}>
          {LANGUAGES.map(lang => (
            <button
              key={lang.code}
              style={{
                width: "70%",
                margin: "8px 0",
                padding: "13px 30px",
                borderRadius: 15,
                fontSize: "1.17rem",
                background: "#fff",
                color: "#3aa227",
                border: "none",
                fontWeight: 600,
                cursor: "pointer",
                boxShadow: "0 2px 18px rgba(60,60,60,0.05)"
              }}
              onClick={() => handleSelect(lang.code)}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
