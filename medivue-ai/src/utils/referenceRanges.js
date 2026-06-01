// Standard medical reference ranges
export const referenceRanges = {
  // CBC
  "Hemoglobin":        { male: [13.5, 17.5], female: [12.0, 15.5], unit: "g/dL" },
  "RBC":               { male: [4.5, 5.9],   female: [4.0, 5.2],   unit: "million/µL" },
  "WBC":               { both: [4000, 11000],                        unit: "/µL" },
  "Platelets":         { both: [150000, 400000],                     unit: "/µL" },
  "Hematocrit":        { male: [41, 53],      female: [36, 46],      unit: "%" },
  "MCV":               { both: [80, 100],                            unit: "fL" },
  "MCH":               { both: [27, 33],                             unit: "pg" },
  "MCHC":              { both: [32, 36],                             unit: "g/dL" },
  "Neutrophils":       { both: [40, 70],                             unit: "%" },
  "Lymphocytes":       { both: [20, 40],                             unit: "%" },
  "Eosinophils":       { both: [1, 4],                               unit: "%" },
  "Monocytes":         { both: [2, 8],                               unit: "%" },

  // Blood Sugar
  "Fasting Glucose":   { both: [70, 100],   unit: "mg/dL" },
  "Random Glucose":    { both: [70, 140],   unit: "mg/dL" },
  "HbA1c":            { both: [4.0, 5.6],  unit: "%" },
  "Post Prandial":     { both: [70, 140],   unit: "mg/dL" },

  // Lipid Panel
  "Total Cholesterol": { both: [0, 200],    unit: "mg/dL" },
  "LDL":              { both: [0, 100],     unit: "mg/dL" },
  "HDL":              { male: [40, 60],     female: [50, 60], unit: "mg/dL" },
  "Triglycerides":    { both: [0, 150],     unit: "mg/dL" },
  "VLDL":             { both: [2, 30],      unit: "mg/dL" },

  // Liver Function
  "ALT":              { both: [7, 56],      unit: "U/L" },
  "AST":              { both: [10, 40],     unit: "U/L" },
  "ALP":              { both: [44, 147],    unit: "U/L" },
  "Bilirubin Total":  { both: [0.1, 1.2],  unit: "mg/dL" },
  "Albumin":          { both: [3.4, 5.4],  unit: "g/dL" },
  "Total Protein":    { both: [6.0, 8.3],  unit: "g/dL" },

  // Kidney Function
  "Creatinine":       { male: [0.7, 1.3],  female: [0.6, 1.1], unit: "mg/dL" },
  "Urea":             { both: [7, 20],     unit: "mg/dL" },
  "BUN":              { both: [7, 20],     unit: "mg/dL" },
  "Uric Acid":        { male: [3.4, 7.0],  female: [2.4, 6.0], unit: "mg/dL" },

  // Thyroid
  "TSH":              { both: [0.4, 4.0],  unit: "mIU/L" },
  "T3":               { both: [80, 200],   unit: "ng/dL" },
  "T4":               { both: [5.0, 12.0], unit: "µg/dL" },

  // Electrolytes
  "Sodium":           { both: [136, 145],  unit: "mEq/L" },
  "Potassium":        { both: [3.5, 5.1],  unit: "mEq/L" },
  "Calcium":          { both: [8.5, 10.5], unit: "mg/dL" },
  "Chloride":         { both: [98, 106],   unit: "mEq/L" },

  // Iron Studies
  "Serum Iron":       { male: [65, 175],   female: [50, 170], unit: "µg/dL" },
  "Ferritin":         { male: [24, 336],   female: [11, 307], unit: "ng/mL" },

  // Vitamins
  "Vitamin D":        { both: [30, 100],   unit: "ng/mL" },
  "Vitamin B12":      { both: [200, 900],  unit: "pg/mL" },
};

export function getRange(markerName, gender = "both") {
  const normalized = Object.keys(referenceRanges).find(
    k => k.toLowerCase() === markerName.toLowerCase()
  );
  if (!normalized) return null;
  const r = referenceRanges[normalized];
  if (r.both) return { min: r.both[0], max: r.both[1], unit: r.unit };
  if (gender === "male" && r.male) return { min: r.male[0], max: r.male[1], unit: r.unit };
  if (gender === "female" && r.female) return { min: r.female[0], max: r.female[1], unit: r.unit };
  return { min: (r.male?.[0] || r.female?.[0]), max: (r.male?.[1] || r.female?.[1]), unit: r.unit };
}