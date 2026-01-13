import { useEffect, useState } from 'react';
import { getHomePageContent } from '../api/catalogApi';
import { getAllVideos } from '../api/streamApi';
import HeroBanner from '../components/home/HeroBanner';
import ContentRow from '../components/home/ContentRow';
import Loader from '../components/common/Loader';

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [featured, setFeatured] = useState([]);
  const [carousel, setCarousel] = useState([]);
  const [continueWatching, setContinueWatching] = useState([]);
  const [categories, setCategories] = useState([]);
  const [contentByCategory, setContentByCategory] = useState({});
  const [allContent, setAllContent] = useState([]);

  useEffect(() => {
    loadContent();
  }, []);

  const loadContent = async () => {
    try {
      setLoading(true);

      // Fetch home page content (catalog + ingestion combined)
      const homeData = await getHomePageContent();
      const content = homeData.content || [];
      const categoriesList = homeData.categories || [];
      const carouselItems = homeData.carousel || [];

      setAllContent(content);
      setCategories(categoriesList);
      setCarousel(carouselItems);

      // Set featured content from carousel or first items
      if (carouselItems.length > 0) {
        // Map carousel items to content for hero banner
        const featuredFromCarousel = carouselItems.map((item) => {
          // Find matching content for more details
          const matchingContent = content.find(
            (c) => c.id === item.contentId || c.title === item.title
          );
          return {
            id: item.contentId || item.id,
            title: item.title,
            description: item.subtitle || matchingContent?.description || '',
            thumbnailUrl: item.thumbnailUrl || matchingContent?.thumbnailUrl,
            videoUrl: matchingContent?.videoUrl,
            type: item.type,
          };
        });
        setFeatured(featuredFromCarousel);
      } else {
        // Fallback: use first 5 items as featured
        const featuredContent = content
          .filter((c) => c.status === 'PUBLISHED' || c.featured)
          .slice(0, 5);
        setFeatured(featuredContent.length ? featuredContent : content.slice(0, 5));
      }

      // Get continue watching from localStorage
      const watchHistory = getContinueWatching(content);
      setContinueWatching(watchHistory);

      // Organize content by category
      const byCategory = {};

      if (categoriesList.length > 0) {
        categoriesList.forEach((cat) => {
          const categoryContent = content.filter(
            (c) => c.categoryId === cat.id || c.categoryName === cat.name
          );
          if (categoryContent.length > 0) {
            byCategory[cat.name || `Category ${cat.id}`] = categoryContent;
          }
        });
      }

      // If no categories matched, group by type or language
      if (Object.keys(byCategory).length === 0) {
        const types = [...new Set(content.map((c) => c.type || c.categoryName || 'Other'))];
        types.forEach((type) => {
          const typeContent = content.filter(
            (c) => (c.type || c.categoryName || 'Other') === type
          );
          if (typeContent.length > 0) {
            byCategory[type] = typeContent;
          }
        });
      }

      setContentByCategory(byCategory);
    } catch (error) {
      console.error('Failed to load content:', error);
    } finally {
      setLoading(false);
    }
  };

  const getContinueWatching = (content) => {
    const watched = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('watch-')) {
        const videoId = key.replace('watch-', '');
        const progress = parseFloat(localStorage.getItem(key)) || 0;
        const item = content.find(
          (c) => String(c.id) === videoId || c.id === parseInt(videoId)
        );
        if (item && progress > 0) {
          watched.push({
            ...item,
            progress,
          });
        }
      }
    }
    return watched.slice(0, 10);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* Hero Banner - Shows carousel items or featured content */}
      <HeroBanner content={featured} />

      {/* Content Rows */}
      <div className="-mt-20 relative z-10 pb-16">
        {/* Continue Watching */}
        {continueWatching.length > 0 && (
          <ContentRow title="Continue Watching" items={continueWatching} />
        )}

        {/* Trending Now (All Content) */}
        {allContent.length > 0 && (
          <ContentRow title="Trending Now" items={allContent.slice(0, 20)} />
        )}

        {/* Category Rows */}
        {Object.entries(contentByCategory).map(
          ([categoryName, items]) =>
            items.length > 0 && (
              <ContentRow key={categoryName} title={categoryName} items={items} />
            )
        )}

        {/* Recently Added */}
        {allContent.length > 10 && (
          <ContentRow
            title="Recently Added"
            items={[...allContent]
              .sort((a, b) => {
                const dateA = new Date(a.createdAt || 0);
                const dateB = new Date(b.createdAt || 0);
                return dateB - dateA;
              })
              .slice(0, 20)}
          />
        )}

        {/* Empty State */}
        {allContent.length === 0 && (
          <div
            className="text-center py-20 px-8"
            style={{ color: 'var(--text-muted)' }}
          >
            <svg
              className="w-24 h-24 mx-auto mb-6 opacity-50"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
              />
            </svg>
            <h2
              className="text-2xl font-semibold mb-2"
              style={{ color: 'var(--text-primary)' }}
            >
              No Content Available
            </h2>
            <p className="text-lg">
              Content will appear here once videos are uploaded and published.
            </p>
            <p className="text-sm mt-2">
              Upload videos via the ingestion service or create content in the catalog admin.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
