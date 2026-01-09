import { useEffect, useState } from 'react';
import { getHomePageContent, getContent, getCategories } from '../api/catalogApi';
import { getAllVideos } from '../api/streamApi';
import HeroBanner from '../components/home/HeroBanner';
import ContentRow from '../components/home/ContentRow';
import Loader from '../components/common/Loader';

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [featured, setFeatured] = useState([]);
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

      // Try to fetch from catalog service first, fallback to ingestion service
      let content = [];
      let categoriesList = [];

      try {
        // Try catalog service
        const catalogData = await getHomePageContent();
        content = catalogData.content || [];
        categoriesList = catalogData.categories || [];
      } catch (catalogError) {
        console.log('Catalog service unavailable, trying ingestion service...');
        // Fallback to ingestion service
        const videos = await getAllVideos();
        content = videos.map((v) => ({
          id: v.id,
          title: v.contentName || v.fileName,
          thumbnailUrl: v.videoUrl?.replace('.mp4', '_thumb.jpg') || null,
          description: `${v.language || 'Unknown'} | ${v.contentType || 'Video'}`,
          duration: null,
          categoryName: v.language || 'General',
          type: 'VIDEO',
        }));
      }

      setAllContent(content);

      // Set featured content (first 5 items or items marked as featured)
      const featuredContent = content.filter((c) => c.featured || c.status === 'PUBLISHED').slice(0, 5);
      setFeatured(featuredContent.length ? featuredContent : content.slice(0, 5));

      // Get continue watching from localStorage
      const watchHistory = getContinueWatching(content);
      setContinueWatching(watchHistory);

      // Organize content by category
      setCategories(categoriesList);
      const byCategory = {};

      if (categoriesList.length > 0) {
        categoriesList.forEach((cat) => {
          byCategory[cat.name || cat.id] = content.filter(
            (c) => c.categoryId === cat.id || c.categoryName === cat.name
          );
        });
      } else {
        // Group by type or language if no categories
        const types = [...new Set(content.map((c) => c.type || c.categoryName || 'Other'))];
        types.forEach((type) => {
          byCategory[type] = content.filter(
            (c) => (c.type || c.categoryName || 'Other') === type
          );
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
        const item = content.find((c) => c.id === videoId || c.id === parseInt(videoId));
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
      {/* Hero Banner */}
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
        {Object.entries(contentByCategory).map(([categoryName, items]) => (
          items.length > 0 && (
            <ContentRow key={categoryName} title={categoryName} items={items} />
          )
        ))}

        {/* Recently Added */}
        {allContent.length > 10 && (
          <ContentRow
            title="Recently Added"
            items={[...allContent].sort((a, b) => {
              const dateA = new Date(a.createdAt || 0);
              const dateB = new Date(b.createdAt || 0);
              return dateB - dateA;
            }).slice(0, 20)}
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
            <h2 className="text-2xl font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
              No Content Available
            </h2>
            <p className="text-lg">
              Start by uploading videos through the ingestion service.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
