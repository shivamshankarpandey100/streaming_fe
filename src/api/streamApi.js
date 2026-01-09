// Streaming Service API - HLS video streaming

import { API_CONFIG, apiGet } from './config';

const { STREAMING_BASE, INGESTION_BASE } = API_CONFIG;

// Get all videos from ingestion service (metadata)
export const getAllVideos = async () => {
  try {
    const response = await apiGet(`${INGESTION_BASE}/videos`);
    return response || [];
  } catch (error) {
    console.error('Failed to fetch videos:', error);
    return [];
  }
};

// Get video metadata by ID
export const getVideoById = async (id) => {
  return apiGet(`${INGESTION_BASE}/videos/${id}`);
};

// Get HLS master playlist URL for streaming
export const getStreamUrl = (id) => {
  return `${STREAMING_BASE}/${id}/master.m3u8`;
};

// Get quality-specific playlist URL
export const getQualityPlaylistUrl = (id, quality) => {
  return `${STREAMING_BASE}/${id}/${quality}/playlist.m3u8`;
};

// Get subtitle URL (if available)
export const getSubtitleUrl = (id, lang = 'en') => {
  return `${STREAMING_BASE}/${id}/subtitles/${lang}.vtt`;
};

// Get poster/thumbnail from ingestion service
export const getPosterUrl = (posterId) => {
  return `${INGESTION_BASE}/posters/${posterId}`;
};
