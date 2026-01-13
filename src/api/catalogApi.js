// Catalog Service API - Content, Categories, Carousel
// Note: Content listing endpoint has database issues (bytea column type)
// Using ingestion service for video listing instead

import { API_CONFIG, apiGet } from './config';

const { CATALOG_BASE, INGESTION_BASE } = API_CONFIG;

// ============ CATEGORIES ============

// Get all categories
export const getCategories = async () => {
  try {
    return await apiGet(`${CATALOG_BASE}/categories`);
  } catch (error) {
    console.error('Failed to fetch categories:', error);
    return [];
  }
};

// Get category by ID
export const getCategoryById = async (id) => {
  return apiGet(`${CATALOG_BASE}/categories/${id}`);
};

// Search categories by name
export const searchCategories = async (name) => {
  return apiGet(`${CATALOG_BASE}/categories/search?name=${encodeURIComponent(name)}`);
};

// ============ CAROUSEL ============

// Get carousel overview statistics
export const getCarouselOverview = async () => {
  try {
    return await apiGet(`${CATALOG_BASE}/carousel/overview`);
  } catch (error) {
    console.error('Failed to fetch carousel overview:', error);
    return { totalItems: 0, activeItems: 0, seriesCount: 0, reelCount: 0 };
  }
};

// Get all carousel items
export const getCarouselItems = async () => {
  try {
    const items = await apiGet(`${CATALOG_BASE}/carousel`);
    return items || [];
  } catch (error) {
    console.error('Failed to fetch carousel items:', error);
    return [];
  }
};

// Get carousel item by ID
export const getCarouselItemById = async (id) => {
  return apiGet(`${CATALOG_BASE}/carousel/${id}`);
};

// ============ CONTENT ============
// NOTE: The content listing endpoint has a database issue (title column is bytea)
// Content creation works, but listing fails with "lower(bytea) does not exist"
// Using individual content fetch by ID instead

// Get single content by ID (this works)
export const getContentById = async (id) => {
  try {
    return await apiGet(`${CATALOG_BASE}/content/${id}`);
  } catch (error) {
    console.error(`Failed to fetch content ${id}:`, error);
    return null;
  }
};

// Get content list - DISABLED due to database issue
// The backend uses lower(title) but title column is bytea type
export const getContent = async (options = {}) => {
  console.warn('Content listing endpoint is disabled due to database issue. Using ingestion service instead.');
  return [];
};

// ============ INGESTION SERVICE ============

// Get videos from Ingestion Service (main source for video listing)
export const getVideosFromIngestion = async (options = {}) => {
  const params = new URLSearchParams();

  if (options.language) params.append('language', options.language);
  if (options.contentName) params.append('contentName', options.contentName);
  if (options.contentType) params.append('contentType', options.contentType);

  const queryString = params.toString();
  const url = `${INGESTION_BASE}/videos${queryString ? `?${queryString}` : ''}`;

  try {
    return await apiGet(url);
  } catch (error) {
    console.error('Failed to fetch videos from ingestion:', error);
    return [];
  }
};

// Get posters from Ingestion Service
export const getPostersFromIngestion = async (options = {}) => {
  const params = new URLSearchParams();

  if (options.contentName) params.append('contentName', options.contentName);

  const queryString = params.toString();
  const url = `${INGESTION_BASE}/posters${queryString ? `?${queryString}` : ''}`;

  try {
    return await apiGet(url);
  } catch (error) {
    console.error('Failed to fetch posters from ingestion:', error);
    return [];
  }
};

// ============ HOME PAGE DATA ============

// Get content for home page
// Uses: Categories (catalog), Carousel (catalog), Videos (ingestion)
// Skips: Content listing (broken due to bytea issue)
export const getHomePageContent = async () => {
  try {
    // Fetch working endpoints in parallel
    const [categories, carouselItems, ingestionVideos] = await Promise.all([
      getCategories().catch(() => []),
      getCarouselItems().catch(() => []),
      getVideosFromIngestion().catch(() => []),
    ]);

    // Transform ingestion videos to content format
    const content = (ingestionVideos || []).map((video) => ({
      id: video.id,
      title: video.contentName || video.fileName || 'Untitled',
      description: `${video.language || 'Unknown Language'} | ${formatFileSize(video.sizeMb)}`,
      thumbnailUrl: null,
      videoUrl: video.videoUrl,
      duration: null,
      categoryName: video.language || 'General',
      type: 'VIDEO',
      createdAt: video.createdAt,
      contentType: video.contentType,
      language: video.language,
      source: 'ingestion',
    }));

    // Transform carousel items for display
    const carousel = (carouselItems || [])
      .filter((item) => item.active)
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .map((item) => ({
        id: item.id,
        contentId: item.contentId,
        title: item.title || item.contentTitle || 'Featured',
        subtitle: item.subtitle || '',
        thumbnailUrl: item.thumbnailUrl,
        type: item.type,
        order: item.order,
      }));

    return {
      content,
      categories: categories || [],
      carousel,
    };
  } catch (error) {
    console.error('Failed to fetch home page content:', error);
    return { content: [], categories: [], carousel: [] };
  }
};

// Helper to format file size
function formatFileSize(mb) {
  if (!mb) return 'Unknown size';
  if (mb >= 1024) {
    return `${(mb / 1024).toFixed(1)} GB`;
  }
  return `${mb.toFixed(1)} MB`;
}
