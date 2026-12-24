import { ImageResponse } from "next/og";

export const alt = "UnityWebWorks School ERP — Parent Communication & Automation";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          backgroundImage: "linear-gradient(to bottom right, #0b2545, #123a6b)",
          color: "#fff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 64,
              height: 64,
              borderRadius: 14,
              backgroundColor: "rgba(255,255,255,0.12)",
              fontSize: 32,
              fontWeight: 700,
            }}
          >
            U
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 28, fontWeight: 600 }}>UnityWebWorks</span>
            <span style={{ fontSize: 20, color: "#cbd5e1" }}>School ERP</span>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 48,
            fontSize: 56,
            fontWeight: 700,
            lineHeight: 1.15,
            maxWidth: 1000,
          }}
        >
          School ERP, Parent Communication &amp; Automation — All in One Platform
        </div>
        <div style={{ display: "flex", marginTop: 32, fontSize: 26, color: "#cbd5e1" }}>
          Admissions · Fees · Attendance · WhatsApp Automation
        </div>
      </div>
    ),
    { ...size }
  );
}
