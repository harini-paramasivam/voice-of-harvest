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
    top: 5, right: 60,
    display: "flex", gap: 22,
    zIndex: 10
  },
  backBtn: {
    background: "#fff", color: "#000",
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
    verticalAlign: "top", fontSize: "1.01rem"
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
    img: "images/cropdiseases/rice/riceblast.jpg",
    organism: "Magnoporthe grisea",
    symptoms: [
      "Affects leaves, nodes, neck, and culm.",
      "Spindle-shaped (eye-shaped) spots with dark brown margins and grey centres.",
      "Spots may join, causing drying.",
      "Node infection: Black necrotic lesions; stem breakage.",
      "Neck infection: Neck turns black and brittle; grains chaffy or partially filled."
    ],
    treatment: [
      "Chemicals: Carbendazim 50 WP / Tricyclozole 75 WP / Metominostrobin 20 SC / Azoxystrobin 25 SC @ 500 g–500 ml/ha.",
      "Biological: Pseudomonas fluorescens (Pf1) – seed, root, soil, foliar applications."
    ],
    how: [
      "Remove weed hosts; use healthy seedlings.",
      "Avoid excess nitrogen.",
      "Split nitrogen: 50% basal + 25% tillering + 25% panicle initiation.",
      "Use resistant variety CO 47.",
      "Spray chemicals at first appearance; repeat after 15 days if needed."
    ]
  },
  {
    name: "Brown Leaf Spot",
    img: "images/cropdiseases/rice/brown-leaf-spot.jpg",
    organism: "Helminthosporium oryzae (Drechslera oryzae)",
    symptoms: [
      "Rectangular or oval brown spots with halo.",
      "On grains, brown lesions causing discoloration."
    ],
    treatment: [
      "Chemical: Metominostrobin @ 500 ml/ha."
    ],
    how: [
      "Spray fungicide when spots appear.",
      "Maintain proper field sanitation."
    ]
  },
  {
    name: "Sheath Rot",
    img: "images/cropdiseases/rice/sheathrot.jpg",
    organism: "Sarocladium oryzae",
    symptoms: [
      "Dark brown patches on flag leaf sheath.",
      "Panicle fails to emerge fully.",
      "Grains discoloured.",
      "White mycelium inside sheath."
    ],
    treatment: [
      "Chemical: Carbendazim 500 g/ha or Metominostrobin 500 ml/ha or Hexaconazole 100 mg/litre.",
      "Botanical: Neem oil 3%, Ipomoea leaf extract 25 kg/ha, Prosopis leaf extract 25 kg/ha.",
      "Biological: Pf1 seed/root/soil/foliar."
    ],
    how: [
      "Apply Gypsum 500 kg/ha (2 splits).",
      "First spray at boot leaf stage; second 15 days later."
    ]
  },
  {
    name: "Sheath Blight",
    img: "images/cropdiseases/rice/sheathblight.jpg",
    organism: "Rhizoctonia solani",
    symptoms: [
      "Oval grey-green lesions near water level; coalescing lesions cause sheath blight.",
      "Brown sclerotia on sheath or culm."
    ],
    treatment: [
      "Chemicals: Carbendazim 500 g/ha, Azoxystrobin 500 ml/ha, Hexaconazole 100 mg/litre.",
      "Botanical: Neem oil 3%.",
      "Biological: Pf1 applications."
    ],
    how: [
      "Apply Neem cake 150 kg/ha at planting.",
      "Spray fungicides twice (15-day interval)."
    ]
  },
  {
    name: "Stem Rot",
    img: "images/cropdiseases/rice/stemrot.jpg",
    organism: "Sclerotium oryzae",
    symptoms: [
      "Black lesions at water level.",
      "Sclerotia seen; stem lodging."
    ],
    treatment: [
      "Cultural: Avoid continuous waterlogging and high nitrogen.",
      "Biological: Apply Pf1 in soil 500 ml/ha."
    ],
    how: [
      "Improve drainage.",
      "Maintain moderate plant spacing."
    ]
  },
  {
    name: "False Smut (Lakshmi Disease)",
    img: "images/cropdiseases/rice/falsesmut.jpg",
    organism: "Ustilaginoidea virens",
    symptoms: [
      "Few grains converted to green velvety balls.",
      "Glumes unaffected."
    ],
    treatment: [
      "Chemical: Propiconazole 25 EC @ 500 ml/ha or Copper hydroxide 77 WP @ 1.25 kg/ha."
    ],
    how: [
      "Spray twice — at boot leaf and 50% flowering stages."
    ]
  },
  {
    name: "Grain Discolouration",
    img: "images/cropdiseases/rice/graindiscolor.jpg",
    organism: "Helminthosporium, Curvularia, Alternaria, Fusarium",
    symptoms: [
      "Grains turn red/yellow/orange/pink/black.",
      "Fungal growth visible on grains under humidity."
    ],
    treatment: [
      "Chemical: Mix Carbendazim + Thiram + Mancozeb (1:1:1) @ 0.2%."
    ],
    how: [
      "Spray once at 50% flowering stage."
    ]
  },
  {
    name: "Bacterial Leaf Blight",
    img: "images/cropdiseases/rice/blb.jpg",
    organism: "Xanthomonas oryzae pv. oryzae",
    symptoms: [
      "Water-soaked streaks from leaf tip.",
      "Straw-coloured blight.",
      "Bacterial ooze visible."
    ],
    treatment: [
      "Chemical: Copper hydroxide 77 WP @ 1.25 kg/ha.",
      "Botanical: Cow dung extract 20%, Neem oil 3%, NSKE 5%."
    ],
    how: [
      "Two sprays at 30 and 45 days after transplanting."
    ]
  },
  {
    name: "Rice Tungro Disease (RTD)",
    img: "images/cropdiseases/rice/turngo.jpg",
    organism: "Rice tungro virus",
    symptoms: [
      "Yellow/orange leaves.",
      "Stunting.",
      "Rusty spots.",
      "Ill-filled grains."
    ],
    treatment: [
      "Insecticide: Carbofuran 3G @ 3.5 kg (10 DAS) or Thiamethoxam/Imidacloprid sprays."
    ],
    how: [
      "Spray at 10 and 20 DAS to control vector (green leafhopper)."
    ]
  },
  {
    name: "Rice Yellow Dwarf",
    img: "images/cropdiseases/rice/yellowdwarf.jpg",
    organism: "Candidatus Phytoplasma",
    symptoms: [
      "Pale stunted plants.",
      "Excessive tillers.",
      "Sterile ears."
    ],
    treatment: [
      "Cultural: Plough stubbles post-harvest; light traps.",
      "Insecticide: Thiamethoxam 25 WDG 100 g/ha or Imidacloprid 17.8 SL 100 ml/ha."
    ],
    how: [
      "Spray twice — 15 and 30 days after transplanting."
    ]
  }
];

export default function RiceDisease({ onLogout }) {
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

  const [pageTitle, setPageTitle] = useState("Rice Diseases");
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
      setPageTitle(await translate("Rice Diseases"));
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
