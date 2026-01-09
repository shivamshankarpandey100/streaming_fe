export default function QualityBadge({ label }) {
  return (
    <span className="absolute top-2 right-2 bg-black/70 text-xs px-2 py-1 rounded">
      {label}
    </span>
  );
}
