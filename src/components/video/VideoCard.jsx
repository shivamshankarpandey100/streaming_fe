import { useNavigate } from "react-router-dom";
import QualityBadge from "./QualityBadge";

export default function VideoCard({ video }) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/watch/${video.id}`)}
      className="relative group cursor-pointer"
    >
      <img
        src={video.thumbnail}
        className="rounded-lg group-hover:opacity-0 transition"
      />

      {/* Hover Preview */}
      <video
        src={video.previewUrl}
        muted
        loop
        className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition"
        onMouseEnter={(e) => e.target.play()}
        onMouseLeave={(e) => e.target.pause()}
      />

      <QualityBadge label="HD" />
    </div>
  );
}
