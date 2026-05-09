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
    name: "Panama Wilt (Fusarium Wilt)",
    img: "images/cropdiseases/banana/panama_wilt.jpg",
    organism: "Fusarium oxysporum f.sp. cubense",
    symptoms: [
      "Yellowing of lower leaves, progressively moving upward.",
      "Leaves collapse along the midrib, forming a skirt-like appearance.",
      "Internal vascular tissues of pseudostem turn brown.",
      "Affected plants yield small, deformed bunches or none."
    ],
    treatment: [
      "Fungicides: Carbendazim 0.1% or Tridemorph 0.1%.",
      "Biocontrol: Trichoderma viride @ 10 g/plant or Pseudomonas fluorescens @ 10 g/plant."
    ],
    how: [
      "Drench soil near rhizome with Carbendazim 0.1%.",
      "Apply Trichoderma-enriched FYM (1 kg FYM + 10 g Trichoderma) around plant base.",
      "Avoid water stagnation and rotate with non-host crops (e.g. paddy, maize)."
    ]
  },
  {
    name: "Sigatoka Leaf Spot (Yellow Leaf Spot / Leaf Blotch)",
    img: "images/cropdiseases/banana/sigatoka.jpg",
    organism: "Mycosphaerella musicola / Pseudocercospora musae",
    symptoms: [
      "Small yellow streaks enlarge into brown spots with grey centre.",
      "Lesions merge, drying leaves prematurely.",
      "Severe infection leads to reduced bunch size and poor fruit quality."
    ],
    treatment: [
      "Fungicides: Mancozeb 0.25%, Propiconazole 0.1%, Chlorothalonil 0.2%."
    ],
    how: [
      "Spray at appearance of symptoms; repeat every 15–20 days.",
      "Remove and destroy affected leaves before spraying.",
      "Use disease-free suckers for new plantings."
    ]
  },
  {
    name: "Bunchy Top Disease (BBTV)",
    img: "images/cropdiseases/banana/bunchy_top.jpg",
    organism: "Banana bunchy top virus (BBTV)",
    symptoms: [
      "Plants stay stunted with narrow, erect, bunchy leaves.",
      "Dark green streaks show on petioles and midribs.",
      "Bunch becomes very small, malformed or absent."
    ],
    treatment: [
      "Vector control: Apply Dimethoate 2 ml/litre or Imidacloprid 0.05%."
    ],
    how: [
      "Rogue and destroy infected plants promptly.",
      "Regular sprays of insecticide at 15-day intervals to control aphids.",
      "Use virus-free tissue-cultured planting material."
    ]
  },
  {
    name: "Banana Mosaic",
    img: "images/cropdiseases/banana/mosaic.jpg",
    organism: "Cucumber Mosaic Virus (CMV)",
    symptoms: [
      "Distinct light and dark green mosaic patterns on leaves.",
      "Stunted growth, twisted leaf margins, and deformed bunches."
    ],
    treatment: [
      "Vector control: Imidacloprid 0.05%, Thiamethoxam 0.03%."
    ],
    how: [
      "Spray insecticide every 10–15 days; remove infected plants immediately.",
      "Avoid intercropping banana with cucurbits or other virus hosts."
    ]
  }
];


export default function BananaDisease({ onLogout }) {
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
  
    const [pageTitle, setPageTitle] = useState("Banana Diseases");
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
        setPageTitle(await translate("Banana Diseases"));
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
  