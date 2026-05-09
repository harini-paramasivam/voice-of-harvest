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
    name: "Fusarium Wilt",
    img: "images/cropdiseases/cotton/fusariumwilt.jpg",
    organism: "Fusarium oxysporum f.sp. vasinfectum",
    symptoms: [
      "Yellowing of lower leaves; drooping and defoliation.",
      "Dark brown discolouration of vascular tissues.",
      "Wilting of the entire plant in field patches."
    ],
    treatment: [
      "Seed treatment: Carboxin or Carbendazim @ 2 g/kg.",
      "Soil application: Trichoderma viride or Pseudomonas fluorescens @ 2.5 kg/ha + 50 kg FYM."
    ],
    how: [
      "Use disease-free seeds and resistant varieties.",
      "Practice crop rotation with non-host crops.",
      "Apply biocontrol agents to soil prior to sowing."
    ]
  },
  {
    name: "Verticillium Wilt",
    img: "images/cropdiseases/cotton/verticilliumwilt.jpg",
    organism: "Verticillium dahliae",
    symptoms: [
      "Yellowing in areas between leaf veins; leaf curl and premature defoliation.",
      "Dark streaks visible in xylem when stem is split.",
      "Symptoms are more common in cooler months."
    ],
    treatment: [
      "Soil application: Trichoderma viride or Pseudomonas fluorescens @ 2.5 kg/ha + FYM."
    ],
    how: [
      "Rotate crops regularly; avoid continuous cotton planting.",
      "Keep the field clean and free of infected debris."
    ]
  },
  {
    name: "Root Rot",
    img: "images/cropdiseases/cotton/rootrot.jpg",
    organism: "Rhizoctonia solani",
    symptoms: [
      "Sudden wilting of plants in patches.",
      "Taproots turn black and become rotten."
    ],
    treatment: [
      "Seed treatment: Carboxin or Carbendazim @ 2 g/kg.",
      "Soil application: P. fluorescens or T. viride @ 2.5 kg/ha + FYM."
    ],
    how: [
      "Ensure proper field drainage; do not over-irrigate."
    ]
  },
  {
    name: "Alternaria Leaf Blight",
    img: "images/cropdiseases/cotton/alternariablight.jpg",
    organism: "Alternaria macrospora",
    symptoms: [
      "Circular brown spots with concentric rings are visible on leaves.",
      "Severe cases lead to leaf drop and lowered yield."
    ],
    treatment: [
      "Mancozeb @ 1 kg/ha or Copper oxychloride @ 1.25 kg/ha."
    ],
    how: [
      "Apply fungicide twice at 15-day intervals after symptoms appear."
    ]
  },
  {
    name: "Myrothecium Leaf Spot",
    img: "images/cropdiseases/cotton/myrotheciumspot.jpg",
    organism: "Myrothecium roridum",
    symptoms: [
      "Irregular brownish lesions with green margins develop on leaves.",
      "Small black pycnidia appear at the lesion centers."
    ],
    treatment: [
      "Copper oxychloride @ 1.25 kg/ha."
    ],
    how: [
      "Spray at initial symptom appearance; repeat after 10 days if needed."
    ]
  },
  {
    name: "Areolate Mildew",
    img: "images/cropdiseases/cotton/areolatemildew.jpg",
    organism: "Ramularia areola",
    symptoms: [
      "Minute greyish-white spots appear on the underside of leaves.",
      "Yellow patches can be seen on the upper surface, causing early leaf fall."
    ],
    treatment: [
      "Wettable sulphur 2 g/litre or Mancozeb 2 g/litre."
    ],
    how: [
      "Spray at early stage of infection; repeat if high humidity persists."
    ]
  },
  {
    name: "Angular Leaf Spot / Black Arm",
    img: "images/cropdiseases/cotton/angularspot.jpg",
    organism: "Xanthomonas axonopodis pv. malvacearum",
    symptoms: [
      "Water-soaked angular lesions on leaves turn dark brown.",
      "Vein blight and black streaks are seen on stem and petiole.",
      "Bolls may rot or fall off early."
    ],
    treatment: [
      "Streptomycin sulphate 100 ppm + Copper oxychloride 0.3% spray."
    ],
    how: [
      "Spray twice at 15-day intervals.",
      "Use disease-free seeds and avoid mechanical damage during production."
    ]
  },
  {
    name: "Boll Rot",
    img: "images/cropdiseases/cotton/bollrot.jpg",
    organism: "Aspergillus, Fusarium, Rhizopus, Alternaria spp.",
    symptoms: [
      "Bolls develop brown, soft rot; lint becomes discoloured."
    ],
    treatment: [
      "Carbendazim or Mancozeb @ 1 g/litre."
    ],
    how: [
      "Spray fungicide twice at 50% boll opening and again after 10 days."
    ]
  }
];

export default function CottonDisease({ onLogout }) {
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
      howToTreat: "How to Treat",
      
    });
  
    const [pageTitle, setPageTitle] = useState("Cotton Diseases");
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
          howToTreat: await translate("How to Treat"),
          
        });
        setPageTitle(await translate("Cotton Diseases"));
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
  