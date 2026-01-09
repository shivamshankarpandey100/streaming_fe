import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function HeroBanner({ content = [] }) {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Auto-rotate featured content
  useEffect(() => {
    if (content.length <= 1) return;

    const interval = setInterval(() => {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % content.length);
        setIsTransitioning(false);
      }, 500);
    }, 8000);

    return () => clearInterval(interval);
  }, [content.length]);

  if (!content.length) {
    return (
      <div
        className="relative w-full h-[70vh] min-h-[500px] flex items-center justify-center"
        style={{ backgroundColor: 'var(--bg-secondary)' }}
      >
        <div className="text-center" style={{ color: 'var(--text-muted)' }}>
          <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          <p className="text-lg">No featured content available</p>
        </div>
      </div>
    );
  }

  const featured = content[currentIndex];
  const thumbnailUrl = featured.thumbnailUrl || featured.thumbnail || '/placeholder-banner.jpg';

  return (
    <div className="relative w-full h-[70vh] min-h-[500px] overflow-hidden">
      {/* Background Image */}
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}
        style={{
          backgroundImage: `url(${thumbnailUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center top',
        }}
      />

      {/* Gradient Overlays */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(to right, rgba(20, 20, 20, 0.9) 0%, rgba(20, 20, 20, 0.4) 50%, transparent 100%)',
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: 'var(--gradient-bottom)',
        }}
      />

      {/* Content */}
      <div className="relative h-full flex flex-col justify-center px-8 md:px-16 max-w-3xl">
        <h1
          className={`text-4xl md:text-6xl font-bold mb-4 transition-all duration-500 ${
            isTransitioning ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'
          }`}
          style={{ color: 'var(--text-primary)' }}
        >
          {featured.title || featured.contentName || 'Untitled'}
        </h1>

        <p
          className={`text-base md:text-lg mb-6 line-clamp-3 transition-all duration-500 delay-100 ${
            isTransitioning ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'
          }`}
          style={{ color: 'var(--text-secondary)' }}
        >
          {featured.description || 'Experience amazing content on Streamlyx'}
        </p>

        {/* Metadata */}
        <div
          className={`flex items-center gap-4 mb-6 text-sm transition-all duration-500 delay-150 ${
            isTransitioning ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'
          }`}
          style={{ color: 'var(--text-muted)' }}
        >
          {featured.duration && (
            <span>{Math.floor(featured.duration / 60)}h {featured.duration % 60}m</span>
          )}
          {featured.categoryName && (
            <>
              <span>|</span>
              <span>{featured.categoryName}</span>
            </>
          )}
          {featured.type && (
            <>
              <span>|</span>
              <span className="uppercase">{featured.type}</span>
            </>
          )}
        </div>

        {/* Buttons */}
        <div
          className={`flex gap-4 transition-all duration-500 delay-200 ${
            isTransitioning ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'
          }`}
        >
          <button
            onClick={() => navigate(`/watch/${featured.id}`)}
            className="flex items-center gap-2 px-6 py-3 rounded font-semibold transition-all hover:opacity-90"
            style={{ backgroundColor: 'var(--accent)', color: 'white' }}
          >
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
            Play
          </button>

          <button
            className="flex items-center gap-2 px-6 py-3 rounded font-semibold transition-all hover:opacity-80"
            style={{
              backgroundColor: 'rgba(109, 109, 110, 0.7)',
              color: 'white',
            }}
          >
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
            </svg>
            More Info
          </button>
        </div>
      </div>

      {/* Pagination Dots */}
      {content.length > 1 && (
        <div className="absolute bottom-24 left-8 md:left-16 flex gap-2">
          {content.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setIsTransitioning(true);
                setTimeout(() => {
                  setCurrentIndex(index);
                  setIsTransitioning(false);
                }, 500);
              }}
              className={`w-3 h-3 rounded-full transition-all ${
                index === currentIndex ? 'w-8' : ''
              }`}
              style={{
                backgroundColor: index === currentIndex ? 'var(--accent)' : 'rgba(255, 255, 255, 0.5)',
              }}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
