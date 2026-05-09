import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

const styles = {
  bg: {
    minHeight: "100vh",
    minWidth: "100vw",
    background: "#6B8E23",
    overflow: "hidden",
    position: "fixed",
    top: 0,
    left: 0,
    zIndex: -1
  },
  topRight: {
    position: "fixed",
    top: 28,
    right: 60,
    display: "flex",
    gap: 22,
    zIndex: 10
  },
  logoutBtn: {
    background: "#ff4141",
    color: "#fff",
    border: "none",
    padding: "7px 19px",
    borderRadius: "100px",
    fontWeight: 600,
    cursor: "pointer",
    boxShadow: "0 1px 8px rgba(0,0,0,0.08)",
    fontSize: "1rem"
  },
  backBtn: {
    background: "#fff", color: "#000",
    border: "none", padding: "7px 19px",
    borderRadius: "100px", fontWeight: 600, cursor: "pointer", fontSize: "1rem",
    boxShadow: "0 1px 8px rgba(0,0,0,0.10)"
  },
  blogMain: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden"
  },
  blogContent: {
    background: "rgba(255,255,255,0.96)",
    borderRadius: 34,
    boxShadow: "0 10px 40px rgba(34,197,94,0.12)",
    padding: "44px 52px 40px 52px",
    maxWidth: 730,
    width: "100%",
    maxHeight: 600,
    overflowY: "auto",
    fontSize: "1.13rem"
  },
  title: {
    fontSize: "2.18rem",
    fontWeight: 700,
    color: "#6B8E23",
    marginBottom: 38,
    letterSpacing: 1.3,
    textAlign: "center"
  },
  section: {
    marginBottom: 44
  },
  heading: {
    fontWeight: 700,
    fontSize: "1.24rem",
    color: "#05953a",
    margin: "17px 0 6px 0",
    letterSpacing: 1
  },
  label: {
    fontWeight: 600,
    color: "#137835",
    fontSize: "1.08rem",
    marginTop: 5,
    marginBottom: 5
  },
  list: {
    marginLeft: 26,
    marginBottom: 6,
    fontWeight: 500,
    fontSize: "1.08rem"
  }
};

const resources = [
  {
    name: "1. Beejamrit",
    ingredients: [
      "Water: 20 Litre",
      "Cow Dung: 5 Kg",
      "Cow Urine: 5 Litre",
      "Lime: 50 gram",
      "Rhizospheric Soil: Handful"
    ],
    preparation: [
      "Wrap 5 kg desi cow dung in cotton cloth and soak in 20 litres water for 12-16 hours.",
      "Dissolve 50g lime in 1 litre water, mix both preparations, add rhizospheric soil.",
      "Add 5 litres cow urine; leave for 8-12 hours."
    ],
    usage: [
      "Coat seeds with Beejamrit, dry well, and sow.",
      "Quick dip for leguminous seeds."
    ],
    benefits: ["Increases seed viability, prevents seed-borne diseases."]
  },
  {
    name: "2. Jeevamrit",
    ingredients: [
      "Water: 200 Litre",
      "Cow Dung: 10 Kg",
      "Cow Urine: 10 Litre",
      "Jaggery: 2 Kg",
      "Pulse Flour (besan recommended): 2 Kg",
      "Rhizospheric Soil: Handful"
    ],
    preparation: [
      "Mix all ingredients in barrel, stir thoroughly, cover, ferment for 48 hours under shade."
    ],
    usage: [
      "Spray with water (5-10% solution for growth/yield enhancement), or apply with irrigation."
    ],
    benefits: ["Boosts growth, flowering, soil fertility."]
  },
  {
    name: "3. Ghanajeevamrit",
    ingredients: [
      "Cow Dung: 100 Kg",
      "Cow Urine: As required",
      "Jaggery: 1 Kg",
      "Pulse Flour: 2 Kg",
      "Rhizospheric Soil: Handful"
    ],
    preparation: [
      "Spread cow dung, add cow urine, pulse flour, jaggery, rhizospheric soil.",
      "Mix and make laddus; dry, crush, and store. Lasts up to 6 months."
    ],
    usage: [
      "Apply 100 kg dried Ghanajeevamrit per acre at sowing."
    ],
    benefits: ["Enhances nutrient availability, accelerates decomposition through boosted microbial activity."]
  },
  {
    name: "4. Neemastra",
    ingredients: [
      "Neem Leaves: 5 Kg",
      "Cow Urine: 5 Litre",
      "Cow Dung: 1 Kg",
      "Water: 100 Litre"
    ],
    preparation: [
      "Crush neem, mix all ingredients, stir, cover for 48 hours, filter."
    ],
    usage: [
      "Spray 2-3% solution with water on crops for management of sap-sucking insects and caterpillars."
    ]
  },
  {
    name: "5. Bramhastra",
    ingredients: [
      "Neem Leaves: 3 Kg",
      "Karanj Leaves: 2 Kg",
      "Custard Apple Leaves: 2 Kg",
      "Papaya Leaves: 2 Kg",
      "Guava Leaves: 2 Kg",
      "Cow Urine: 10 Litre"
    ],
    preparation: [
      "Crush and mix all leaves in cow urine, boil, cool for 48 hours, filter."
    ],
    usage: [
      "Spray 2-3% solution for sucking insects and pod/fruit borer control."
    ]
  },
  {
    name: "6. Agniastra",
    ingredients: [
      "Neem Leaves: 5 Kg",
      "Green Chilli: 0.5 Kg",
      "Garlic: 0.5 Kg",
      "Cow Urine: 20 Litre"
    ],
    preparation: [
      "Crush and mix all in cow urine, boil, cool for 48 hours, filter."
    ],
    usage: [
      "Spray 2-3% solution for trunk/stalk insects, bollworms, and caterpillars."
    ]
  },
  {
    name: "7. Dashparni Extract",
    ingredients: [
      "Water: 200 Litre",
      "Neem Leaves: 5 Kg",
      "Vitex negundo Leaves: 2 Kg",
      "Aristolochia Leaves: 2 Kg",
      "Papaya Leaves: 2 Kg",
      "Tinospora cordifolia Leaves: 2 Kg",
      "Custard Apple Leaves: 2 Kg",
      "Karanj Leaves: 2 Kg",
      "Castor Leaves: 2 Kg",
      "Nerium indicum Leaves: 2 Kg",
      "Calotropis procera Leaves: 2 Kg",
      "Green Chilli Paste: 2 Kg",
      "Garlic Paste: 250 gm",
      "Cow Dung: 3 Kg",
      "Cow Urine: 5 Litre"
    ],
    preparation: [
      "Mix and ferment all for one month, filter."
    ],
    usage: [
      "Spray 2-3% solution for all sucking pests and caterpillar control."
    ]
  }
];

export default function FarmingResource({ onLogout }) {
  const navigate = useNavigate();
  const { translate } = useLanguage();

  const [title, setTitle] = useState("Organic Farming");
  const [labels, setLabels] = useState({
    ingredients: "Ingredients:",
    preparation: "Preparation:",
    usage: "How to Use:",
    benefits: "Benefits:"
  });

  const [translatedResources, setTranslatedResources] = useState(resources);

  useEffect(() => {
    async function handleTranslations() {
      setTitle(await translate("Organic Farming"));
      setLabels({
        ingredients: await translate("Ingredients:"),
        preparation: await translate("Preparation:"),
        usage: await translate("How to Use:"),
        benefits: await translate("Benefits:")
      });
      const mapped = await Promise.all(
        resources.map(async (r) => ({
          ...r,
          name: await translate(r.name),
          ingredients: await Promise.all(r.ingredients.map(ing => translate(ing))),
          preparation: await Promise.all(r.preparation.map(prep => translate(prep))),
          usage: r.usage
            ? await Promise.all(r.usage.map(use => translate(use)))
            : undefined,
          benefits: r.benefits
            ? await Promise.all(r.benefits.map(ben => translate(ben)))
            : undefined
        }))
      );
      setTranslatedResources(mapped);
    }
    handleTranslations();
    // eslint-disable-next-line
  }, [translate]);

  return (
    <>
      <div style={styles.bg} />
      <div style={styles.topRight}>
        <button style={styles.backBtn} onClick={() => navigate("/home")}>
          <span role="img" aria-label="back">🔙</span> Back
        </button>
        <button style={styles.logoutBtn} onClick={onLogout}>
          <span role="img" aria-label="logout">🔒</span> Logout
        </button>
      </div>
      <div style={styles.blogMain}>
        <div style={styles.blogContent}>
          <div style={styles.title}>{title}</div>
          {translatedResources.map((res, i) => (
            <div style={styles.section} key={i}>
              <div style={styles.heading}>{res.name}</div>
              <div style={styles.label}>{labels.ingredients}</div>
              <ul style={styles.list}>
                {res.ingredients.map((ing, idx) => (
                  <li key={idx}>{ing}</li>
                ))}
              </ul>
              <div style={styles.label}>{labels.preparation}</div>
              <ul style={styles.list}>
                {res.preparation.map((prep, idx) => (
                  <li key={idx}>{prep}</li>
                ))}
              </ul>
              {res.usage && (
                <>
                  <div style={styles.label}>{labels.usage}</div>
                  <ul style={styles.list}>
                    {res.usage.map((use, idx) => (
                      <li key={idx}>{use}</li>
                    ))}
                  </ul>
                </>
              )}
              {res.benefits && (
                <>
                  <div style={styles.label}>{labels.benefits}</div>
                  <ul style={styles.list}>
                    {res.benefits.map((ben, idx) => (
                      <li key={idx}>{ben}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
