import { ImageResponse } from "next/og";
import { NATIONAL_ALL_OCCUPATIONS as US } from "@/lib/blsData";
import { fmt } from "@/lib/format";

export const alt = "RankMySalary: see how your pay compares";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  const bands = [0.15, 0.3, 0.5, 0.7, 0.85, 1];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#f1f4f0", padding: "72px 80px" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 88, fontWeight: 700, color: "#15201b", letterSpacing: "-0.02em" }}>Where does your pay sit?</div>
          <div style={{ display: "flex", fontSize: 34, color: "#38463f", marginTop: 20 }}>Compare it with your job and state, using US government data</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", height: 84 }}>
            {bands.map((o) => (
              <div key={o} style={{ display: "flex", flex: 1, background: "#1c5b49", opacity: o }} />
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, color: "#38463f", marginTop: 16 }}>
            <span>10th: {fmt(US.p10)}</span>
            <span>Median: {fmt(US.p50)}</span>
            <span>90th: {fmt(US.p90)}</span>
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 32, fontWeight: 700, color: "#1c5b49" }}>rankmysalary.com</div>
      </div>
    ),
    size,
  );
}
