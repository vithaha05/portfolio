import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";
import { siteConfig } from "@/data/site";

export const alt = siteConfig.title;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  const internship = profile.experience[0];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background: "linear-gradient(135deg, #0f0e0c 0%, #161410 55%, #1e1b16 100%)",
          color: "#F5F0E8",
          fontFamily: "sans-serif",
          border: "6px solid #0054e3",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              padding: "10px 20px",
              borderRadius: "8px",
              background: "linear-gradient(180deg, #1f65d6 0%, #0a246a 100%)",
              color: "#ffffff",
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            <span>{siteConfig.shortName}</span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "10px 18px",
              borderRadius: "999px",
              border: "1px solid rgba(74, 222, 128, 0.45)",
              background: "rgba(34, 197, 94, 0.12)",
              color: "#86efac",
              fontSize: 20,
              fontWeight: 600,
            }}
          >
            <span>{profile.availability.label}</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: 64,
              fontWeight: 800,
              lineHeight: 1.08,
              color: "#F5F0E8",
            }}
          >
            {profile.fullName}
          </div>
          <div
            style={{
              fontSize: 32,
              fontWeight: 700,
              color: "#F59E0B",
            }}
          >
            {profile.subtitle}
          </div>
          <div
            style={{
              fontSize: 24,
              lineHeight: 1.4,
              color: "#C4B9A8",
              maxWidth: "960px",
            }}
          >
            {profile.heroSummary}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(245, 158, 11, 0.25)",
            paddingTop: "24px",
            fontSize: 20,
            color: "#9A8F7E",
          }}
        >
          <span>
            {internship
              ? `${internship.role} @ ${internship.organization}`
              : profile.location}
          </span>
          <span style={{ color: "#F59E0B", fontWeight: 600 }}>
            {siteConfig.url.replace(/^https?:\/\//, "")}
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
