import { useState, useRef, useCallback } from "react";
import { Upload, FileText, Image, X, CheckCircle } from "lucide-react";

export default function ReportUploader({ onFileSelect, isAnalyzing }) {
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const fileInputRef = useRef(null);

  const handleFile = useCallback((file) => {
    if (!file) return;
    const allowed = ["application/pdf", "image/png", "image/jpeg", "image/jpg", "image/webp"];
    if (!allowed.includes(file.type)) {
      alert("Please upload a PDF or image file (PNG, JPG, WEBP).");
      return;
    }
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target.result);
      onFileSelect && onFileSelect(file, e.target.result);
    };
    reader.readAsDataURL(file);
  }, [onFileSelect]);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  }, [handleFile]);

  const onInputChange = (e) => handleFile(e.target.files[0]);
  const clearFile = () => { setSelectedFile(null); setPreview(null); };

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif" }}>
      {!selectedFile ? (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => fileInputRef.current?.click()}
          style={{
            border: `2px dashed ${dragOver ? "#00d4aa" : "rgba(0,212,170,0.25)"}`,
            borderRadius: "16px",
            padding: "48px 24px",
            textAlign: "center",
            cursor: "pointer",
            background: dragOver
              ? "rgba(0,212,170,0.06)"
              : "rgba(255,255,255,0.02)",
            transition: "all 0.3s",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Animated background glow */}
          <div style={{
            position: "absolute", inset: 0,
            background: "radial-gradient(ellipse at center, rgba(0,212,170,0.04) 0%, transparent 70%)",
            pointerEvents: "none",
          }} />

          <div style={{
            width: "72px", height: "72px",
            background: "linear-gradient(135deg, rgba(0,212,170,0.15), rgba(0,119,255,0.15))",
            border: "1px solid rgba(0,212,170,0.3)",
            borderRadius: "20px",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 20px",
            transition: "transform 0.2s",
            transform: dragOver ? "scale(1.1)" : "scale(1)",
          }}>
            <Upload size={32} color="#00d4aa" />
          </div>

          <h3 style={{
            color: "#fff",
            fontSize: "18px",
            fontWeight: "600",
            margin: "0 0 8px",
            fontFamily: "'Syne', sans-serif",
          }}>
            Drop your medical report here
          </h3>
          <p style={{ color: "rgba(255,255,255,0.45)", fontSize: "14px", margin: "0 0 20px" }}>
            Supports PDF, PNG, JPG, WEBP — Blood tests, lab reports, diagnostics
          </p>

          <div style={{ display: "flex", justifyContent: "center", gap: "12px", flexWrap: "wrap" }}>
            {[
              { icon: <FileText size={14} />, label: "PDF Reports" },
              { icon: <Image size={14} />, label: "Scanned Images" },
            ].map(item => (
              <span key={item.label} style={{
                display: "flex", alignItems: "center", gap: "6px",
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "20px",
                padding: "6px 14px",
                fontSize: "12px",
                color: "rgba(255,255,255,0.5)",
              }}>
                {item.icon} {item.label}
              </span>
            ))}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,image/*"
            onChange={onInputChange}
            style={{ display: "none" }}
          />
        </div>
      ) : (
        <div style={{
          background: "rgba(0,212,170,0.05)",
          border: "1px solid rgba(0,212,170,0.2)",
          borderRadius: "16px",
          padding: "20px",
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{
                width: "44px", height: "44px",
                background: "rgba(0,212,170,0.15)",
                borderRadius: "12px",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {selectedFile.type === "application/pdf"
                  ? <FileText size={22} color="#00d4aa" />
                  : <Image size={22} color="#00d4aa" />
                }
              </div>
              <div>
                <p style={{ color: "#fff", fontSize: "14px", fontWeight: "600", margin: 0 }}>
                  {selectedFile.name}
                </p>
                <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "12px", margin: 0 }}>
                  {(selectedFile.size / 1024).toFixed(1)} KB · {selectedFile.type.split("/")[1].toUpperCase()}
                </p>
              </div>
            </div>
            {!isAnalyzing && (
              <button
                onClick={clearFile}
                style={{
                  background: "rgba(255,100,100,0.1)",
                  border: "1px solid rgba(255,100,100,0.2)",
                  borderRadius: "8px",
                  padding: "6px",
                  cursor: "pointer",
                  color: "#ff6b6b",
                  display: "flex", alignItems: "center",
                }}
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Image preview */}
          {selectedFile.type !== "application/pdf" && preview && (
            <div style={{
              borderRadius: "10px",
              overflow: "hidden",
              border: "1px solid rgba(255,255,255,0.1)",
              marginBottom: "12px",
            }}>
              <img
                src={preview}
                alt="Report preview"
                style={{ width: "100%", maxHeight: "200px", objectFit: "cover", display: "block" }}
              />
            </div>
          )}

          <div style={{
            display: "flex", alignItems: "center", gap: "6px",
            color: "#00d4aa", fontSize: "13px", fontWeight: "500",
          }}>
            <CheckCircle size={14} />
            File ready for analysis
          </div>
        </div>
      )}
    </div>
  );
}