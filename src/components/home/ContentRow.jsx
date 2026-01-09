import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ContentRow({ title, items = [], onItemClick }) {
  const navigate = useNavigate();
  const scrollRef = useRef(null);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    setShowLeftArrow(scrollLeft > 0);
    setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
  };

  const scroll = (direction) => {
    if (!scrollRef.current) return;
    const scrollAmount = scrollRef.current.clientWidth * 0.8;
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  const handleItemClick = (item) => {
    if (onItemClick) {
      onItemClick(item);
    } else {
      navigate(`/watch/${item.id}`);
    }
  };

  if (!items.length) return null;

  return (
    <div className="relative mb-8 group/row">
      {/* Title */}
      <h2
        className="text-lg md:text-xl font-semibold mb-4 px-8 md:px-16"
        style={{ color: 'var(--text-primary)' }}
      >
        {title}
      </h2>

      {/* Scroll Container */}
      <div className="relative">
        {/* Left Arrow */}
        <button
          onClick={() => scroll('left')}
          className={`absolute left-0 top-0 bottom-0 z-10 w-12 md:w-16 flex items-center justify-center transition-opacity duration-300 ${
            showLeftArrow ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
          style={{
            background: 'linear-gradient(to right, var(--bg-primary), transparent)',
          }}
          aria-label="Scroll left"
        >
          <svg
            className="w-8 h-8 transition-transform hover:scale-110"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            style={{ color: 'var(--text-primary)' }}
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Items */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex gap-2 md:gap-3 overflow-x-auto scrollbar-hide px-8 md:px-16 pb-4"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {items.map((item) => (
            <ContentCard
              key={item.id}
              item={item}
              onClick={() => handleItemClick(item)}
            />
          ))}
        </div>

        {/* Right Arrow */}
        <button
          onClick={() => scroll('right')}
          className={`absolute right-0 top-0 bottom-0 z-10 w-12 md:w-16 flex items-center justify-center transition-opacity duration-300 ${
            showRightArrow ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
          style={{
            background: 'linear-gradient(to left, var(--bg-primary), transparent)',
          }}
          aria-label="Scroll right"
        >
          <svg
            className="w-8 h-8 transition-transform hover:scale-110"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            style={{ color: 'var(--text-primary)' }}
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}

function ContentCard({ item, onClick }) {
  const thumbnailUrl = item.thumbnailUrl || item.thumbnail || item.posterUrl || '/placeholder.jpg';
  const title = item.title || item.contentName || 'Untitled';

  return (
    <div
      onClick={onClick}
      className="flex-shrink-0 w-[160px] md:w-[200px] lg:w-[240px] cursor-pointer group/card"
    >
      {/* Thumbnail */}
      <div
        className="relative aspect-video rounded-md overflow-hidden transition-all duration-300 group-hover/card:scale-105 group-hover/card:z-10"
        style={{
          backgroundColor: 'var(--bg-card)',
          boxShadow: 'var(--shadow)',
        }}
      >
        <img
          src={thumbnailUrl}
          alt={title}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.style.display = 'none';
          }}
        />

        {/* Placeholder if no image */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ color: 'var(--text-muted)' }}
        >
          <svg className="w-12 h-12 opacity-30" fill="currentColor" viewBox="0 0 24 24">
            <path d="M18 4l2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4h-4z" />
          </svg>
        </div>

        {/* Play Overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover/card:opacity-100 transition-opacity duration-300">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center transition-transform hover:scale-110"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <svg className="w-6 h-6 text-white ml-1" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>

        {/* Quality Badge */}
        {item.quality && (
          <span
            className="absolute top-2 right-2 px-2 py-0.5 text-xs font-bold rounded"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'white',
            }}
          >
            {item.quality}
          </span>
        )}

        {/* Duration */}
        {item.duration && (
          <span
            className="absolute bottom-2 right-2 px-1.5 py-0.5 text-xs rounded"
            style={{
              backgroundColor: 'rgba(0, 0, 0, 0.8)',
              color: 'white',
            }}
          >
            {formatDuration(item.duration)}
          </span>
        )}
      </div>

      {/* Title */}
      <h3
        className="mt-2 text-sm font-medium truncate transition-colors group-hover/card:text-[var(--accent)]"
        style={{ color: 'var(--text-primary)' }}
      >
        {title}
      </h3>

      {/* Category */}
      {item.categoryName && (
        <p
          className="text-xs truncate"
          style={{ color: 'var(--text-muted)' }}
        >
          {item.categoryName}
        </p>
      )}
    </div>
  );
}

function formatDuration(minutes) {
  if (!minutes) return '';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0) {
    return `${hours}h ${mins}m`;
  }
  return `${mins}m`;
}
