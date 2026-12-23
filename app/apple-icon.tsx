import { ImageResponse } from "next/og";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "flex-end",
          background: "#ffffff",
          borderRadius: 112,
          padding: 96,
          gap: 28,
        }}
      >
        <div style={{ flex: 1, height: 154, background: "#1c5b49", borderRadius: 18 }} />
        <div style={{ flex: 1, height: 231, background: "#1c5b49", borderRadius: 18 }} />
        <div style={{ flex: 1, height: 320, background: "#1c5b49", borderRadius: 18 }} />
      </div>
    ),
    { ...size }
  );
}
