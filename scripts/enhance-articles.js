require('dotenv').config();
const axios = require('axios');
const { searchGoogle } = require('./services/googleSearch');
const { scrapeMultiple } = require('./services/contentScraper');
const { enhanceArticle } = require('./services/llmService');

const API_URL = process.env.API_URL || 'http://localhost:5000/api';

/**
 * Fetch all original (non-enhanced) articles from the API
 * @returns {Promise<Array>} Array of articles
 */
async function fetchOriginalArticles() {
  try {
    const response = await axios.get(`${API_URL}/articles`, {
      params: { isEnhanced: false, limit: 100 }
    });
    
    if (response.data.success) {
      return response.data.data;
    }
    
    return [];
  } catch (error) {
    console.error('Error fetching articles:', error.message);
    return [];
  }
}

/**
 * Fetch full article content by ID
 * @param {string} id - Article ID
 * @returns {Promise<Object>} Full article
 */
async function fetchArticleById(id) {
  try {
    const response = await axios.get(`${API_URL}/articles/${id}`);
    
    if (response.data.success) {
      return response.data.data;
    }
    
    return null;
  } catch (error) {
    console.error(`Error fetching article ${id}:`, error.message);
    return null;
  }
}

/**
 * Publish enhanced article via API
 * @param {Object} article - Enhanced article data
 * @returns {Promise<Object>} Created article
 */
async function publishEnhancedArticle(article) {
  try {
    const response = await axios.post(`${API_URL}/articles`, article);
    
    if (response.data.success) {
      return response.data.data;
    }
    
    return null;
  } catch (error) {
    console.error('Error publishing article:', error.message);
    return null;
  }
}

/**
 * Main enhancement process for a single article
 * @param {Object} article - Original article
 */
async function processArticle(article) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`Processing: ${article.title}`);
  console.log('='.repeat(60));
  
  // Fetch full article content
  const fullArticle = await fetchArticleById(article._id);
  if (!fullArticle) {
    console.log('Could not fetch full article content, skipping...');
    return null;
  }
  
  // Step 1: Search Google for related articles
  console.log('\n1. Searching for related articles...');
  const searchResults = await searchGoogle(article.title);
  console.log(`   Found ${searchResults.length} related articles`);
  
  if (searchResults.length > 0) {
    searchResults.forEach((result, i) => {
      console.log(`   ${i + 1}. ${result.title}`);
      console.log(`      ${result.url}`);
    });
  }
  
  // Step 2: Scrape content from search results
  console.log('\n2. Scraping reference articles...');
  const referenceUrls = searchResults.map(r => r.url);
  const referenceContent = await scrapeMultiple(referenceUrls);
  
  const successfulRefs = referenceContent.filter(r => r.success);
  console.log(`   Successfully scraped ${successfulRefs.length} articles`);
  
  // Step 3: Enhance article using LLM
  console.log('\n3. Enhancing article with AI...');
  const enhanced = await enhanceArticle(fullArticle, referenceContent);
  
  if (!enhanced.success) {
    console.log(`   Enhancement failed: ${enhanced.error}`);
    return null;
  }
  
  console.log('   Article enhanced successfully!');
  
  // Step 4: Prepare and publish enhanced article
  console.log('\n4. Publishing enhanced article...');
  
  const references = searchResults.map(r => ({
    title: r.title,
    url: r.url
  }));
  
  const enhancedArticle = {
    title: enhanced.title,
    content: enhanced.content,
    excerpt: enhanced.excerpt,
    author: fullArticle.author,
    publishDate: new Date(),
    sourceUrl: fullArticle.sourceUrl,
    tags: enhanced.tags || fullArticle.tags,
    isEnhanced: true,
    originalArticleId: fullArticle._id,
    references: references
  };
  
  const published = await publishEnhancedArticle(enhancedArticle);
  
  if (published) {
    console.log(`   Published with ID: ${published._id}`);
    return published;
  } else {
    console.log('   Failed to publish enhanced article');
    return null;
  }
}

/**
 * Main function
 */
async function main() {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║     BeyondChats Article Enhancement Script                 ║');
  console.log('║     Phase 2: Google Search + LLM Integration               ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');
  
  // Check API connectivity
  console.log('Checking API connectivity...');
  try {
    await axios.get(`${API_URL}/health`);
    console.log('✓ API is accessible\n');
  } catch (error) {
    console.error('✗ Cannot connect to API. Make sure the backend server is running.');
    console.error(`  URL: ${API_URL}`);
    process.exit(1);
  }
  
  // Fetch original articles
  console.log('Fetching original articles...');
  const articles = await fetchOriginalArticles();
  
  if (articles.length === 0) {
    console.log('No original articles found. Run the scraper first:');
    console.log('  cd backend && npm run scrape');
    process.exit(1);
  }
  
  console.log(`Found ${articles.length} original articles to enhance\n`);
  
  // Process each article
  const results = {
    processed: 0,
    enhanced: 0,
    failed: 0
  };
  
  for (const article of articles) {
    results.processed++;
    const enhanced = await processArticle(article);
    
    if (enhanced) {
      results.enhanced++;
    } else {
      results.failed++;
    }
    
    // Delay between articles to avoid rate limits
    console.log('\nWaiting before next article...');
    await new Promise(resolve => setTimeout(resolve, 3000));
  }
  
  // Summary
  console.log('\n' + '═'.repeat(60));
  console.log('ENHANCEMENT COMPLETE');
  console.log('═'.repeat(60));
  console.log(`Total Processed: ${results.processed}`);
  console.log(`Successfully Enhanced: ${results.enhanced}`);
  console.log(`Failed: ${results.failed}`);
}

// Run the script
main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
