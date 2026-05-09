import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

// Style reused and tweaked from your Home page
const styles = {
  bg: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    background: "#6B8E23",
    zIndex: -1
  },
  topRight: {
    position: "absolute",
    top: 10,
    right: 30,
    display: "flex",
    gap: 22,
    zIndex: 10
  },
  backBtn: {
    background: "#fff", color: "#000",
    border: "none", padding: "7px 19px",
    borderRadius: "100px", fontWeight: 600, cursor: "pointer", fontSize: "1rem",
    boxShadow: "0 1px 8px rgba(0,0,0,0.10)"
  },
  logoutBtn: {
    background: "#ff4141",
    color: "#fff",
    border: "none",
    padding: "9px 28px",
    borderRadius: "100px",
    fontWeight: 600,
    cursor: "pointer",
    fontSize: "1rem",
    boxShadow: "0 1px 8px rgba(0,0,0,0.10)"
  },
  card: {
    margin: "0 auto",
    marginTop: 54,
    marginBottom: 22,
    background: "rgba(255,255,255,0.98)",
    borderRadius: 28,
    boxShadow: "0 8px 36px rgba(34,197,94,0.11)",
    maxWidth: 1100,
    width: "97vw",
    minHeight: 480,
    padding: "44px 52px 34px 52px",
    overflowY: "auto",
    position: "relative"
  },
  title: {
    fontSize: "2.04rem",
    fontWeight: 700,
    color: "#3aa227ff",
    marginTop: 0,
    marginBottom: 10,
    textAlign: "center",
    letterSpacing: 1.1
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr 1fr",
    gap: "32px",
    justifyItems: "center",
    marginTop: 10
  },
  section: {
    background: "#fff",
    borderRadius: 18,
    boxShadow: "0 3px 14px rgba(0,0,0,0.07)",
    padding: "19px 11px 15px 11px",
    minWidth: 170,
    maxWidth: 200,
    textAlign: "center",
    cursor: "pointer",
    border: "2px solid #e7fae4",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    transition: "transform .11s, box-shadow .11s, border-color .11s",
  },
  sectionHover: {
    transform: "scale(1.045)",
    boxShadow: "0 12px 32px 0px rgba(29,205,44,0.10)",
    borderColor: "#3aa227ff",
  },
  cropImg: {
    width: "100px",
    height: "100px",
    objectFit: "cover",
    borderRadius: "11px",
    marginBottom: "12px",
    background: "#e6f6e7"
  },
  subtitle: {
    fontWeight: 700,
    color: "#000",
    fontSize: "1.35rem",
    background: "transparent",
    marginBottom: 13,
    marginLeft: 2,
    textAlign: "center",
    letterSpacing: 1.1
  },
  cropTitle: {
    fontWeight: "700",
    color: "#05953a",
    fontSize: "1.21rem",
    letterSpacing: ".5px",
    marginBottom: 0
  }
};

// All crop data stays the same
const crops = [
  { name: "Rice", img: "/images/croplogo/rice.jpg", route: "/ricedisease" },
  { name: "Pearl Millet (Cumbu)", img: "/images/croplogo/pearmillet.jpg", route: "/pearlmilletdisease" },
  { name: "Finger Millet (Ragi)", img: "/images/croplogo/finger-millet.jpg", route: "/fingermilletdisease" },
  { name: "Maize", img: "/images/croplogo/maizeq.jpg", route: "/maizedisease" },
  { name: "Pulses", img: "/images/croplogo/pulses.jpg", route: "/pulsesdisease" },
  { name: "Cotton", img: "/images/croplogo/cotton.jpg", route: "/cottondisease" },
  { name: "Sugarcane", img: "/images/croplogo/sugar.jpg", route: "/sugarcanedisease" },
  { name: "Oilseeds", img: "/images/croplogo/oil.jpg", route: "/oilseedsdisease" },
  { name: "Banana", img: "/images/croplogo/banana1.jpg", route: "/bananadisease" },
  { name: "Apple", img: "/images/croplogo/apple.jpg", route: "/appledisease" },
  { name: "Orange", img: "/images/croplogo/orange.jpg", route: "/orangedisease" },
  { name: "Guava", img: "/images/croplogo/guava.jpg", route: "/guavadisease" },
  { name: "Pomogranate", img: "/images/croplogo/pomo.jpg", route: "/pomagranate-disease" },
  { name: "Lemon", img: "/images/croplogo/lemon.jpg", route: "/lemondisease" },
  { name: "Mango", img: "/images/croplogo/mango.jpg", route: "/mangodisease" },
  { name: "Potato", img: "/images/croplogo/potato.jpg", route: "/potatodisease" },
  { name: "Tomato", img: "/images/croplogo/tomato.jpg", route: "/tomatodisease" },
  { name: "Watermelon", img: "/images/croplogo/water.jpg", route: "/watermelondisease" },
  { name: "Strawberry", img: "/images/croplogo/berry.jpg", route: "/Strawberrydisease" },
  { name: "Grapes", img: "/images/croplogo/grapes.jpg", route: "/grapesdisease" }
];

function Section({ img, title, onClick }) {
  const [hover, setHover] = React.useState(false);
  return (
    <div
      style={{ ...styles.section, ...(hover ? styles.sectionHover : {}) }}
      onClick={onClick}
      tabIndex={0}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onKeyPress={e => { if (e.key === "Enter") onClick(); }}
    >
      <img src={img} alt={title} style={styles.cropImg} />
      <div style={styles.cropTitle}>{title}</div>
    </div>
  );
}

export default function DiseasesDiagnosis({ onLogout }) {
  const navigate = useNavigate();
  const { translate } = useLanguage();

  const [pageTitle, setPageTitle] = useState("Crop Diseases and Diagnosis");
  const [subtitle, setSubtitle] = useState("Select the crop");
  const [translatedCrops, setTranslatedCrops] = useState(crops);

  useEffect(() => {
    async function handleTranslations() {
      setPageTitle(await translate("Crop Diseases and Diagnosis"));
      setSubtitle(await translate("Select the crop"));
      const tcrops = await Promise.all(
        crops.map(async crop => ({
          ...crop,
          name: await translate(crop.name)
        }))
      );
      setTranslatedCrops(tcrops);
    }
    handleTranslations();
  }, [translate]);

  // Pass translated names to crop cards
  return (
    <>
      <div style={styles.bg} />
      <div style={styles.topRight}>
        <button style={styles.backBtn} onClick={() => navigate("/home")}>
          <span role="img" aria-label="back">🔙</span> Back
        </button>
      </div>
      <div style={styles.card}>
        <div style={styles.title}>{pageTitle}</div>
        <div style={styles.subtitle}>{subtitle}</div>
        <div style={styles.grid}>
          {translatedCrops.map((crop) =>
            <Section
              key={crop.route}
              img={crop.img}
              title={crop.name}
              onClick={() => navigate(crop.route)}
            />
          )}
        </div>
      </div>
    </>
  );
}
