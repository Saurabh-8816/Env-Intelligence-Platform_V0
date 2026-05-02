import { useState } from "react";

const COLORS = {
  blue: {
    bg: "#EFF6FF",
    border: "#3B82F6",
    header: "#1D4ED8",
    headerBg: "#DBEAFE",
    node: "#FFFFFF",
    nodeBorder: "#3B82F6",
    nodeText: "#1E3A5F",
    icon: "#2563EB",
  },
  green: {
    bg: "#F0FDF4",
    border: "#22C55E",
    header: "#15803D",
    headerBg: "#DCFCE7",
    node: "#FFFFFF",
    nodeBorder: "#22C55E",
    nodeText: "#14532D",
    icon: "#16A34A",
  },
  teal: {
    bg: "#F0FDFA",
    border: "#14B8A6",
    header: "#0F766E",
    headerBg: "#CCFBF1",
    node: "#FFFFFF",
    nodeBorder: "#14B8A6",
    nodeText: "#134E4A",
    icon: "#0D9488",
  },
  purple: {
    bg: "#FAF5FF",
    border: "#A855F7",
    header: "#7E22CE",
    headerBg: "#F3E8FF",
    node: "#FFFFFF",
    nodeBorder: "#A855F7",
    nodeText: "#3B0764",
    icon: "#9333EA",
  },
  orange: {
    bg: "#FFF7ED",
    border: "#F97316",
    header: "#C2410C",
    headerBg: "#FFEDD5",
    node: "#FFFFFF",
    nodeBorder: "#F97316",
    nodeText: "#431407",
    icon: "#EA580C",
  },
};

interface NodeProps {
  label: string;
  sublabel?: string;
  icon: string;
  color: keyof typeof COLORS;
  highlight?: boolean;
}

function DiagramNode({ label, sublabel, icon, color, highlight }: NodeProps) {
  const c = COLORS[color];
  return (
    <div
      style={{
        background: highlight ? c.headerBg : c.node,
        border: `1.5px solid ${c.nodeBorder}`,
        borderRadius: 10,
        padding: "8px 10px",
        display: "flex",
        alignItems: "flex-start",
        gap: 8,
        boxShadow: highlight
          ? `0 2px 8px ${c.nodeBorder}33`
          : "0 1px 3px rgba(0,0,0,0.07)",
        minWidth: 0,
      }}
      data-testid={`node-${label.toLowerCase().replace(/\s+/g, "-")}`}
    >
      <span style={{ fontSize: 16, flexShrink: 0, marginTop: 1 }}>{icon}</span>
      <div>
        <div
          style={{
            fontSize: 11.5,
            fontWeight: 600,
            color: c.nodeText,
            lineHeight: 1.3,
          }}
        >
          {label}
        </div>
        {sublabel && (
          <div
            style={{
              fontSize: 10,
              color: c.nodeText,
              opacity: 0.7,
              marginTop: 2,
              lineHeight: 1.3,
            }}
          >
            {sublabel}
          </div>
        )}
      </div>
    </div>
  );
}

interface SectionProps {
  title: string;
  subtitle?: string;
  color: keyof typeof COLORS;
  children: React.ReactNode;
  width?: number | string;
}

function Section({ title, subtitle, color, children, width }: SectionProps) {
  const c = COLORS[color];
  return (
    <div
      style={{
        background: c.bg,
        border: `2px solid ${c.border}`,
        borderRadius: 14,
        overflow: "hidden",
        width: width ?? "auto",
        flexShrink: 0,
        boxShadow: `0 2px 12px ${c.border}22`,
      }}
    >
      <div
        style={{
          background: c.headerBg,
          borderBottom: `2px solid ${c.border}`,
          padding: "10px 14px 8px",
        }}
      >
        <div
          style={{
            fontSize: 12.5,
            fontWeight: 700,
            color: c.header,
            letterSpacing: "0.03em",
            textTransform: "uppercase",
          }}
        >
          {title}
        </div>
        {subtitle && (
          <div style={{ fontSize: 10.5, color: c.header, opacity: 0.75, marginTop: 2 }}>
            {subtitle}
          </div>
        )}
      </div>
      <div style={{ padding: "12px 12px" }}>{children}</div>
    </div>
  );
}

function Arrow({
  label,
  vertical = false,
  color = "#6B7280",
}: {
  label?: string;
  vertical?: boolean;
  color?: string;
}) {
  if (vertical) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 2,
          margin: "4px 0",
        }}
      >
        {label && (
          <span
            style={{
              fontSize: 9,
              color: "#6B7280",
              fontWeight: 500,
              background: "#F9FAFB",
              padding: "1px 5px",
              borderRadius: 4,
              border: "1px solid #E5E7EB",
              whiteSpace: "nowrap",
            }}
          >
            {label}
          </span>
        )}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ width: 2, height: 14, background: color, borderRadius: 1 }} />
          <div
            style={{
              width: 0,
              height: 0,
              borderLeft: "5px solid transparent",
              borderRight: "5px solid transparent",
              borderTop: `7px solid ${color}`,
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 4,
        flexShrink: 0,
        padding: "0 2px",
      }}
    >
      <div style={{ width: 16, height: 2, background: color, borderRadius: 1 }} />
      {label && (
        <span
          style={{
            fontSize: 9,
            color: "#6B7280",
            fontWeight: 500,
            background: "#F9FAFB",
            padding: "1px 5px",
            borderRadius: 4,
            border: "1px solid #E5E7EB",
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </span>
      )}
      <div
        style={{
          width: 0,
          height: 0,
          borderTop: "5px solid transparent",
          borderBottom: "5px solid transparent",
          borderLeft: `7px solid ${color}`,
        }}
      />
    </div>
  );
}

function MLPipelineLabel({ step, label }: { step: string; label: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        marginBottom: 4,
      }}
    >
      <div
        style={{
          background: "#1D4ED8",
          color: "white",
          fontSize: 9,
          fontWeight: 700,
          width: 18,
          height: 18,
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        {step}
      </div>
      <span style={{ fontSize: 9.5, color: "#4B5563", fontWeight: 500 }}>{label}</span>
    </div>
  );
}

export default function ArchitectureDiagram() {
  const [activeSection, setActiveSection] = useState<string | null>(null);

  return (
    <div
      style={{
        background: "#FFFFFF",
        minHeight: "100vh",
        fontFamily: "'Inter', -apple-system, sans-serif",
        padding: "24px",
      }}
    >
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 8 }}>
          <span style={{ fontSize: 28 }}>🌿</span>
          <h1
            style={{
              fontSize: 22,
              fontWeight: 800,
              color: "#1E3A5F",
              letterSpacing: "-0.02em",
              margin: 0,
            }}
          >
            Environmental Intelligence Platform
          </h1>
          <span style={{ fontSize: 28 }}>💧</span>
        </div>
        <p style={{ fontSize: 12.5, color: "#6B7280", margin: "0 0 10px", fontWeight: 500 }}>
          System Architecture &amp; Event Flow Diagram — Final Year Engineering Presentation
        </p>

        {/* ML Pipeline breadcrumb */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 4,
            flexWrap: "wrap",
            padding: "8px 16px",
            background: "#F0F9FF",
            borderRadius: 10,
            border: "1.5px solid #BAE6FD",
            width: "fit-content",
            margin: "0 auto",
          }}
        >
          <span style={{ fontSize: 10, fontWeight: 700, color: "#0369A1", marginRight: 6 }}>ML PIPELINE:</span>
          {[
            "Data Collection",
            "Data Preprocessing",
            "Model Training",
            "Model Evaluation",
            "Model Deployment",
            "User Inference",
          ].map((step, i, arr) => (
            <div key={step} style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span
                style={{
                  fontSize: 9.5,
                  fontWeight: 600,
                  color: "#0C4A6E",
                  background: "#E0F2FE",
                  padding: "2px 7px",
                  borderRadius: 5,
                  border: "1px solid #7DD3FC",
                }}
              >
                {step}
              </span>
              {i < arr.length - 1 && (
                <span style={{ fontSize: 11, color: "#0369A1", fontWeight: 700 }}>→</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Main diagram — horizontal flow */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          gap: 0,
          overflowX: "auto",
          paddingBottom: 16,
          minWidth: "max-content",
          margin: "0 auto",
        }}
      >
        {/* ═══════════════════ SECTION 1: DATA SOURCES ═══════════════════ */}
        <Section title="① Data Sources" subtitle="Collection Layer" color="blue" width={188}>
          <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
            <DiagramNode icon="🏭" label="CPCB Water Quality Dataset" sublabel="historical data" color="blue" />
            <DiagramNode icon="🌫️" label="OpenAQ Air Quality Dataset" sublabel="historical data" color="blue" />
            <DiagramNode icon="⛅" label="Weather API" sublabel="real-time feed" color="blue" />
            <DiagramNode icon="📜" label="Environmental Regulations Corpus" sublabel="static corpus" color="blue" />
            <DiagramNode icon="📄" label="User Uploaded EIA PDFs" sublabel="user uploads" color="blue" highlight />
          </div>
        </Section>

        {/* Arrow: Data Sources → Pipeline */}
        <div style={{ display: "flex", alignItems: "center", alignSelf: "center", padding: "0 4px" }}>
          <Arrow label="raw data" color="#2563EB" />
        </div>

        {/* ═══════════════════ SECTION 2: ML TRAINING PIPELINE ═══════════════════ */}
        <Section title="② ML Training Pipeline" subtitle="Processing & Training" color="green" width={220}>
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {/* Step 1 */}
            <MLPipelineLabel step="1" label="DATA COLLECTION" />
            <DiagramNode icon="📥" label="Data Ingestion Module" sublabel="batch + streaming" color="green" />
            <Arrow vertical label="raw records" color="#16A34A" />

            {/* Step 2 */}
            <MLPipelineLabel step="2" label="DATA PREPROCESSING" />
            <DiagramNode icon="🧹" label="Data Cleaning & Preprocessing" sublabel="null handling, normalization" color="green" />
            <Arrow vertical label="clean data" color="#16A34A" />

            {/* Step 3 */}
            <MLPipelineLabel step="3" label="FEATURE ENGINEERING" />
            <DiagramNode icon="⚙️" label="Feature Engineering" sublabel="lag features, rolling stats" color="green" />
            <Arrow vertical label="feature matrix" color="#16A34A" />

            {/* Step 4 */}
            <MLPipelineLabel step="4" label="TRAIN / TEST SPLIT" />
            <DiagramNode icon="✂️" label="Train / Test Split" sublabel="80/20, stratified" color="green" />
            <Arrow vertical label="train set" color="#16A34A" />

            {/* Step 5 — two models side by side */}
            <MLPipelineLabel step="5" label="MODEL TRAINING" />
            <div style={{ display: "flex", gap: 6 }}>
              <div style={{ flex: 1 }}>
                <DiagramNode icon="💧" label="Water Quality Model" sublabel="LSTM / XGBoost" color="green" highlight />
              </div>
              <div style={{ flex: 1 }}>
                <DiagramNode icon="💨" label="AQI Prediction Model" sublabel="LSTM / RF" color="green" highlight />
              </div>
            </div>
            <Arrow vertical label="predictions" color="#16A34A" />

            {/* Step 6 */}
            <MLPipelineLabel step="6" label="MODEL EVALUATION" />
            <DiagramNode icon="📊" label="Model Evaluation" sublabel="Accuracy · F1 · RMSE · MAE" color="green" />
            <Arrow vertical label="trained model" color="#16A34A" />

            {/* Step 7 */}
            <MLPipelineLabel step="7" label="MODEL DEPLOYMENT" />
            <DiagramNode icon="🗃️" label="Model Registry / Saved Models" sublabel="versioned artifacts" color="green" highlight />
          </div>
        </Section>

        {/* Arrow: Pipeline → Deployment */}
        <div style={{ display: "flex", alignItems: "center", alignSelf: "center", padding: "0 4px" }}>
          <Arrow label="trained model" color="#16A34A" />
        </div>

        {/* ═══════════════════ SECTION 3: DEPLOYMENT & AI SERVICES ═══════════════════ */}
        <Section title="③ Deployment & AI Services" subtitle="Backend Infrastructure" color="teal" width={226}>
          <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
            <DiagramNode icon="🚀" label="FastAPI Backend Server" sublabel="REST · async Python" color="teal" highlight />
            <DiagramNode icon="🔐" label="Authentication Service" sublabel="JWT · OAuth 2.0" color="teal" />
            <DiagramNode icon="🤖" label="Prediction Service" sublabel="model inference endpoint" color="teal" highlight />

            {/* NLP/RAG Service with sub-components */}
            <div
              style={{
                border: "1.5px dashed #0D9488",
                borderRadius: 10,
                padding: "8px 8px 10px",
                background: "#F0FDFA",
              }}
            >
              <div
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  color: "#0F766E",
                  marginBottom: 7,
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                }}
              >
                <span>🧠</span> NLP / RAG Service
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                <DiagramNode icon="📄" label="PDF Text Extractor" sublabel="PyMuPDF / pdfplumber" color="teal" />
                <Arrow vertical color="#0D9488" />
                <DiagramNode icon="✂️" label="Text Chunking" sublabel="semantic segmentation" color="teal" />
                <Arrow vertical color="#0D9488" />
                <DiagramNode icon="🔢" label="Embedding Generator" sublabel="sentence-transformers" color="teal" />
                <Arrow vertical color="#0D9488" />
                <DiagramNode icon="🗄️" label="Vector Database" sublabel="ChromaDB / FAISS" color="teal" highlight />
                <Arrow vertical color="#0D9488" />
                <DiagramNode icon="💬" label="LLM Response Generator" sublabel="GPT-4 / LLaMA · RAG chain" color="teal" highlight />
              </div>
            </div>
          </div>
        </Section>

        {/* Arrow: Deployment → Frontend */}
        <div style={{ display: "flex", alignItems: "center", alignSelf: "center", padding: "0 4px" }}>
          <Arrow label="API response" color="#0D9488" />
        </div>

        {/* ═══════════════════ SECTION 4: FRONTEND LAYER ═══════════════════ */}
        <Section title="④ Frontend Layer" subtitle="User Interface" color="purple" width={196}>
          <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
            <DiagramNode icon="⚛️" label="React Web App" sublabel="TypeScript · Vite" color="purple" highlight />
            <DiagramNode icon="📱" label="Android App" sublabel="React Native / Expo" color="purple" />
            <div style={{ height: 4 }} />
            <div
              style={{
                borderTop: "1px dashed #C084FC",
                paddingTop: 8,
                display: "flex",
                flexDirection: "column",
                gap: 6,
              }}
            >
              <span style={{ fontSize: 9.5, fontWeight: 700, color: "#7E22CE", marginBottom: 2 }}>UI COMPONENTS</span>
              <DiagramNode icon="📈" label="Dashboard UI" sublabel="charts · live metrics" color="purple" />
              <DiagramNode icon="📤" label="File Upload Interface" sublabel="drag-drop · EIA PDFs" color="purple" />
              <DiagramNode icon="💬" label="AI Chat Interface" sublabel="environmental Q&A" color="purple" highlight />
              <DiagramNode icon="🗺️" label="Visualization Panel" sublabel="maps · heatmaps · trends" color="purple" />
            </div>
          </div>
        </Section>

        {/* Arrow: Frontend → User */}
        <div style={{ display: "flex", alignItems: "center", alignSelf: "center", padding: "0 4px" }}>
          <Arrow label="AI response" color="#9333EA" />
        </div>

        {/* ═══════════════════ SECTION 5: USER INTERACTION ═══════════════════ */}
        <Section title="⑤ User Interaction" subtitle="End-User Layer" color="orange" width={182}>
          <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
            <DiagramNode icon="👤" label="User" sublabel="environmental engineer / citizen" color="orange" highlight />
            <div style={{ height: 2 }} />
            <div
              style={{
                borderTop: "1px dashed #FB923C",
                paddingTop: 8,
                display: "flex",
                flexDirection: "column",
                gap: 6,
              }}
            >
              <span style={{ fontSize: 9.5, fontWeight: 700, color: "#C2410C", marginBottom: 2 }}>USER ACTIONS</span>
              <DiagramNode icon="📤" label="Upload EIA Report" sublabel="PDF → NLP pipeline" color="orange" />
              <DiagramNode icon="📊" label="View AQI / Water Predictions" sublabel="real-time predictions" color="orange" highlight />
              <DiagramNode icon="🤔" label="Ask Environmental Questions" sublabel="prediction request → AI" color="orange" />
              <DiagramNode icon="🔔" label="Receive Alerts & Insights" sublabel="threshold · push · email" color="orange" highlight />
            </div>
          </div>
        </Section>
      </div>

      {/* Inference vs Training Pipeline note */}
      <div
        style={{
          marginTop: 20,
          display: "flex",
          gap: 12,
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        {/* Training path */}
        <div
          style={{
            background: "#F0FDF4",
            border: "1.5px solid #86EFAC",
            borderRadius: 10,
            padding: "10px 16px",
            maxWidth: 400,
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 700, color: "#15803D", marginBottom: 6 }}>
            🏋️ Training Pipeline (Offline)
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4, flexWrap: "wrap" }}>
            {["Data Sources", "→ Ingestion", "→ Preprocessing", "→ Feature Eng.", "→ Train/Test Split", "→ Model Training", "→ Evaluation", "→ Model Registry"].map(
              (step) => (
                <span
                  key={step}
                  style={{
                    fontSize: 9.5,
                    background: "#DCFCE7",
                    color: "#166534",
                    padding: "2px 6px",
                    borderRadius: 5,
                    fontWeight: 500,
                  }}
                >
                  {step}
                </span>
              )
            )}
          </div>
        </div>

        {/* Inference path */}
        <div
          style={{
            background: "#F0FDFA",
            border: "1.5px solid #5EEAD4",
            borderRadius: 10,
            padding: "10px 16px",
            maxWidth: 480,
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 700, color: "#0F766E", marginBottom: 6 }}>
            ⚡ Inference Pipeline (Online)
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4, flexWrap: "wrap" }}>
            {["User Request", "→ Frontend", "→ FastAPI", "→ Prediction Service / RAG", "→ Saved Model / Vector DB", "→ AI Response", "→ User"].map(
              (step) => (
                <span
                  key={step}
                  style={{
                    fontSize: 9.5,
                    background: "#CCFBF1",
                    color: "#134E4A",
                    padding: "2px 6px",
                    borderRadius: 5,
                    fontWeight: 500,
                  }}
                >
                  {step}
                </span>
              )
            )}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div
        style={{
          marginTop: 16,
          display: "flex",
          gap: 10,
          justifyContent: "center",
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <span style={{ fontSize: 10, color: "#9CA3AF", fontWeight: 600, marginRight: 4 }}>LEGEND:</span>
        {[
          { color: "#2563EB", label: "Data Collection" },
          { color: "#16A34A", label: "ML Training" },
          { color: "#0D9488", label: "Deployment / AI Services" },
          { color: "#9333EA", label: "Frontend" },
          { color: "#EA580C", label: "User Layer" },
        ].map(({ color, label }) => (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: 3,
                background: color,
              }}
            />
            <span style={{ fontSize: 10, color: "#6B7280", fontWeight: 500 }}>{label}</span>
          </div>
        ))}
        <div style={{ display: "flex", alignItems: "center", gap: 5, marginLeft: 8 }}>
          <div style={{ width: 16, height: 1.5, background: "#6B7280", borderRadius: 1 }} />
          <div
            style={{
              width: 0,
              height: 0,
              borderTop: "4px solid transparent",
              borderBottom: "4px solid transparent",
              borderLeft: "5px solid #6B7280",
            }}
          />
          <span style={{ fontSize: 10, color: "#6B7280", fontWeight: 500 }}>Data Flow</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <div
            style={{
              width: 16,
              border: "1px dashed #6B7280",
            }}
          />
          <span style={{ fontSize: 10, color: "#6B7280", fontWeight: 500 }}>Sub-module boundary</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: 3,
              background: "#E0F2FE",
              border: "1.5px solid #38BDF8",
            }}
          />
          <span style={{ fontSize: 10, color: "#6B7280", fontWeight: 500 }}>Key component</span>
        </div>
      </div>

      {/* Footer */}
      <div style={{ textAlign: "center", marginTop: 20 }}>
        <span
          style={{
            fontSize: 10,
            color: "#D1D5DB",
            fontWeight: 500,
            letterSpacing: "0.05em",
          }}
        >
          Environmental Intelligence Platform · System Architecture Diagram · Final Year Engineering Project
        </span>
      </div>
    </div>
  );
}
