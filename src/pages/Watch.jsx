import { useParams, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import VideoPlayer from "../components/video/VideoPlayer";
import { getContentById } from "../api/catalogApi";
import { getVideoById } from "../api/streamApi";

export default function Watch() {
  const { id } = useParams();
  const location = useLocation();
  const [title, setTitle] = useState(location.state?.title || "Video");

  useEffect(() => {
    // Try to fetch video title if not provided in state
    if (!location.state?.title) {
      loadVideoInfo();
    }
  }, [id]);

  const loadVideoInfo = async () => {
    try {
      // Try catalog service first
      const content = await getContentById(id);
      if (content?.title) {
        setTitle(content.title);
        return;
      }
    } catch {
      // Ignore catalog error
    }

    try {
      // Try ingestion service
      const video = await getVideoById(id);
      if (video?.contentName) {
        setTitle(video.contentName);
      }
    } catch {
      // Ignore ingestion error
    }
  };

  return (
    <div className="fixed inset-0 z-50" style={{ backgroundColor: '#000' }}>
      <VideoPlayer videoId={id} title={title} />
    </div>
  );
}
