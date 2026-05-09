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
    right: 20,
    zIndex: 10,
    display: "flex",
    justifyContent: "flex-end",
    transition: "opacity 0.3s ease",
  },
  backBtn: {
    background: "#ffffffff", color: "#000000ff",
    border: "none", padding: "7px 19px",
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
    color: "#6B8E23", marginTop: 0, marginBottom: 20,
    textAlign: "center", letterSpacing: 1.1
  },
  subtitle: {
    fontWeight: 700,
    color: "#6B8E23",
    fontSize: "1.40rem",
    background: "transparent",
    marginBottom: 13,
    marginLeft: 2,
    textAlign: "center",
    letterSpacing: 1.1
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
    verticalAlign: "top", fontSize: "1.10rem"
  },
  sn: { fontWeight: 600, color: "#6B8E23", textAlign: "center" },
  img: {
    width: "100px", height: "100px", objectFit: "cover", borderRadius: "10px",
    border: "1px solid #e3eaf3", background: "#ebfff6"
  },
  tableSubtitle: {
    fontWeight: 700,
    color: "#3aa227ff",
    fontSize: "1.40rem",
    background: "#eefff4",
    textAlign: "center",
    padding: "10px 13px",
    letterSpacing: 1.07
  }
};

const diseaseData = [
  {
    subtitle: "Groundnut",
    diseases: [
      {
        name: "Early & Late Leaf Spot",
        img: "images/cropdiseases/oilseeds/groundnut_leafspot.jpg",
        organism: "Cercospora arachidicola & Phaeoisariopsis personata",
        symptoms: [
          "Early leaf spot: Brown circular lesions with yellow halo.",
          "Late leaf spot: Blackish-brown spots on both sides of leaves.",
          "Leads to defoliation and poor pod formation."
        ],
        treatment: [
          "Seed treatment: Thiram/Carbendazim @ 2 g/kg or Trichoderma viride @ 4 g/kg.",
          "Fungicide spray: Mancozeb/Chlorothalonil @ 1 kg/ha."
        ],
        how: [
          "Spray at 30, 45, and 60 DAS; rotate fungicides."
        ]
      },
      {
        name: "Rust",
        img: "images/cropdiseases/oilseeds/groundnut_rust.jpg",
        organism: "Puccinia arachidis",
        symptoms: [
          "Orange-brown pustules on leaves; later turn black and powdery.",
          "Premature leaf fall; yield reduction."
        ],
        treatment: [
          "Fungicide: Wettable sulphur @ 2 g/litre or Mancozeb @ 1 g/litre."
        ],
        how: [
          "Spray twice at 15-day intervals."
        ]
      },
      {
        name: "Collar Rot",
        img: "images/cropdiseases/oilseeds/groundnut_collarrot.jpg",
        organism: "Aspergillus niger",
        symptoms: [
          "Seedlings wilt at ground level; stem shows black rot at collar region."
        ],
        treatment: [
          "Seed treatment: Trichoderma viride or Pseudomonas fluorescens @ 4 g/kg."
        ],
        how: [
          "Treat seed before sowing; avoid waterlogging."
        ]
      },
      {
        name: "Root Rot",
        img: "images/cropdiseases/oilseeds/groundnut_rootrot.jpg",
        organism: "Macrophomina phaseolina",
        symptoms: [
          "Roots become dark and brittle; plant dries suddenly."
        ],
        treatment: [
          "Bioagent: P. fluorescens @ 2.5 kg/ha + FYM."
        ],
        how: [
          "Apply bioagent to soil before sowing."
        ]
      },
      {
        name: "Bud Necrosis Virus",
        img: "images/cropdiseases/oilseeds/groundnut_budnecrosis.jpg",
        organism: "Tomato Spotted Wilt Virus (thrips vector)",
        symptoms: [
          "Terminal buds turn necrotic; chlorotic rings on young leaves.",
          "Stunted plant growth."
        ],
        treatment: [
          "Vector control: Monocrotophos @ 500 ml/ha or Imidacloprid 100 ml/ha."
        ],
        how: [
          "Rogue infected plants early and control thrips population."
        ]
      }
    ]
  },
  {
    subtitle: "Sunflower",
    diseases: [
      {
        name: "Leaf Blight",
        img: "images/cropdiseases/oilseeds/sunflower_leafblight.jpg",
        organism: "Alternaria helianthi",
        symptoms: [
          "Brown circular spots with concentric rings; blight spreads via spot coalescence."
        ],
        treatment: [
          "Seed treatment: Trichoderma viride @ 4 g/kg or Thiram @ 4 g/kg.",
          "Spray: Mancozeb @ 1 kg/ha."
        ],
        how: [
          "Spray at early stage; repeat if wet weather persists."
        ]
      },
      {
        name: "Rust",
        img: "images/cropdiseases/oilseeds/sunflower_rust.jpg",
        organism: "Puccinia helianthi",
        symptoms: [
          "Small reddish pustules on leaves; severe cases cause premature drying."
        ],
        treatment: [
          "Wettable sulphur 2 g/litre or Mancozeb 2 g/litre."
        ],
        how: [
          "Spray twice at 10-day intervals."
        ]
      },
      {
        name: "Head Rot",
        img: "images/cropdiseases/oilseeds/sunflower_headrot.jpg",
        organism: "Rhizopus sp.",
        symptoms: [
          "Head rots outward from centre; black fungal growth and foul odor."
        ],
        treatment: [
          "Fungicide: Mancozeb @ 1 kg/ha."
        ],
        how: [
          "Spray at head formation stage; ensure proper drainage."
        ]
      },
      {
        name: "Charcoal Rot",
        img: "images/cropdiseases/oilseeds/sunflower_charcoalrot.jpg",
        organism: "Macrophomina phaseolina",
        symptoms: [
          "Dry rot of stem and roots; plant lodges and dies."
        ],
        treatment: [
          "Bioagent: T. viride or P. fluorescens @ 2.5 kg/ha + FYM."
        ],
        how: [
          "Apply bioagents to soil before sowing."
        ]
      },
      {
        name: "Necrosis Virus",
        img: "images/cropdiseases/oilseeds/sunflower_necrosis.jpg",
        organism: "Tobacco Streak Virus (TSV)",
        symptoms: [
          "Necrotic rings on leaves; tips dry; malformed heads."
        ],
        treatment: [
          "Seed treatment: Imidacloprid @ 2 g/kg.",
          "Spray: Imidacloprid @ 0.05% at 30 and 45 DAS."
        ],
        how: [
          "Grow border crops (e.g. sorghum/maize) to reduce vector entry."
        ]
      }
    ]
  },
  {
    subtitle: "Sesame",
    diseases: [
      {
        name: "Root Rot",
        img: "images/cropdiseases/oilseeds/sesame_rootrot.jpg",
        organism: "Macrophomina phaseolina",
        symptoms: [
          "Sudden wilting; dark brown roots; shredding of bark."
        ],
        treatment: [
          "Seed treatment: Trichoderma viride or Pseudomonas fluorescens @ 4 g/kg.",
          "Soil application: T. viride or P. fluorescens @ 2.5 kg/ha + FYM."
        ],
        how: [
          "Apply bioagents before sowing; maintain proper drainage."
        ]
      },
      {
        name: "Leaf Blight",
        img: "images/cropdiseases/oilseeds/sesame_leafblight.jpg",
        organism: "Alternaria sesami",
        symptoms: [
          "Brown circular spots with concentric rings; severe infection causes blight."
        ],
        treatment: [
          "Mancozeb @ 1 kg/ha."
        ],
        how: [
          "Spray twice at 15-day intervals when symptoms appear."
        ]
      },
      {
        name: "Powdery Mildew",
        img: "images/cropdiseases/oilseeds/sesame_powderymildew.jpg",
        organism: "Erysiphe cichoracearum",
        symptoms: [
          "White powdery patches on leaves, stems, capsules; yellowing and leaf drop."
        ],
        treatment: [
          "Sulphur dust @ 25 kg/ha.",
          "Spray: Wettable sulphur @ 2 g/litre."
        ],
        how: [
          "Apply at early symptom stage; repeat as needed."
        ]
      },
      {
        name: "Phyllody",
        img: "images/cropdiseases/oilseeds/sesame_phyllody.jpg",
        organism: "Candidatus Phytoplasma",
        symptoms: [
          "Flowers turn into green leafy structures (phyllody); no pods; stunted bushy plants."
        ],
        treatment: [
          "Insecticide: Monocrotophos or Dimethoate @ 500 ml/ha."
        ],
        how: [
          "Rogue affected plants.",
          "Intercrop sesame with redgram (6:1) to reduce vectors."
        ]
      }
    ]
  }
];

const flattenDiseasesWithAllSubtitles = (diseaseSets, translatedSubtitles=[]) => {
  let result = [];
  let sn = 1;
  diseaseSets.forEach((set, idx) => {
    // Insert subtitle heading for every group
    result.push({ subtitle: translatedSubtitles[idx] || set.subtitle, isSubtitle: true });
    set.diseases.forEach(d => {
      result.push({ ...d, sn: sn++ });
    });
  });
  return result;
};

export default function OilSeedsDisease({ onLogout }) {
  const navigate = useNavigate();
  const { translate } = useLanguage();

  // Table headers and title
  const [headers, setHeaders] = useState({
    sn: "S.no",
    diseaseName: "Disease Name",
    diseasePhoto: "Disease Photo",
    organism: "Causal Organism",
    symptoms: "Symptoms",
    treatment: "Treatment",
    howToTreat: "How to Treat"
  });
  const [pageTitle, setPageTitle] = useState("Oilseeds Diseases");
  const [subtitles, setSubtitles] = useState(diseaseData.map(set => set.subtitle));
  const [translatedTable, setTranslatedTable] = useState(flattenDiseasesWithAllSubtitles(diseaseData, subtitles));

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
      setPageTitle(await translate("Oilseeds Diseases"));

      // Translate all group subtitles
      const translatedSubs = await Promise.all(diseaseData.map(set => translate(set.subtitle)));
      setSubtitles(translatedSubs);

      // Translate every row and group subtitle
      let allRows = [];
      let sn = 1;
      for (let i = 0; i < diseaseData.length; ++i) {
        // Insert subtitle for every group, translated
        allRows.push({ subtitle: translatedSubs[i], isSubtitle: true });
        for (const d of diseaseData[i].diseases) {
          allRows.push({
            ...d,
            sn: sn++,
            name: await translate(d.name),
            organism: await translate(d.organism),
            symptoms: await Promise.all(d.symptoms.map(s => translate(s))),
            treatment: await Promise.all(d.treatment.map(t => translate(t))),
            how: await Promise.all(d.how.map(h => translate(h)))
          });
        }
      }
      setTranslatedTable(allRows);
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
              {translatedTable.map((row, i) =>
                row.isSubtitle ? (
                  <tr key={"subtitle"+i}>
                    <td colSpan={7} style={styles.tableSubtitle}>{row.subtitle}</td>
                  </tr>
                ) : (
                  <tr key={row.name + i}>
                    <td style={{ ...styles.td, ...styles.sn }}>{row.sn}</td>
                    <td style={styles.td}>{row.name}</td>
                    <td style={styles.td}><img src={row.img} alt={row.name} style={styles.img} /></td>
                    <td style={styles.td}>{row.organism}</td>
                    <td style={styles.td}>
                      <ul>
                        {row.symptoms.map((item, idx) => <li key={idx}>{item}</li>)}
                      </ul>
                    </td>
                    <td style={styles.td}>
                      <ul>
                        {row.treatment.map((item, idx) => <li key={idx}>{item}</li>)}
                      </ul>
                    </td>
                    <td style={styles.td}>
                      <ul>
                        {row.how.map((item, idx) => <li key={idx}>{item}</li>)}
                      </ul>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}