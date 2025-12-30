const axios = require('axios');

const GOOGLE_API_KEY = process.env.GOOGLE_CUSTOM_SEARCH_API_KEY;
const SEARCH_ENGINE_ID = process.env.GOOGLE_SEARCH_ENGINE_ID;

/**
 * Search Google for a query and return top results
 * @param {string} query - Search query (article title)
 * @param {number} numResults - Number of results to return
 * @returns {Promise<Array>} Array of search results
 */
async function searchGoogle(query, numResults = 2) {
  try {
    if (!GOOGLE_API_KEY || !SEARCH_ENGINE_ID) {
      console.log('Google API credentials not configured, using fallback search...');
      return fallbackSearch(query, numResults);
    }

    const url = 'https://www.googleapis.com/customsearch/v1';
    const params = {
      key: GOOGLE_API_KEY,
      cx: SEARCH_ENGINE_ID,
      q: query + ' blog article',
      num: numResults + 3, // Get extra results in case some aren't blogs
    };

    const response = await axios.get(url, { params });
    
    if (!response.data.items || response.data.items.length === 0) {
      console.log('No results found from Google Search');
      return [];
    }

    // Filter for blog/article results and exclude beyondchats.com
    const results = response.data.items
      .filter(item => {
        const url = item.link.toLowerCase();
        return !url.includes('beyondchats.com') && 
               (url.includes('blog') || 
                url.includes('article') || 
                item.snippet?.length > 100);
      })
      .slice(0, numResults)
      .map(item => ({
        title: item.title,
        url: item.link,
        snippet: item.snippet
      }));

    return results;

  } catch (error) {
    console.error('Google Search error:', error.message);
    return fallbackSearch(query, numResults);
  }
}

/**
 * Fallback search using DuckDuckGo HTML (simpler, no API key needed)
 * @param {string} query - Search query
 * @param {number} numResults - Number of results
 * @returns {Promise<Array>} Array of search results
 */
async function fallbackSearch(query, numResults = 2) {
  try {
    console.log('Using DuckDuckGo for search...');
    
    // DuckDuckGo Instant Answer API
    const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(query + ' blog article')}&format=json&no_redirect=1`;
    
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    const data = response.data;
    const results = [];

    // Try to get related topics
    if (data.RelatedTopics) {
      for (const topic of data.RelatedTopics.slice(0, numResults + 5)) {
        if (topic.FirstURL && !topic.FirstURL.includes('beyondchats')) {
          results.push({
            title: topic.Text?.split(' - ')[0] || 'Article',
            url: topic.FirstURL,
            snippet: topic.Text || ''
          });
        }
        if (results.length >= numResults) break;
      }
    }

    return results;

  } catch (error) {
    console.error('Fallback search error:', error.message);
    return [];
  }
}

module.exports = { searchGoogle };
