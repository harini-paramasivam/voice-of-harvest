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
  // 🌾 REDGRAM (Pigeonpea)
  {
    name: "Wilt (Redgram)",
    img: "images/cropdiseases/pulses/redgram_wilt.jpg",
    organism: "Fusarium oxysporum f.sp. udum",
    symptoms: [
      "Yellowing and drooping of leaves followed by plant death.",
      "Vascular tissues inside the stem show black or dark-brown streaks.",
      "When split, stem base shows dark ring."
    ],
    treatment: [
      "Seed treatment: Trichoderma viride or Pseudomonas fluorescens @ 4 g/kg of seed.",
      "Soil application: P. fluorescens @ 2.5 kg/ha mixed with 50 kg FYM."
    ],
    how: [
      "Treat seeds before sowing.",
      "Apply biocontrol agents to soil before planting.",
      "Follow crop rotation; avoid redgram monocropping."
    ]
  },
  {
    name: "Powdery Mildew (Redgram)",
    img: "images/cropdiseases/pulses/redgram_powderymildew.jpg",
    organism: "Leveillula taurica",
    symptoms: [
      "White powdery patches appear on both leaf surfaces.",
      "Infected leaves turn yellow, curl, and fall off prematurely."
    ],
    treatment: [
      "Wettable Sulphur @ 2 g/litre or Carbendazim @ 1 g/litre."
    ],
    how: [
      "Spray at first appearance of the disease.",
      "Repeat the spray after 10–15 days if necessary."
    ]
  },
  {
    name: "Leaf Spot (Redgram)",
    img: "images/cropdiseases/pulses/redgram_leafspot.jpg",
    organism: "Cercospora indica",
    symptoms: [
      "Small circular brown lesions with yellow halo on leaves.",
      "Severe infection causes defoliation."
    ],
    treatment: [
      "Mancozeb @ 2 g/litre or Carbendazim @ 1 g/litre."
    ],
    how: [
      "Spray twice at 15-day intervals at symptom onset."
    ]
  },
  {
    name: "Sterility Mosaic Disease (SMD)",
    img: "images/cropdiseases/pulses/redgram_smd.jpg",
    organism: "Pigeonpea Sterility Mosaic Virus",
    symptoms: [
      "Plants remain green and bushy with small pale leaves.",
      "Complete sterility occurs with no pod formation.",
      "Transmitted by eriophyid mite (Aceria cajani)."
    ],
    treatment: [
      "Chemical: Fenazaquin 1 ml/litre or Dicofol 2 ml/litre."
    ],
    how: [
      "Spray at 45 and 60 days after sowing to manage mite vector.",
      "Rogue and destroy infected plants early."
    ]
  },

  // 🌾 BENGALGRAM (Chickpea)
  {
    name: "Blight (Chickpea)",
    img: "images/cropdiseases/pulses/chickpea_blight.jpg",
    organism: "Ascochyta rabiei",
    symptoms: [
      "Brown circular spots with dark margins appear on leaves, stems, and pods.",
      "Tiny black pycnidia visible on lesions; leads to drying of plants."
    ],
    treatment: [
      "Seed treatment: Trichoderma viride or Pseudomonas fluorescens @ 4 g/kg or Carbendazim @ 2 g/kg.",
      "Spray: Chlorothalonil @ 1 kg/ha or Carbendazim @ 500 g/ha."
    ],
    how: [
      "Treat seeds before sowing.",
      "Spray fungicide at first disease appearance.",
      "Remove infected debris and avoid repeated cropping."
    ]
  },
  {
    name: "Rust (Chickpea)",
    img: "images/cropdiseases/pulses/chickpea_rust.jpg",
    organism: "Uromyces ciceris-arietini",
    symptoms: [
      "Orange pustules (uredosori) develop on leaves and stems, turning black later.",
      "Causes premature defoliation and poor pod filling."
    ],
    treatment: [
      "Mancozeb @ 2 g/litre or Wettable Sulphur @ 2 g/litre."
    ],
    how: [
      "Spray at first sign of rust and repeat every 15 days if needed."
    ]
  },
  {
    name: "Wilt (Chickpea)",
    img: "images/cropdiseases/pulses/chickpea_wilt.jpg",
    organism: "Fusarium oxysporum f.sp. ciceris",
    symptoms: [
      "Leaves yellow and dry from the bottom upward.",
      "Brown discolouration occurs in stem and tap root."
    ],
    treatment: [
      "Seed treatment: Trichoderma viride or Pseudomonas fluorescens @ 4 g/kg of seed."
    ],
    how: [
      "Treat seed before sowing.",
      "Avoid monocropping and enhance soil organic matter."
    ]
  },

  // 🌾 BLACKGRAM & GREENGRAM
  {
    name: "Root Rot (Blackgram & Greengram)",
    img: "images/cropdiseases/pulses/rootrot.jpg",
    organism: "Rhizoctonia bataticola",
    symptoms: [
      "Leaves yellow and dry prematurely.",
      "Roots turn black, decayed, and plants wilt."
    ],
    treatment: [
      "Seed treatment: Trichoderma viride @ 4 g/kg or Pseudomonas fluorescens @ 10 g/kg.",
      "Soil application: P. fluorescens or T. viride @ 2.5 kg/ha with FYM."
    ],
    how: [
      "Treat seeds before sowing and mix bioagents with soil before planting."
    ]
  },
  {
    name: "Powdery Mildew (Blackgram & Greengram)",
    img: "images/cropdiseases/pulses/powderymildew.jpg",
    organism: "Erysiphe polygoni",
    symptoms: [
      "White powdery growth on both sides of leaves, stems, and pods.",
      "Leads to yellowing and drying of leaves."
    ],
    treatment: [
      "Wettable Sulphur @ 2 g/litre or Carbendazim @ 1 g/litre."
    ],
    how: [
      "Spray on first appearance.",
      "Repeat spray after 10–15 days if required."
    ]
  },
  {
    name: "Leaf Spot (Blackgram & Greengram)",
    img: "images/cropdiseases/pulses/leafspot.jpg",
    organism: "Cercospora canescens",
    symptoms: [
      "Brown circular or irregular spots with yellow border on leaves.",
      "Spots coalesce into large necrotic patches causing leaf drop."
    ],
    treatment: [
      "Mancozeb @ 2 g/litre or Carbendazim @ 1 g/litre."
    ],
    how: [
      "Spray twice at 15-day intervals after noticing symptoms."
    ]
  },
  {
    name: "Rust (Blackgram & Greengram)",
    img: "images/cropdiseases/pulses/rust.jpg",
    organism: "Uromyces phaseoli typica",
    symptoms: [
      "Small, round, reddish-brown pustules on leaves and pods.",
      "Leads to drying and defoliation of leaves."
    ],
    treatment: [
      "Wettable Sulphur @ 2 g/litre."
    ],
    how: [
      "Spray twice at 10-day intervals after first appearance."
    ]
  },
  {
    name: "Yellow Mosaic Virus (YMV)",
    img: "images/cropdiseases/pulses/ymv.jpg",
    organism: "Mungbean Yellow Mosaic Virus (MYMV)",
    symptoms: [
      "Yellow patches appear on leaves, which enlarge and cover the entire leaf area.",
      "Plants become stunted with reduced pod formation.",
      "Transmitted by whitefly (Bemisia tabaci)."
    ],
    treatment: [
      "Resistant varieties: VBN 4, VBN 6, and VBN 7.",
      "Insecticides: Imidacloprid 17.8 SL @ 100 ml/ha or Dimethoate 30 EC @ 500 ml/ha."
    ],
    how: [
      "Rogue infected plants early.",
      "Use yellow sticky traps in the field.",
      "Spray insecticides at 20 and 40 DAS to manage vector population."
    ]
  },
  {
    name: "Leaf Crinkle (Urdbean)",
    img: "images/cropdiseases/pulses/leafcrinkle.jpg",
    organism: "Urdbean Leaf Crinkle Virus (ULCV)",
    symptoms: [
      "Leaves become enlarged, twisted, thick, and leathery.",
      "Flowers malformed and yield reduced due to poor pod set."
    ],
    treatment: [
      "Cultural practices: Early removal of infected plants and vector control."
    ],
    how: [
      "Use virus-free seeds and resistant varieties.",
      "Spray Dimethoate or Imidacloprid to control vectors."
    ]
  }
];


export default function PulsesDisease({ onLogout }) {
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
  
    const [pageTitle, setPageTitle] = useState("Pulses Diseases");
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
        setPageTitle(await translate("Pulses Diseases"));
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
  