import { useEffect, useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import videojs from "video.js";
import "video.js/dist/video-js.css";
import "videojs-hls-quality-selector";
import "../../styles/video.css";
import { getStreamUrl, getSubtitleUrl } from "../../api/streamApi";

export default function VideoPlayer({ videoId, title = "Video" }) {
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const playerRef = useRef(null);
  const hideTimeoutRef = useRef(null);

  const [showControls, setShowControls] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const [qualities, setQualities] = useState([]);
  const [currentQuality, setCurrentQuality] = useState("Auto");
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const [showSkipIntro, setShowSkipIntro] = useState(false);

  // Format time helper
  const formatTime = (seconds) => {
    if (isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Show/hide controls logic
  const showControlsTemporarily = useCallback(() => {
    setShowControls(true);
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
    }
    if (isPlaying) {
      hideTimeoutRef.current = setTimeout(() => {
        setShowControls(false);
        setShowQualityMenu(false);
        setShowVolumeSlider(false);
      }, 3000);
    }
  }, [isPlaying]);

  // Initialize Video.js player
  useEffect(() => {
    if (!videoRef.current) return;

    const player = videojs(videoRef.current, {
      controls: false,
      autoplay: true,
      preload: "auto",
      fluid: true,
      responsive: true,
      sources: [
        {
          src: getStreamUrl(videoId),
          type: "application/x-mpegURL",
        },
      ],
    });

    playerRef.current = player;

    // Quality selector
    player.hlsQualitySelector({ displayCurrentQuality: true });

    // Add subtitles
    player.addRemoteTextTrack(
      {
        kind: "subtitles",
        src: getSubtitleUrl(videoId),
        srclang: "en",
        label: "English",
        default: false,
      },
      false
    );

    // Resume watching
    const savedTime = localStorage.getItem(`watch-${videoId}`);
    if (savedTime) {
      player.currentTime(Number(savedTime));
    }

    // Event listeners
    player.on("play", () => setIsPlaying(true));
    player.on("pause", () => setIsPlaying(false));
    player.on("volumechange", () => {
      setVolume(player.volume());
      setIsMuted(player.muted());
    });
    player.on("loadedmetadata", () => {
      setDuration(player.duration());
    });
    player.on("timeupdate", () => {
      const time = player.currentTime();
      setCurrentTime(time);
      localStorage.setItem(`watch-${videoId}`, time);

      // Show skip intro between 5-30 seconds (simulated)
      setShowSkipIntro(time >= 5 && time <= 30);
    });
    player.on("progress", () => {
      const bufferedEnd = player.bufferedEnd();
      if (bufferedEnd) {
        setBuffered((bufferedEnd / player.duration()) * 100);
      }
    });

    // Get quality levels when available
    player.on("loadeddata", () => {
      const qualityLevels = player.qualityLevels?.();
      if (qualityLevels) {
        const levels = [];
        for (let i = 0; i < qualityLevels.length; i++) {
          const level = qualityLevels[i];
          levels.push({
            index: i,
            height: level.height,
            label: `${level.height}p`,
          });
        }
        levels.sort((a, b) => b.height - a.height);
        setQualities([{ index: -1, label: "Auto" }, ...levels]);
      }
    });

    return () => {
      if (hideTimeoutRef.current) {
        clearTimeout(hideTimeoutRef.current);
      }
      player.dispose();
    };
  }, [videoId]);

  // Fullscreen change listener
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  // Player controls
  const togglePlay = () => {
    const player = playerRef.current;
    if (!player) return;
    if (player.paused()) {
      player.play();
    } else {
      player.pause();
    }
  };

  const handleSeek = (e) => {
    const player = playerRef.current;
    if (!player) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    player.currentTime(percent * duration);
  };

  const handleVolumeChange = (e) => {
    const player = playerRef.current;
    if (!player) return;
    const newVolume = parseFloat(e.target.value);
    player.volume(newVolume);
    if (newVolume > 0) player.muted(false);
  };

  const toggleMute = () => {
    const player = playerRef.current;
    if (!player) return;
    player.muted(!player.muted());
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      containerRef.current?.requestFullscreen();
    }
  };

  const skip = (seconds) => {
    const player = playerRef.current;
    if (!player) return;
    player.currentTime(Math.max(0, Math.min(player.currentTime() + seconds, duration)));
  };

  const changeQuality = (qualityIndex) => {
    const player = playerRef.current;
    if (!player) return;
    const qualityLevels = player.qualityLevels?.();
    if (!qualityLevels) return;

    for (let i = 0; i < qualityLevels.length; i++) {
      qualityLevels[i].enabled = qualityIndex === -1 || i === qualityIndex;
    }
    setCurrentQuality(
      qualityIndex === -1
        ? "Auto"
        : qualities.find((q) => q.index === qualityIndex)?.label || "Auto"
    );
    setShowQualityMenu(false);
  };

  const skipIntro = () => {
    const player = playerRef.current;
    if (!player) return;
    player.currentTime(30);
    setShowSkipIntro(false);
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      ref={containerRef}
      className="netflix-player"
      onMouseMove={showControlsTemporarily}
      onMouseLeave={() => isPlaying && setShowControls(false)}
      onClick={togglePlay}
    >
      {/* Video Element */}
      <div data-vjs-player className="netflix-player__video">
        <video ref={videoRef} className="video-js" playsInline />
      </div>

      {/* Controls Overlay */}
      <div
        className={`netflix-player__overlay ${showControls ? "visible" : ""}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Gradient & Controls */}
        <div className="netflix-player__top">
          <button
            className="netflix-player__back"
            onClick={() => navigate("/")}
            aria-label="Go back"
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z" />
            </svg>
          </button>
          <h2 className="netflix-player__title">{title}</h2>
        </div>

        {/* Center Play Button */}
        <div className="netflix-player__center">
          <button
            className="netflix-player__center-play"
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? (
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>
        </div>

        {/* Skip Intro Button */}
        {showSkipIntro && (
          <button className="netflix-player__skip-intro" onClick={skipIntro}>
            Skip Intro
          </button>
        )}

        {/* Bottom Controls */}
        <div className="netflix-player__bottom">
          {/* Progress Bar */}
          <div className="netflix-player__progress" onClick={handleSeek}>
            <div className="netflix-player__progress-bar">
              <div
                className="netflix-player__progress-buffered"
                style={{ width: `${buffered}%` }}
              />
              <div
                className="netflix-player__progress-played"
                style={{ width: `${progressPercent}%` }}
              />
              <div
                className="netflix-player__progress-handle"
                style={{ left: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Controls Row */}
          <div className="netflix-player__controls">
            {/* Left Controls */}
            <div className="netflix-player__controls-left">
              <button onClick={togglePlay} aria-label={isPlaying ? "Pause" : "Play"}>
                {isPlaying ? (
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                )}
              </button>

              <button onClick={() => skip(-10)} aria-label="Rewind 10 seconds">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z" />
                  <text x="12" y="14.5" fontSize="6" textAnchor="middle" fill="currentColor">
                    10
                  </text>
                </svg>
              </button>

              <button onClick={() => skip(10)} aria-label="Forward 10 seconds">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 5V1l5 5-5 5V7c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6h2c0 4.42-3.58 8-8 8s-8-3.58-8-8 3.58-8 8-8z" />
                  <text x="12" y="14.5" fontSize="6" textAnchor="middle" fill="currentColor">
                    10
                  </text>
                </svg>
              </button>

              {/* Volume Control */}
              <div
                className="netflix-player__volume"
                onMouseEnter={() => setShowVolumeSlider(true)}
                onMouseLeave={() => setShowVolumeSlider(false)}
              >
                <button onClick={toggleMute} aria-label={isMuted ? "Unmute" : "Mute"}>
                  {isMuted || volume === 0 ? (
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
                    </svg>
                  ) : volume < 0.5 ? (
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d="M18.5 12c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM5 9v6h4l5 5V4L9 9H5z" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
                    </svg>
                  )}
                </button>
                <div
                  className={`netflix-player__volume-slider ${
                    showVolumeSlider ? "visible" : ""
                  }`}
                >
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={isMuted ? 0 : volume}
                    onChange={handleVolumeChange}
                    aria-label="Volume"
                  />
                </div>
              </div>

              <span className="netflix-player__time">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            {/* Right Controls */}
            <div className="netflix-player__controls-right">
              {/* Quality Selector */}
              <div className="netflix-player__quality">
                <button
                  onClick={() => setShowQualityMenu(!showQualityMenu)}
                  aria-label="Quality settings"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19.14 12.94c.04-.31.06-.63.06-.94 0-.31-.02-.63-.06-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z" />
                  </svg>
                  <span>{currentQuality}</span>
                </button>
                {showQualityMenu && (
                  <div className="netflix-player__quality-menu">
                    {qualities.map((q) => (
                      <button
                        key={q.index}
                        onClick={() => changeQuality(q.index)}
                        className={currentQuality === q.label ? "active" : ""}
                      >
                        {q.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Fullscreen */}
              <button onClick={toggleFullscreen} aria-label="Fullscreen">
                {isFullscreen ? (
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
