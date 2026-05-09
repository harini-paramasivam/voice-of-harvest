import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

const styles = {
  bg: {
    minHeight: "100vh",
    minWidth: "100vw",
    background: "#6B8E23",
    position: "fixed",
    top: 0,
    left: 0,
    zIndex: -1,
  },
  topRight: {
    position: "fixed",
    top: 22,
    right: 44,
    display: "flex",
    gap: "18px",
    zIndex: 10
  },
  logoutBtn: {
    background: "#fff",
    color: "#b01e1e",
    border: "none",
    padding: "7px 14px",
    borderRadius: "100px",
    fontWeight: 600,
    cursor: "pointer",
    fontSize: "0.95rem",
    boxShadow: "0 1px 8px rgba(0,0,0,0.06)"
  },
  backBtn: {
    background: "#fff",
    color: "#000",
    border: "none",
    padding: "7px 19px",
    borderRadius: "100px",
    fontWeight: 600,
    cursor: "pointer",
    fontSize: "1rem",
    boxShadow: "0 1px 8px rgba(0,0,0,0.10)"
  },
  pageWrapper: {
    position: "fixed",
    width: "100vw",
    height: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden"
  },
  card: {
    background: "rgba(255,255,255,0.97)",
    borderRadius: 22,
    boxShadow: "0 6px 32px rgba(0,0,0,0.12)",
    padding: "35px 35px 32px 35px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    minWidth: 388,
    maxWidth: 435,
  },
  title: {
    fontSize: "1.8rem",
    fontWeight: 700,
    color: "#6B8E23",
    margin: "0 0 24px 0",
    textAlign: "center",
    letterSpacing: 1,
  },
  sub: {
    fontSize: "1.15rem",
    marginBottom: 18,
    color: "#6B8E23",
    fontWeight: 500,
    textAlign: "center",
  },
  valuesList: {
    width: "100%",
    margin: "10px 0 30px 0",
    background: "#eef4dd",
    borderRadius: 9,
    padding: "13px 17px",
    fontSize: "1.08rem",
    lineHeight: 1.77,
    color: "#3d4f1f",
    boxShadow: "0 2px 6px rgba(0,0,0,.09)",
  },
  btnRow: {
    display: "flex",
    flexDirection: "row",
    gap: 25,
    marginTop: 14,
  },
  yesBtn: {
    background: "#6B8E23",
    color: "#fff",
    border: "none",
    padding: "13px 30px",
    borderRadius: "100px",
    fontWeight: 700,
    fontSize: "1.08rem",
    cursor: "pointer",
    boxShadow: "0 1px 7px rgba(0,0,0,0.06)",
    transition: "background .13s",
  },
  noBtn: {
    background: "#eeeeee",
    color: "#6B8E23",
    border: "1.5px solid #6B8E23",
    padding: "13px 30px",
    borderRadius: "100px",
    fontWeight: 700,
    fontSize: "1.08rem",
    cursor: "pointer",
    boxShadow: "0 1px 7px rgba(0,0,0,.07)",
    transition: "background .13s",
  }
};

export default function CropSuggestion({ onLogout }) {
  const navigate = useNavigate();
  const { translate } = useLanguage();

  const [ui, setUi] = useState({
    title: "Crop Suggestion Assistant",
    sub: "Do you know the following soil and weather values?",
    yes: "Yes",
    no: "No",
    values: [
      "N – Nitrogen content in soil",
      "P – Phosphorous content in soil",
      "K – Potassium content in soil",
      "pH – Soil pH value",
      "Temperature – in °C",
      "Humidity – in %",
      "Rainfall – in mm"
    ],
    back: "Back",
    logout: "Logout"
  });

  useEffect(() => {
    async function getTranslations() {
      try {
        setUi({
          title: await translate("Crop Suggestion Assistant"),
          sub: await translate("Do you know the following soil and weather values?"),
          yes: await translate("Yes"),
          no: await translate("No"),
          values: await Promise.all([
            translate("N – Nitrogen content in soil"),
            translate("P – Phosphorous content in soil"),
            translate("K – Potassium content in soil"),
            translate("pH – Soil pH value"),
            translate("Temperature – in °C"),
            translate("Humidity – in %"),
            translate("Rainfall – in mm")
          ]),
          back: await translate("Back"),
          logout: await translate("Logout")
        });
      } catch (e) {}
    }
    getTranslations();
  }, [translate]);

  return (
    <>
      <div style={styles.bg}></div>

      <div style={styles.topRight}>
        <button
          style={styles.backBtn}
          onClick={() => navigate("/home")}
          title={ui.back}
        >
          ⬅ {ui.back}
        </button>

        {typeof onLogout === "function" && (
          <button
            style={styles.logoutBtn}
            onClick={() => onLogout()}
            title={ui.logout}
            aria-label={ui.logout}
          >
            {ui.logout}
          </button>
        )}
      </div>

      <div style={styles.pageWrapper}>
        <div style={styles.card}>
          <div style={styles.title}>{ui.title}</div>
          <div style={styles.sub}>{ui.sub}</div>

          <div style={styles.valuesList}>
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              {ui.values.map((v, i) => (
                <li key={i} style={{ marginBottom: 8 }}>{v}</li>
              ))}
            </ul>
          </div>

          <div style={styles.btnRow}>
            <button
              style={styles.yesBtn}
              onClick={() => navigate("/crop-suggestion-by-values")}
            >
              {ui.yes}
            </button>

            <button
              style={styles.noBtn}
              onClick={() => navigate("/crop-suggestion-by-soil")}
            >
              {ui.no}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
