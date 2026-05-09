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
  top: 10,          // distance from top
  right: 20,        // move to right edge
  zIndex: 10,
  display: "flex",
  justifyContent: "flex-end",
  transition: "opacity 0.3s ease",
}
,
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
    name: "Downy Mildew / Green Ear",
    img: "images/cropdiseases/pearlmillet/downymildew.jpg",
    organism: "Sclerospora graminicola",
    symptoms: [
      "White downy patches on the lower leaf surface; later the entire lamina turns yellow.",
      "In advanced stage, earheads are transformed into leafy green structures partially or fully.",
      "Two stages occur: Downy mildew and green ear stages.",
      "Oospores serve as the primary inoculum."
    ],
    treatment: [
      "Seed treatment: Metalaxyl @ 6 g/kg or Thiram @ 2 g/kg of seed.",
      "Spray: Metalaxyl + Mancozeb @ 500 g/ha or Mancozeb @ 1 kg/ha.",
      "Use resistant varieties such as CO7, WCC 75, CO(Cu)9, and TNAU Cumbu Hybrid CO9."
    ],
    how: [
      "Use disease-free and resistant seed.",
      "Transplant healthy seedlings; remove infected ones up to 45 days after sowing.",
      "Spray fungicides at 15-day intervals when symptoms appear."
    ]
  },
  {
    name: "Rust",
    img: "images/cropdiseases/pearlmillet/rust.jpg",
    organism: "Puccinia penniseti",
    symptoms: [
      "Brownish-yellow pustules appear on both sides of the leaf surface.",
      "In advanced stages, black teliospores develop on leaves and sheath.",
      "Brinjal and other Solanum species act as alternate hosts."
    ],
    treatment: [
      "Spray: Wettable sulphur @ 2.5 kg/ha or Mancozeb @ 1 kg/ha."
    ],
    how: [
      "Apply fungicide at the first sign of rust.",
      "Repeat the spray after 10 days if necessary.",
      "Avoid sowing pearl millet near brinjal crops."
    ]
  },
  {
    name: "Smut",
    img: "images/cropdiseases/pearlmillet/smut.jpg",
    organism: "Tolyposporium penicillariae",
    symptoms: [
      "Some grains in the earhead are replaced by green-to-black sori (spore balls).",
      "Sori are larger than normal grains and enclose black spore masses."
    ],
    treatment: [
      "Cultural: Practice crop rotation and use clean seed."
    ],
    how: [
      "Remove and destroy infected earheads before harvest.",
      "Avoid continuous cropping of pearl millet in the same field."
    ]
  },
  {
    name: "Ergot / Sugary Disease",
    img: "images/cropdiseases/pearlmillet/ergot.jpg",
    organism: "Claviceps fusiformis",
    symptoms: [
      "Pinkish sticky fluid (honeydew) oozes from infected spikelets.",
      "Spikelets become black and sticky; dark patches form on earheads.",
      "Grain formation is inhibited; ovaries replaced by black sclerotia."
    ],
    treatment: [
      "Seed cleaning: Floatation in salt water to remove ergot sclerotia.",
      "Spray: Carbendazim 500 g/ha or Mancozeb 1 kg/ha."
    ],
    how: [
      "Spray fungicides twice — first at 5–10% flowering and again at 50% flowering.",
      "Remove infected panicles early to reduce inoculum spread."
    ]
  },
  
];


export default function PearlMilletDisease({ onLogout }) {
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
  
    const [pageTitle, setPageTitle] = useState("Pearlmillet Diseases (Kambu)");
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
        setPageTitle(await translate("Pearlmillet Diseases (Kambu)"));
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
  