import { ImageResponse } from "next/og";

export const alt = "RU’YA AMMAN — Smart City Operations Platform";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #062c22 0%, #0b4635 55%, #109668 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "28px",
          }}
        >
          <div
            style={{
              width: "104px",
              height: "104px",
              borderRadius: "24px",
              background: "#109668",
              border: "3px solid rgba(255, 255, 255, 0.28)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 16px 40px rgba(0, 0, 0, 0.25)",
            }}
          >
            <svg
              width="60"
              height="60"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
              <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
            </svg>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <div
              style={{
                fontSize: "20px",
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: "#a7f3d0",
                fontWeight: 600,
              }}
            >
              SMART CITY PLATFORM
            </div>
            <div
              style={{
                fontSize: "52px",
                fontWeight: 700,
                letterSpacing: "-0.02em",
              }}
            >
              RU&apos;YA AMMAN
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
          }}
        >
          <div
            style={{
              fontSize: "34px",
              fontWeight: 600,
              lineHeight: 1.35,
              color: "#ecfdf5",
              maxWidth: "920px",
            }}
          >
            Smart city cleaning, workforce attendance, fleet tracking, and waste operations.
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
              fontSize: "22px",
              color: "#a7f3d0",
            }}
          >
            <span>Operations Dashboard</span>
            <span>•</span>
            <span>Field Workforce</span>
            <span>•</span>
            <span>Fleet &amp; Routes</span>
            <span>•</span>
            <span>Citizen Portal</span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
