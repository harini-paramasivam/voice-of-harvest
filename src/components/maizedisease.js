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
  top: 5,          // distance from top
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
    name: "Downy Mildew / Crazy Top",
    img: "images/cropdiseases/maize/downymildew.jpg",
    organism: "Peronosclerospora sorghi",
    symptoms: [
      "Chlorotic streaks appear on leaves; white fungal growth seen on both surfaces.",
      "Infected plants become stunted and bushy as internodes shorten.",
      "Tassel shows leafy growth and proliferation of axillary buds."
    ],
    treatment: [
      "Seed treatment: Metalaxyl @ 3 g/kg of seed.",
      "Fungicide spray: Metalaxyl + Mancozeb @ 1 kg/ha or Mancozeb @ 1 kg/ha at 20 days after sowing.",
      "Resistant variety: TNAU Maize Hybrid CO-6."
    ],
    how: [
      "Use resistant variety and disease-free seed.",
      "Rogue out infected plants as soon as symptoms are observed.",
      "Spray recommended fungicide at 20 days after sowing."
    ]
  },
  {
    name: "Rust",
    img: "images/cropdiseases/maize/rust.jpg",
    organism: "Puccinia sorghi",
    symptoms: [
      "Brown pustules (uredosori) appear on both upper and lower leaf surfaces.",
      "Severe infection causes premature leaf drying.",
      "Alternate host: Oxalis corniculata."
    ],
    treatment: [
      "Fungicide: Mancozeb @ 2–4 g/litre of water."
    ],
    how: [
      "Spray at the first appearance of pustules; repeat every 10 days if needed.",
      "Remove infected debris and manage field humidity."
    ]
  },
  {
    name: "Leaf Blight",
    img: "images/cropdiseases/maize/leafblight.jpg",
    organism: "Exserohilum turcicum and Helminthosporium maydis",
    symptoms: [
      "Turcicum Leaf Blight: Oval water-soaked cigar-shaped tan lesions (3–15 cm long); severe infection may cause leaf blight.",
      "Maydis Leaf Blight: Small yellowish spots that enlarge into straw-coloured lesions with reddish-brown margins."
    ],
    treatment: [
      "Fungicides: Mancozeb or Zineb @ 2–4 g/litre of water."
    ],
    how: [
      "Spray fungicide when symptoms first appear.",
      "Repeat applications at 10-day intervals during wet conditions.",
      "Use treated seed and follow proper crop rotation practices."
    ]
  },
  {
    name: "Charcoal Rot / Post-Flowering Stalk Rot (PFSR)",
    img: "images/cropdiseases/maize/charcoalrot.jpg",
    organism: "Macrophomina phaseolina",
    symptoms: [
      "Disease appears after flowering stage.",
      "Greyish streaks develop on the stalk; pith becomes shredded with numerous black sclerotia.",
      "Plants break easily at the crown region.",
      "Roots rot and turn dark."
    ],
    treatment: [
      "Apply bioagents: Pseudomonas fluorescens or Trichoderma viride @ 2.5 kg/ha mixed with 50 kg FYM or sand at 30 DAS.",
      "In endemic zones: Apply Potash @ 80 kg/ha."
    ],
    how: [
      "Follow proper crop rotation to avoid buildup of inoculum.",
      "Prevent both water and nutrient stress, especially around flowering.",
      "Incorporate biocontrol agents into the soil during early growth stages."
    ]
  },
  {
    name: "Bacterial Stalk Rot",
    img: "images/cropdiseases/maize/bacterialstalkrot.jpg",
    organism: "Erwinia dissolvens",
    symptoms: [
      "Basal internodes turn soft and water-soaked, emitting a sweet fermenting smell.",
      "Leaves wilt and the plant topples over.",
      "Ears fail to develop completely."
    ],
    treatment: [
      "Cultural control: Maintain proper drainage; avoid over-irrigation and mechanical injury."
    ],
    how: [
      "Use only healthy, treated seeds.",
      "Avoid overuse of nitrogen and ensure proper field sanitation.",
      "Destroy infected crop residues and rotate with non-host crops."
    ]
  }
];


export default function MaizeDisease({ onLogout }) {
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
  
    const [pageTitle, setPageTitle] = useState("Maize Diseases");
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
        setPageTitle(await translate("Maize Diseases"));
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
  