import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

const styles = {
  bg: {
    position: "fixed",
    top: 0, left: 0,
    width: "100vw", height: "100vh",
    background: "#6B8E23",
    zIndex: -1
  },
  topRight: {
    position: "absolute",
    top: 10, right: 60,
    display: "flex", gap: 22,
    zIndex: 10
  },
  profileBtn: {
    background: "#4848ee", color: "#fff",
    border: "none", padding: "9px 26px",
    borderRadius: "100px", fontWeight: 600, cursor: "pointer", fontSize: "1rem",
    boxShadow: "0 1px 8px rgba(0,0,0,0.10)"
  },
  backBtn: {
    background: "#ffffffff", color: "#000000ff",
    border: "none", padding: "7px 19px",
    borderRadius: "100px", fontWeight: 600, cursor: "pointer", fontSize: "1rem",
    boxShadow: "0 1px 8px rgba(0,0,0,0.10)"
  },
  logoutBtn: {
    background: "#ff4141", color: "#fff",
    border: "none", padding: "9px 28px",
    borderRadius: "100px", fontWeight: 600, cursor: "pointer", fontSize: "1rem",
    boxShadow: "0 1px 8px rgba(0,0,0,0.10)"
  },
  card: {
    margin: "0 auto", marginTop: 54, marginBottom: 22,
    background: "rgba(255,255,255,0.98)", borderRadius: 28,
    boxShadow: "0 8px 36px rgba(34,197,94,0.11)",
    maxWidth: 1350, width: "97vw", minHeight: 480,
    padding: "44px 32px 34px 32px", overflowX: "auto", position: "relative"
  },
  title: {
    fontSize: "2.04rem", fontWeight: 700,
    color: "#6B8E23", marginTop: 0, marginBottom: 30,
    textAlign: "center", letterSpacing: 1.1
  },
  table: {
    width: "110%", borderCollapse: "collapse", background: "#fff"
  },
  th: {
    background: "#eaffec", color: "#6B8E23",
    fontWeight: 700, border: "1.1px solid #cdeeee",
    padding: "13px 10px", fontSize: "1rem"
  },
  td: {
    border: "1.1px solid #eef7ea", padding: "12px 10px",
    verticalAlign: "top", fontSize: "0.97rem"
  },
  sn: { fontWeight: 600, color: "#6B8E23", textAlign: "center" },
  img: {
    width: "100px", height: "100px", objectFit: "cover", borderRadius: "10px",
    border: "1px solid #e3eaf3", background: "#ebfff6"
  }
};


const diseases = [
  {
    name: "Blast",
    img: "images/cropdiseases/fingermillet/blast.jpg",
    organism: "Pyricularia grisea",
    symptoms: [
      "Affects plants from seedling to maturity stage.",
      "Spindle-shaped spots with brown margins and grey centres appear on leaves.",
      "Nodes on stems turn black and weaken, causing breakage.",
      "Earheads show black discolouration on neck or rachis, leading to poor grain filling."
    ],
    treatment: [
      "Edifenphos @ 500 ml/ha.",
      "Carbendazim @ 500 g/ha.",
      "Iprobenphos (IBP) @ 500 ml/ha.",
      "Aureofungin sol 100 ppm at 50% earhead emergence, followed by Mancozeb 1 kg/ha or Pseudomonas fluorescens @ 0.2%."
    ],
    how: [
      "Apply fungicide at the first appearance of blast symptoms.",
      "Repeat two sprays during flowering at 15-day intervals for neck and finger infections.",
      "Use resistant or healthy seed and ensure proper spacing with balanced fertilizer application."
    ]
  },
  {
    name: "Seedling Blight / Leaf Spot",
    img: "images/cropdiseases/fingermillet/leafspot.jpg",
    organism: "Helminthosporium nodulosum",
    symptoms: [
      "Small oval or elongated brown spots appear on leaves, which later enlarge and merge.",
      "Lesions can spread to culm, sheath, neck, and panicle areas."
    ],
    treatment: [
      "Seed treatment: Thiram 4 g/kg or Captan 4 g/kg or Carbendazim 2 g/kg or Pseudomonas fluorescens 10 g/kg."
    ],
    how: [
      "Treat seed before sowing to prevent early infection.",
      "Maintain good field sanitation and proper plant spacing to reduce humidity and spread."
    ]
  },
  {
    name: "Mosaic / Mottle Streak",
    img: "images/cropdiseases/fingermillet/mosaic.jpg",
    organism: "Finger Millet Mosaic Virus / Finger Millet Mottle Streak Virus",
    symptoms: [
      "Leaves display yellow or light green chlorotic streaks.",
      "Infected plants become pale, stunted, and produce small, ill-filled earheads.",
      "The disease is transmitted by jassid (leafhopper) vectors."
    ],
    treatment: [
      "Insecticides: Monocrotophos 36 WSC @ 700 ml/ha or Methyl demeton 25 EC @ 500 ml/ha."
    ],
    how: [
      "Remove and destroy infected plants early to prevent spread.",
      "Spray insecticides at the first symptom appearance, repeating twice at 20-day intervals to control vectors.",
      "Keep the field free from weeds and alternate hosts."
    ]
  }
];


export default function FingerMilletDisease({ onLogout }) {
  const navigate = useNavigate();
  const { translate } = useLanguage();

    
    // Table headers
    const [headers, setHeaders] = useState({
      sn: "S.no",
      diseaseName: "Disease Name",
      diseasePhoto: "Disease Photo",
      organism: "Causal Organism",
      symptoms: "Symptoms",
      treatment: "Treatment",
      howToTreat: "How to Treat"
    });
  
    const [pageTitle, setPageTitle] = useState("Fingermillet Diseases (Ragi)");
    const [translatedDiseases, setTranslatedDiseases] = useState(diseases);
  
    useEffect(() => {
      async function handleTranslations() {
        setHeaders({
          sn: await translate("S.no"),
          diseaseName: await translate("Disease Name"),
          diseasePhoto: await translate("Disease Photo"),
          organism: await translate("Causal Organism"),
          symptoms: await translate("Symptoms"),
          treatment: await translate("Treatment"),
          howToTreat: await translate("How to Treat")
        });
        setPageTitle(await translate("Fingermillet Diseases (Ragi)"));
        const mapped = await Promise.all(
          diseases.map(async d => ({
            ...d,
            name: await translate(d.name),
            organism: await translate(d.organism),
            symptoms: await Promise.all(d.symptoms.map(s => translate(s))),
            treatment: await Promise.all(d.treatment.map(t => translate(t))),
            how: await Promise.all(d.how.map(h => translate(h)))
          }))
        );
        setTranslatedDiseases(mapped);
      }
      handleTranslations();
    }, [translate]);
  
    return (
      <>
        <div style={styles.bg} />
        <div style={styles.topRight}>
          <button style={styles.backBtn} onClick={() => navigate("/diseases-diagnosis")}>
            <span role="img" aria-label="back">🔙</span> Back
          </button>
        </div>
        <div style={styles.card}>
          <div style={styles.title}>{pageTitle}</div>
          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>{headers.sn}</th>
                  <th style={styles.th}>{headers.diseaseName}</th>
                  <th style={styles.th}>{headers.diseasePhoto}</th>
                  <th style={styles.th}>{headers.organism}</th>
                  <th style={styles.th}>{headers.symptoms}</th>
                  <th style={styles.th}>{headers.treatment}</th>
                  <th style={styles.th}>{headers.howToTreat}</th>
                </tr>
              </thead>
              <tbody>
                {translatedDiseases.map((d, i) => (
                  <tr key={d.name}>
                    <td style={{ ...styles.td, ...styles.sn }}>{i + 1}</td>
                    <td style={styles.td}>{d.name}</td>
                    <td style={styles.td}><img src={d.img} alt={d.name} style={styles.img} /></td>
                    <td style={styles.td}>{d.organism}</td>
                    <td style={styles.td}>
                      <ul>
                        {d.symptoms.map((item, idx) => <li key={idx}>{item}</li>)}
                      </ul>
                    </td>
                    <td style={styles.td}>
                      <ul>
                        {d.treatment.map((item, idx) => <li key={idx}>{item}</li>)}
                      </ul>
                    </td>
                    <td style={styles.td}>
                      <ul>
                        {d.how.map((item, idx) => <li key={idx}>{item}</li>)}
                      </ul>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </>
    );
  }
  