import { useState } from "react";
import { BookOpen, ChevronDown, ChevronUp, ExternalLink } from "lucide-react";

// ── Education database ────────────────────────────────────────────────────────
const EDUCATION = {
  Anemia: {
    icon: "🩸",
    title: "Anemia (Low Hemoglobin)",
    what: "Anemia means your blood doesn't carry enough oxygen to your body because of low red blood cells or hemoglobin.",
    symptoms: ["Fatigue and weakness", "Pale skin", "Shortness of breath", "Dizziness", "Cold hands and feet"],
    causes: ["Iron deficiency (most common)", "Vitamin B12 or folate deficiency", "Chronic disease", "Blood loss"],
    tips: ["Eat iron-rich foods: spinach, lentils, red meat, beans", "Take vitamin C with iron foods to absorb better", "Avoid tea/coffee with meals (blocks iron absorption)", "Get B12 from eggs, dairy, fish"],
    link: "https://www.nhs.uk/conditions/iron-deficiency-anaemia/",
  },
  Diabetes: {
    icon: "🍬",
    title: "High Blood Sugar / Diabetes",
    what: "High blood sugar means your body isn't processing glucose properly. This can damage organs over time if not managed.",
    symptoms: ["Frequent urination", "Excessive thirst", "Blurred vision", "Slow healing wounds", "Fatigue"],
    causes: ["Type 1: immune system attacks insulin cells", "Type 2: lifestyle, obesity, genetics", "Prediabetes: borderline high sugar"],
    tips: ["Reduce sugar and refined carbs", "Walk 30 minutes daily", "Eat smaller meals more frequently", "Monitor sugar regularly", "Avoid sugary drinks"],
    link: "https://www.nhs.uk/conditions/type-2-diabetes/",
  },
  "High Cholesterol": {
    icon: "🫀",
    title: "High Cholesterol",
    what: "Too much cholesterol in blood can build up in arteries, increasing risk of heart attack and stroke.",
    symptoms: ["Usually no symptoms — detected only by blood test"],
    causes: ["Fatty diet", "Lack of exercise", "Obesity", "Genetics", "Smoking"],
    tips: ["Eat more fiber: oats, fruits, vegetables", "Reduce saturated fats: fried food, butter, red meat", "Exercise 5 days a week", "Quit smoking", "Eat nuts and olive oil"],
    link: "https://www.nhs.uk/conditions/high-cholesterol/",
  },
  "Thyroid Issues": {
    icon: "🦋",
    title: "Thyroid Issues",
    what: "The thyroid gland controls your metabolism. Abnormal TSH means it's overactive (hyperthyroid) or underactive (hypothyroid).",
    symptoms: ["Weight changes (gain or loss)", "Fatigue or restlessness", "Hair loss", "Temperature sensitivity", "Mood changes"],
    causes: ["Autoimmune conditions", "Iodine deficiency", "Genetics", "Stress"],
    tips: ["Eat iodine-rich foods: fish, dairy, iodized salt", "Avoid excessive soy or raw cruciferous vegetables", "Take medication consistently if prescribed", "Regular TSH monitoring every 6 months"],
    link: "https://www.nhs.uk/conditions/thyroid-disease/",
  },
  "Liver Issues": {
    icon: "🫁",
    title: "Liver Function Abnormality",
    what: "Elevated liver enzymes (ALT/AST/ALP) suggest the liver is stressed or damaged and needs attention.",
    symptoms: ["Fatigue", "Yellowing of skin/eyes (jaundice)", "Abdominal pain", "Nausea", "Dark urine"],
    causes: ["Alcohol consumption", "Fatty liver disease", "Medications", "Hepatitis", "Obesity"],
    tips: ["Avoid alcohol completely", "Eat less fatty and fried food", "Exercise regularly", "Stay hydrated", "Avoid unnecessary medications/supplements"],
    link: "https://www.nhs.uk/conditions/liver-disease/",
  },
  "Kidney Issues": {
    icon: "🫘",
    title: "Kidney Function Abnormality",
    what: "High creatinine or BUN levels mean your kidneys are not filtering waste from blood efficiently.",
    symptoms: ["Swelling in legs/ankles", "Fatigue", "Less urination", "Foamy urine", "Nausea"],
    causes: ["Dehydration", "Diabetes complications", "High blood pressure", "Kidney infections"],
    tips: ["Drink 8+ glasses of water daily", "Reduce salt intake", "Control blood pressure and sugar", "Avoid NSAIDs (ibuprofen) regularly", "Low protein diet if advised by doctor"],
    link: "https://www.nhs.uk/conditions/kidney-disease/",
  },
};

// ── Map biomarker names/conditions to education topics ───────────────────────
function getEducationTopic(name, condition) {
  const n = (name + " " + (condition || "")).toLowerCase();
  if (n.includes("hemoglobin") || n.includes("hb") || n.includes("anemia") || n.includes("rbc")) return "Anemia";
  if (n.includes("glucose") || n.includes("sugar") || n.includes("hba1c") || n.includes("diabet")) return "Diabetes";
  if (n.includes("cholesterol") || n.includes("ldl") || n.includes("hdl") || n.includes("triglyceride")) return "High Cholesterol";
  if (n.includes("tsh") || n.includes("thyroid") || n.includes("t3") || n.includes("t4")) return "Thyroid Issues";
  if (n.includes("alt") || n.includes("ast") || n.includes("sgpt") || n.includes("sgot") || n.includes("liver") || n.includes("alp") || n.includes("bilirubin")) return "Liver Issues";
  if (n.includes("creatinine") || n.includes("bun") || n.includes("urea") || n.includes("kidney")) return "Kidney Issues";
  return null;
}

export default function EducationCard({ biomarkers = [], conditions = [] }) {
  const [expanded, setExpanded] = useState({});

  // Collect unique topics from abnormal biomarkers
  const topics = new Set();
  biomarkers
    .filter(b => b.status !== "normal")
    .forEach(b => {
      const t = getEducationTopic(b.name, b.condition);
      if (t) topics.add(t);
    });
  conditions.forEach(c => {
    const t = getEducationTopic("", c);
    if (t) topics.add(t);
  });

  if (topics.size === 0) return null;

  const toggle = (topic) => setExpanded(p => ({ ...p, [topic]: !p[topic] }));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
        <BookOpen size={16} color="#0077ff" />
        <h3 style={{ color: "#fff", fontSize: "15px", fontWeight: "600", margin: 0, fontFamily: "'Syne', sans-serif" }}>
          Learn About Your Conditions
        </h3>
      </div>

      {[...topics].map(topic => {
        const info = EDUCATION[topic];
        if (!info) return null;
        const open = expanded[topic];

        return (
          <div key={topic} style={{
            background: "rgba(0,119,255,0.05)",
            border: "1px solid rgba(0,119,255,0.15)",
            borderRadius: "14px", overflow: "hidden",
            transition: "all 0.3s",
          }}>
            {/* Header */}
            <button
              onClick={() => toggle(topic)}
              style={{
                width: "100%", background: "none", border: "none",
                padding: "14px 18px", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span style={{ fontSize: "20px" }}>{info.icon}</span>
                <span style={{ color: "#fff", fontSize: "14px", fontWeight: "600", fontFamily: "'Syne', sans-serif" }}>
                  {info.title}
                </span>
              </div>
              {open ? <ChevronUp size={16} color="rgba(255,255,255,0.4)" /> : <ChevronDown size={16} color="rgba(255,255,255,0.4)" />}
            </button>

            {/* Content */}
            {open && (
              <div style={{ padding: "0 18px 18px", display: "flex", flexDirection: "column", gap: "14px" }}>
                {/* What is it */}
                <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "13px", lineHeight: "1.7", margin: 0 }}>
                  {info.what}
                </p>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                  {/* Symptoms */}
                  <div style={{ background: "rgba(255,71,87,0.07)", border: "1px solid rgba(255,71,87,0.15)", borderRadius: "10px", padding: "12px" }}>
                    <p style={{ color: "#ff6b7a", fontSize: "11px", fontWeight: "700", letterSpacing: "1px", textTransform: "uppercase", margin: "0 0 8px", fontFamily: "'Syne', sans-serif" }}>Symptoms</p>
                    {info.symptoms.map((s, i) => (
                      <p key={i} style={{ color: "rgba(255,255,255,0.6)", fontSize: "12px", margin: "0 0 4px" }}>• {s}</p>
                    ))}
                  </div>

                  {/* Tips */}
                  <div style={{ background: "rgba(0,212,170,0.07)", border: "1px solid rgba(0,212,170,0.15)", borderRadius: "10px", padding: "12px" }}>
                    <p style={{ color: "#00d4aa", fontSize: "11px", fontWeight: "700", letterSpacing: "1px", textTransform: "uppercase", margin: "0 0 8px", fontFamily: "'Syne', sans-serif" }}>Tips</p>
                    {info.tips.map((t, i) => (
                      <p key={i} style={{ color: "rgba(255,255,255,0.6)", fontSize: "12px", margin: "0 0 4px" }}>✓ {t}</p>
                    ))}
                  </div>
                </div>

                {/* Learn more link */}
                <a
                  href={info.link}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    display: "inline-flex", alignItems: "center", gap: "6px",
                    color: "#0077ff", fontSize: "12px", fontWeight: "500",
                  }}
                >
                  <ExternalLink size={12} /> Learn more on NHS.uk
                </a>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}