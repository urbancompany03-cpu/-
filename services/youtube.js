import fetch from 'node-fetch';

/**
 * Search videos with optional Creative Commons filter and channel scope.
 * order: date | viewCount | relevance
 */
export async function searchVideos({ apiKey, query = '', ccOnly = false, order = 'viewCount', publishedAfter, channelId, maxResults = 25 }) {
  const params = new URLSearchParams({
    key: apiKey,
    part: 'snippet',
    type: 'video',
    maxResults: String(maxResults),
    order
  });
  if (query) params.append('q', query);
  if (ccOnly) params.append('videoLicense', 'creativeCommon');
  if (publishedAfter) params.append('publishedAfter', new Date(publishedAfter).toISOString());
  if (channelId) params.append('channelId', channelId);

  const url = `https://www.googleapis.com/youtube/v3/search?${params.toString()}`;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`YouTube search failed: ${r.status}`);
  const data = await r.json();
  return data;
}

export async function getVideoStats({ apiKey, ids }) {
  const params = new URLSearchParams({
    key: apiKey,
    part: 'statistics,snippet,contentDetails',
    id: ids.join(',')
  });
  const url = `https://www.googleapis.com/youtube/v3/videos?${params.toString()}`;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`YouTube videos.list failed: ${r.status}`);
  const data = await r.json();
  return data;
}

module.exports = { searchVideos, getVideoStats };
