// Catalog Service API - Content, Categories
// Note: Using Video Ingestion Service as primary source since catalog has DB issues

import { API_CONFIG, apiGet } from './config';

const { CATALOG_BASE, INGESTION_BASE } = API_CONFIG;

// Get all published content with optional filters (from catalog - may have issues)
export const getContent = async (options = {}) => {
  const params = new URLSearchParams();

  if (options.type) params.append('type', options.type);
  if (options.categoryId) params.append('categoryId', options.categoryId);
  if (options.search) params.append('search', options.search);
  if (options.page !== undefined) params.append('page', options.page);
  if (options.size) params.append('size', options.size);
  if (options.sortBy) params.append('sortBy', options.sortBy);
  if (options.sortDir) params.append('sortDir', options.sortDir);

  const queryString = params.toString();
  const url = `${CATALOG_BASE}/content${queryString ? `?${queryString}` : ''}`;

  return apiGet(url);
};

// Get single content by ID
export const getContentById = async (id) => {
  return apiGet(`${CATALOG_BASE}/content/${id}`);
};

// Get all categories
export const getCategories = async () => {
  return apiGet(`${CATALOG_BASE}/categories`);
};

// Get videos from Ingestion Service (more reliable)
export const getVideosFromIngestion = async (options = {}) => {
  const params = new URLSearchParams();

  if (options.language) params.append('language', options.language);
  if (options.contentName) params.append('contentName', options.contentName);
  if (options.contentType) params.append('contentType', options.contentType);

  const queryString = params.toString();
  const url = `${INGESTION_BASE}/videos${queryString ? `?${queryString}` : ''}`;

  return apiGet(url);
};

// Get posters from Ingestion Service
export const getPostersFromIngestion = async (options = {}) => {
  const params = new URLSearchParams();

  if (options.contentName) params.append('contentName', options.contentName);

  const queryString = params.toString();
  const url = `${INGESTION_BASE}/posters${queryString ? `?${queryString}` : ''}`;

  return apiGet(url);
};

// Get content for home page - uses Ingestion Service as primary
export const getHomePageContent = async () => {
  try {
    // Use Ingestion Service to get videos (more reliable)
    const videos = await getVideosFromIngestion();

    // Transform video data to content format
    const content = (videos || []).map((video) => ({
      id: video.id,
      title: video.contentName || video.fileName || 'Untitled',
      description: `${video.language || 'Unknown Language'} | ${formatFileSize(video.sizeMb)}`,
      thumbnailUrl: null, // Ingestion service doesn't have thumbnails
      videoUrl: video.videoUrl,
      duration: null,
      categoryName: video.language || 'General',
      type: 'VIDEO',
      createdAt: video.createdAt,
      contentType: video.contentType,
      language: video.language,
    }));

    // Group by language as categories
    const languageSet = new Set(content.map((c) => c.language).filter(Boolean));
    const categories = Array.from(languageSet).map((lang, index) => ({
      id: index + 1,
      name: lang,
    }));

    return {
      content,
      categories,
      carousel: [], // No carousel support without catalog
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
