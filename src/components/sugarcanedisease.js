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
    name: "Red Rot",
    img: "images/cropdiseases/sugarcane/redrot.jpg",
    organism: "Colletotrichum falcatum",
    symptoms: [
      "Red discolouration of internal tissues interspersed with white patches across the nodes.",
      "Top leaves dry out and stalks may bend or lodge.",
      "Affected parts emit a sour smell."
    ],
    treatment: [
      "Sett treatment: Carbendazim @ 0.1% for 15 min or hot water at 50°C for 30 min."
    ],
    how: [
      "Plant only healthy setts; use resistant varieties (e.g. Co 86249, CoSi 95071).",
      "Do not ratoon fields where disease is present."
    ]
  },
  {
    name: "Sett Rot (Pineapple Disease)",
    img: "images/cropdiseases/sugarcane/settrot.jpg",
    organism: "Ceratocystis paradoxa",
    symptoms: [
      "Setts fail to sprout; buds rot and turn black.",
      "Internal tissues exhibit pineapple-like odor and discoloration."
    ],
    treatment: [
      "Sett treatment: Carbendazim @ 0.05–0.1% for 15 min."
    ],
    how: [
      "Immediately plant fresh, healthy setts following treatment."
    ]
  },
  {
    name: "Whip Smut",
    img: "images/cropdiseases/sugarcane/whipsmut.jpg",
    organism: "Ustilago scitaminea",
    symptoms: [
      "Whip-like black structure emerges from top of young shoots.",
      "Infected plants produce thin canes and grassy tillers; stunted growth."
    ],
    treatment: [
      "Sett treatment: Hot water at 52°C for 30 min or aerated steam at 52°C for 1 hr."
    ],
    how: [
      "Remove and burn infected clumps.",
      "Use resistant sugarcane varieties."
    ]
  },
  {
    name: "Mosaic",
    img: "images/cropdiseases/sugarcane/mosaic.jpg",
    organism: "Sugarcane Mosaic Virus (SCMV)",
    symptoms: [
      "Leaves display alternate patches of green and yellow (mosaic patterns).",
      "Plant growth is stunted and yields decrease."
    ],
    treatment: [
      "Early rogueing of infected plants.",
      "Control aphid vectors."
    ],
    how: [
      "Use disease-free planting material.",
      "Maintain a weed-free field."
    ]
  },
  {
    name: "Grassy Shoot Disease (GSD)",
    img: "images/cropdiseases/sugarcane/grassyshoot.jpg",
    organism: "Candidatus Phytoplasma",
    symptoms: [
      "Thin, grassy, pale green shoots grow from the base of the plant.",
      "No cane formation; affected plants remain sterile."
    ],
    treatment: [
      "Sett treatment: Hot water at 50°C for 30 min."
    ],
    how: [
      "Use healthy seed setts.",
      "Rogue and destroy affected clumps early."
    ]
  },
  {
    name: "Phanerogamic Parasite (Striga)",
    img: "images/cropdiseases/sugarcane/striga.jpg",
    organism: "Striga asiatica",
    symptoms: [
      "Purple-flowered parasitic weed attaches to cane roots.",
      "Sugarcane growth is stunted due to nutrient drain by the weed."
    ],
    treatment: [
      "Herbicide: Fernoxone (2,4-D) @ 450 g per 500 litres of water."
    ],
    how: [
      "Spray over infested cane area.",
      "Rotate with non-host crops such as rice."
    ]
  }
];


export default function SugarcaneDisease({ onLogout }) {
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
  
    const [pageTitle, setPageTitle] = useState("Sugarcane Diseases");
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
        setPageTitle(await translate("Sugarcane Diseases"));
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
  