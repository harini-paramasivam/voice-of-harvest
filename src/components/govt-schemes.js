import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

const styles = {
  bg: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    background: "#6B8E23",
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
  backBtn: {
    background: "#fff", color: "#000",
    border: "none", padding: "7px 19px",
    borderRadius: "100px", fontWeight: 600, cursor: "pointer", fontSize: "1rem",
    boxShadow: "0 1px 8px rgba(0,0,0,0.10)"
  },
  card: {
    margin: "0 auto",
    marginTop: 46,
    marginBottom: 40,
    background: "rgba(255,255,255,0.97)",
    borderRadius: 28,
    boxShadow: "0 8px 34px rgba(34,197,94,0.11)",
    maxWidth: 1000,
    width: "100vw",
    minHeight: 300,
    padding: "36px 26px",
    overflowX: "auto",
    position: "relative"
  },
  tableTitle: {
    fontSize: "1.55rem",
    fontWeight: 700,
    color: "#05953a",
    marginTop: 0,
    marginBottom: 18,
    textAlign: "center",
    letterSpacing: 1.1
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    background: "#fff",
    marginBottom: 42,
    fontSize: "1.01rem"
  },
  th: {
    background: "#eaffec",
    color: "#05953a",
    fontWeight: 700,
    border: "1.1px solid #cdeeee",
    padding: "13px 10px"
  },
  td: {
    border: "1.1px solid #eef7ea",
    padding: "12px 12px",
    verticalAlign: "top"
  },
  sn: { 
    fontWeight: 600,
    color: "#05953a",
    textAlign: "center"
  },
  schemeName: {
    fontWeight: 600,
    color: "#0a393e"
  },
  desc: {
    fontWeight: 500,
    color: "#1b2920",
    fontSize: "1.02rem",
    whiteSpace: "pre-line"
  }
};

const centralSchemes = [
  {
    name: "PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)",
    category: "Income Support",
    description: `Provides direct income support of ₹6,000 per year to small and marginal farmer families, paid in three equal installments.
Focuses on improving cash flow for farm inputs and household needs.
Farmers register via the PM-KISAN portal or Common Service Centers.`
  },
  {
    name: "PMFBY (Pradhan Mantri Fasal Bima Yojana)",
    category: "Risk Management",
    description: `Offers subsidized crop insurance for yield loss from natural calamities, pests, and disease.
Premiums are capped by season and crop category with claim settlement managed by state nodal agencies.
Helps farmers recover quickly and invest in the next crop cycle.`
  },
  {
    name: "Kisan Credit Card (KCC)",
    category: "Credit Support",
    description: `Provides short-term credit for crop production, working capital, and allied agricultural activities.
Offers low interest rates and flexible repayment linked to crop cycles.
Available through nationalized, cooperative, or rural banks.`
  },
  {
    name: "PMKSY (Pradhan Mantri Krishi Sinchayee Yojana)",
    category: "Irrigation & Water Management",
    description: `Aims to expand irrigation coverage and improve water-use efficiency through micro-irrigation and water conservation.
Supports on-farm water structures, drip and sprinkler systems, and watershed development.
Implemented by state agriculture departments.`
  },
  {
    name: "Soil Health Card Scheme",
    category: "Soil & Productivity Management",
    description: `Provides soil test-based nutrient recommendations on a card to help farmers apply balanced fertilizers.
Aims to improve soil health and reduce input costs over time.
Managed by state agriculture departments with accredited testing labs.`
  },
  {
    name: "Agriculture Infrastructure Fund (AIF)",
    category: "Infrastructure Development",
    description: `Offers credit support for post-harvest infrastructure like warehouses, cold storage, and processing units.
Includes interest subvention and credit guarantee for farmers, FPOs, and agri-entrepreneurs.
Applications are processed through designated banks and the AIF portal.`
  },
  {
    name: "National Food Security Mission – Pulses (NFSM-Pulses)",
    category: "Risk Management",
    description: `Promotes pulses production using improved seeds, technology adoption, and extension support to reduce import dependency.
Supports input subsidies, training, and market linkages for pulse farmers.
Implemented by the Ministry of Agriculture under NFSM.`
  },
  {
    name: "e-NAM (National Agriculture Market)",
    category: "Market Access",
    description: `A digital trading platform linking farmers, mandis, and buyers for transparent price discovery.
Reduces middlemen and enables bidding across state markets.
Operated through a federal portal with state nodal agencies.`
  }
];

const tnSchemes = [
  {
    name: "Agricultural Mechanization Scheme",
    category: "Infrastructure Development",
    description: `Subsidizes farm machinery such as transplanters, power weeders, and tillers to raise productivity.
Supports custom hiring centers to improve access to equipment.
Managed by the Tamil Nadu agriculture department.`
  },
  {
    name: "Chief Minister’s Farmers’ Welfare Service Centres",
    category: "Infrastructure Development",
    description: `Provides integrated support at the grassroots with seeds, fertilizers, and expert guidance.
Helps farmers adopt modern techniques through on-ground assistance.
Operated through 1,000 service centers across the state.`
  },
  {
    name: "Horticulture Loan Scheme",
    category: "Credit Support",
    description: `Offers affordable loans for horticulture farms, with limits up to ₹2 lakh per 0.4 hectare.
Aims to boost horticultural productivity and income.
Available through cooperative banks and district horticulture offices.`
  },
  {
    name: "Subsidy Scheme for Agricultural Value Addition Centres",
    category: "Infrastructure Development",
    description: `Supports setting up processing units with a capital subsidy and interest support.
Promotes value addition for crops like tomato, chilli, turmeric, and banana.
Operated via the Tamil Nadu Agricultural Marketing Board.`
  },
  {
    name: "Solar Pump Subsidy Scheme",
    category: "Irrigation & Water Management",
    description: `Provides subsidies for solar-powered pumps to reduce energy costs and improve irrigation reliability.
Supports sustainable water use and renewable energy adoption.
Implemented by the state energy and agriculture departments.`
  },
  {
    name: "Malaivazh Uzhavar Munnetra Thittam (MUMT)",
    category: "Irrigation & Water Management",
    description: `Supports hill farmers with minor millet cultivation, micro-irrigation, and integrated farming practices.
Includes access to credit (KCC) and local extension support.
Managed through district agriculture offices in upland areas.`
  },
  {
    name: "Uzhavar Sandhai (Farmers’ Market)",
    category: "Market Access",
    description: `Facilitates direct marketing by allowing farmers to sell produce directly to consumers.
Eliminates middlemen and improves price realization.
Operated by the Tamil Nadu State Agricultural Marketing Board.`
  },
  {
    name: "Kudimaramathu Scheme",
    category: "Irrigation & Water Management",
    description: `Restores minor irrigation tanks and lakes through community participation.
Improves groundwater recharge and supports local agriculture.
Implemented by local Panchayats and the Water Resources Department.`
  },
  {
    name: "TN-IAMWARM Project",
    category: "Irrigation & Water Management",
    description: `Modernizes irrigation systems and restores water bodies using water-saving technologies.
Supports crop diversification and increases productivity in irrigated areas.
Funded with World Bank support and executed through state agencies.`
  }
];

function SchemeTable({ title, schemes, schemeHeaders }) {
  return (
    <>
      <div style={styles.tableTitle}>{title}</div>
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>{schemeHeaders.sn}</th>
            <th style={styles.th}>{schemeHeaders.schemeName}</th>
            <th style={styles.th}>{schemeHeaders.category}</th>
            <th style={styles.th}>{schemeHeaders.description}</th>
          </tr>
        </thead>
        <tbody>
          {schemes.map((sch, idx) => (
            <tr key={sch.name}>
              <td style={{ ...styles.td, ...styles.sn }}>{idx + 1}</td>
              <td style={{ ...styles.td, ...styles.schemeName }}>{sch.name}</td>
              <td style={{ ...styles.td, ...styles.desc }}>{sch.category}</td>
              <td style={{ ...styles.td, ...styles.desc }}>{sch.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

function ProblemSolutionTable({ title, data }) {
  return (
    <>
      <div style={styles.tableTitle}>{title}</div>
      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Problem Faced by Farmers</th>
            <th style={styles.th}>Scheme Solution</th>
            <th style={styles.th}>Why it Helps</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={`${row.problem}-${idx}`}>
              <td style={{ ...styles.td, ...styles.desc }}>{row.problem}</td>
              <td style={{ ...styles.td, ...styles.desc }}>{row.scheme}</td>
              <td style={{ ...styles.td, ...styles.desc }}>{row.reason}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

export default function GovtSchemes({ onLogout }) {
  const navigate = useNavigate();
  const { translate } = useLanguage();

  const [central, setCentral] = useState(centralSchemes);
  const [tn, setTN] = useState(tnSchemes);
  const [tableTitles, setTableTitles] = useState({
    central: "Central Government Agricultural Schemes",
    tn: "🌾 Tamil Nadu State Agricultural Schemes"
  });
  const [schemeHeaders, setSchemeHeaders] = useState({
    sn: "S.no",
    schemeName: "Scheme Name",
    category: "Category",
    description: "Description"
  });

  useEffect(() => {
    async function doTranslateSchemes() {
      setTableTitles({
        central: await translate("Central Government Agricultural Schemes"),
        tn: await translate("🌾 Tamil Nadu State Agricultural Schemes")
      });
      setSchemeHeaders({
        sn: await translate("S.no"),
        schemeName: await translate("Scheme Name"),
        category: await translate("Category"),
        description: await translate("Description")
      });
      setCentral(
        await Promise.all(
          centralSchemes.map(async s => ({
            name: await translate(s.name),
            category: await translate(s.category),
            description: await translate(s.description)
          }))
        )
      );
      setTN(
        await Promise.all(
          tnSchemes.map(async s => ({
            name: await translate(s.name),
            category: await translate(s.category),
            description: await translate(s.description)
          }))
        )
      );
    }
    doTranslateSchemes();
  }, [translate]);

  const problemSolutionData = [
    {
      problem: "Low income",
      scheme: "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
      reason: "Direct cash flow support"
    },
    {
      problem: "Crop loss risk",
      scheme: "Pradhan Mantri Fasal Bima Yojana (PMFBY)",
      reason: "Insurance against losses"
    },
    {
      problem: "Lack of credit",
      scheme: "Kisan Credit Card (KCC)",
      reason: "Easy access to loans"
    },
    {
      problem: "Poor irrigation",
      scheme: "Pradhan Mantri Krishi Sinchayee Yojana (PMKSY)",
      reason: "Efficient water usage"
    },
    {
      problem: "Soil degradation",
      scheme: "Soil Health Card Scheme",
      reason: "Better nutrient management"
    },
    {
      problem: "Market inefficiency",
      scheme: "National Agriculture Market (e-NAM)",
      reason: "Transparent pricing"
    }
  ];

  return (
    <>
      <div style={styles.bg} />
      <div style={styles.topRight}>
        <button style={styles.backBtn} onClick={() => navigate("/home")}>
          <span role="img" aria-label="back">🔙</span> Back
        </button>
      </div>
      <div style={styles.card}>
        <SchemeTable title={tableTitles.central} schemes={central} schemeHeaders={schemeHeaders} />
        <SchemeTable title={tableTitles.tn} schemes={tn} schemeHeaders={schemeHeaders} />
        <ProblemSolutionTable title="Problem → Scheme Mapping" data={problemSolutionData} />
      </div>
    </>
  );
}
