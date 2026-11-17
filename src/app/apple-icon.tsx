import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#111113",
          borderRadius: 40,
        }}
      >
        <svg
          width="112"
          height="112"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M9.5 8.5H16.2C20.6183 8.5 23.5 11.4 23.5 16C23.5 20.6 20.6183 23.5 16.2 23.5H9.5V8.5Z"
            stroke="#F3F1ED"
            strokeWidth="2.75"
            strokeLinejoin="round"
          />
          <circle cx="15.8" cy="16" r="2.6" fill="#C87A4B" />
        </svg>
      </div>
    ),
    { ...size },
  );
}
