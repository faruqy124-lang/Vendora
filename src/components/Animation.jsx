import "./Animation.css";

export default function ClassicLoader({ size = 40, color = "#6c5ce7" }) {
  return (
    <div
      className="classic-loader"
      style={{
        width: size,
        height: size,
        borderColor: color,
        borderTopColor: "transparent",
        borderWidth: Math.max(2, Math.round(size / 10)),
      }}
    />
  );
}