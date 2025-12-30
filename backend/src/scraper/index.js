require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const puppeteer = require('puppeteer');
const mongoose = require('mongoose');
const Article = require('../models/Article');
const connectDB = require('../config/database');

// Target articles from last pages (oldest articles)
const ARTICLE_URLS = [
  'https://beyondchats.com/blogs/introduction-to-chatbots/',
  'https://beyondchats.com/blogs/live-chatbot/',
  'https://beyondchats.com/blogs/virtual-assistant/',
  'https://beyondchats.com/blogs/lead-generation-chatbots/',
  'https://beyondchats.com/blogs/chatbots-for-small-business-growth/'
];

async function scrapeArticle(browser, url) {
  const page = await browser.newPage();
  
  try {
    console.log(`Scraping: ${url}`);
    
    // Set user agent to avoid blocking
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    
    await page.goto(url, { 
      waitUntil: 'networkidle0',
      timeout: 90000 
    });
    
    // Wait for content to load
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Extract article data
    const articleData = await page.evaluate(() => {
      // Get title - try multiple selectors
      const titleSelectors = ['h1', '.post-title', '.entry-title', '.blog-title', 'article h1', 'main h1'];
      let title = '';
      for (const sel of titleSelectors) {
        const el = document.querySelector(sel);
        if (el && el.innerText.trim().length > 5) {
          title = el.innerText.trim();
          break;
        }
      }
      
      // Get content - try multiple selectors specific to BeyondChats
      const contentSelectors = [
        '.elementor-widget-theme-post-content',
        '.elementor-widget-container',
        'article .entry-content',
        '.post-content',
        '.entry-content',
        '.blog-content',
        'article',
        'main',
        '.content'
      ];
      
      let content = '';
      
      for (const selector of contentSelectors) {
        const elements = document.querySelectorAll(selector);
        for (const contentElement of elements) {
          if (contentElement) {
            const clone = contentElement.cloneNode(true);
            // Remove unwanted elements
            clone.querySelectorAll('script, style, nav, header, footer, .sidebar, .comments, .related-posts, .share-buttons, .navigation, form, button, .widget').forEach(el => el.remove());
            const text = clone.innerText.trim();
            if (text.length > content.length && text.length > 300) {
              content = text;
            }
          }
        }
        if (content.length > 500) break;
      }
      
      // If still no content, get all paragraph text
      if (content.length < 300) {
        const paragraphs = document.querySelectorAll('p');
        content = Array.from(paragraphs)
          .map(p => p.innerText.trim())
          .filter(t => t.length > 50)
          .join('\n\n');
      }
      
      // Get author
      const authorSelectors = ['.author-name', '.post-author', '[rel="author"]', '.author a', '.author', '.byline'];
      let author = 'BeyondChats';
      for (const sel of authorSelectors) {
        const el = document.querySelector(sel);
        if (el && el.innerText.trim().length > 2 && el.innerText.trim().length < 50) {
          author = el.innerText.trim();
          break;
        }
      }
      
      // Get date
      const dateSelectors = ['time', '.post-date', '.entry-date', '.date', '.published', '[datetime]'];
      let publishDate = null;
      for (const sel of dateSelectors) {
        const el = document.querySelector(sel);
        if (el) {
          const dateAttr = el.getAttribute('datetime');
          publishDate = dateAttr || el.innerText.trim();
          if (publishDate && publishDate.length > 3) break;
        }
      }
      
      // Get tags
      const tagElements = document.querySelectorAll('.post-tag, .tag, .category, [rel="tag"], .tags a, .categories a');
      const tags = Array.from(tagElements)
        .map(el => el.innerText.trim())
        .filter(t => t.length > 0 && t.length < 30)
        .slice(0, 5);
      
      // Get excerpt
      const metaDesc = document.querySelector('meta[name="description"]');
      const excerpt = metaDesc 
        ? metaDesc.getAttribute('content') 
        : content.substring(0, 250);
      
      return {
        title,
        content,
        excerpt,
        author,
        publishDate,
        tags
      };
    });
    
    articleData.sourceUrl = url;
    
    await page.close();
    return articleData;
    
  } catch (error) {
    console.error(`Error scraping ${url}:`, error.message);
    await page.close();
    return null;
  }
}

async function main() {
  console.log('Starting BeyondChats article scraper...\n');
  
  // Connect to database
  await connectDB();
  
  // Check if articles already exist
  const existingCount = await Article.countDocuments({ isEnhanced: false });
  if (existingCount >= 5) {
    console.log(`Already have ${existingCount} original articles in database.`);
    console.log('Run with --force flag to re-scrape.');
    
    if (!process.argv.includes('--force')) {
      await mongoose.connection.close();
      return;
    }
    
    console.log('Force flag detected, deleting existing articles...');
    await Article.deleteMany({ isEnhanced: false });
  }
  
  // Launch browser
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  console.log('Browser launched. Scraping articles...\n');
  
  const articles = [];
  
  for (const url of ARTICLE_URLS) {
    const articleData = await scrapeArticle(browser, url);
    
    if (articleData && articleData.title && articleData.content) {
      articles.push(articleData);
      console.log(`✓ Scraped: ${articleData.title}\n`);
    } else {
      console.log(`✗ Failed to scrape: ${url}\n`);
    }
    
    // Small delay between requests
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  
  await browser.close();
  console.log('\nBrowser closed.');
  
  // Save to database
  console.log(`\nSaving ${articles.length} articles to database...`);
  
  for (const articleData of articles) {
    try {
      const article = new Article({
        title: articleData.title,
        content: articleData.content,
        excerpt: articleData.excerpt || articleData.content.substring(0, 200),
        author: articleData.author,
        publishDate: articleData.publishDate ? new Date(articleData.publishDate) : new Date(),
        sourceUrl: articleData.sourceUrl,
        tags: articleData.tags,
        isEnhanced: false
      });
      
      await article.save();
      console.log(`✓ Saved: ${article.title}`);
    } catch (error) {
      console.error(`✗ Error saving article: ${error.message}`);
    }
  }
  
  console.log('\n--- Scraping Complete ---');
  console.log(`Total articles saved: ${articles.length}`);
  
  await mongoose.connection.close();
  console.log('Database connection closed.');
}

main().catch(console.error);
