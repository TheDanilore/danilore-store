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
          background: "#1D4ED8",
          borderRadius: 42,
        }}
      >
        <svg
          width="124"
          height="124"
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M14 10.5C14 8.84 15.34 7.5 17 7.5H19C20.66 7.5 22 8.84 22 10.5"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinecap="round"
            opacity="0.9"
          />
          <path
            d="M11 11.5H17.8C22.4 11.5 25.5 14.4 25.5 19C25.5 23.6 22.4 26.5 17.8 26.5H11V11.5Z"
            stroke="#FFFFFF"
            strokeWidth="2.75"
            strokeLinejoin="round"
          />
          <path
            d="M17.5 15.2L18.45 17.85L21.1 18.8L18.45 19.75L17.5 22.4L16.55 19.75L13.9 18.8L16.55 17.85L17.5 15.2Z"
            fill="#93C5FD"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}
