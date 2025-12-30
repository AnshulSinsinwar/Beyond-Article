const puppeteer = require('puppeteer');

/**
 * Scrape main content from a URL
 * @param {string} url - URL to scrape
 * @returns {Promise<Object>} Scraped content
 */
async function scrapeContent(url) {
  let browser;
  
  try {
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    
    const page = await browser.newPage();
    
    // Set a user agent
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    
    // Navigate with timeout
    await page.goto(url, { 
      waitUntil: 'domcontentloaded',
      timeout: 30000 
    });
    
    // Wait a bit for content to load
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Extract content
    const content = await page.evaluate(() => {
      // Remove unwanted elements
      const unwantedSelectors = [
        'script', 'style', 'nav', 'header', 'footer', 
        '.sidebar', '.comments', '.advertisement', '.ad',
        '.social-share', '.related-posts', '.newsletter',
        'iframe', 'noscript'
      ];
      
      unwantedSelectors.forEach(selector => {
        document.querySelectorAll(selector).forEach(el => el.remove());
      });
      
      // Get title
      const titleEl = document.querySelector('h1') || 
                      document.querySelector('.post-title') || 
                      document.querySelector('.entry-title');
      const title = titleEl ? titleEl.innerText.trim() : '';
      
      // Try to find main content
      const contentSelectors = [
        'article .entry-content',
        'article .post-content',
        '.blog-post-content',
        '.article-content',
        '.post-content',
        '.entry-content',
        'article',
        'main .content',
        '.main-content',
        '[role="main"]'
      ];
      
      let mainContent = '';
      
      for (const selector of contentSelectors) {
        const el = document.querySelector(selector);
        if (el) {
          mainContent = el.innerText.trim();
          if (mainContent.length > 500) break;
        }
      }
      
      // If still no content, try body
      if (mainContent.length < 200) {
        mainContent = document.body.innerText.trim();
      }
      
      // Extract headings for structure
      const headings = [];
      document.querySelectorAll('h2, h3').forEach(h => {
        const text = h.innerText.trim();
        if (text.length > 0 && text.length < 200) {
          headings.push({
            level: h.tagName.toLowerCase(),
            text: text
          });
        }
      });
      
      return {
        title,
        content: mainContent,
        headings: headings.slice(0, 10),
        wordCount: mainContent.split(/\s+/).length
      };
    });
    
    await browser.close();
    
    return {
      url,
      title: content.title,
      content: content.content,
      headings: content.headings,
      wordCount: content.wordCount,
      success: content.content.length > 200
    };
    
  } catch (error) {
    console.error(`Error scraping ${url}:`, error.message);
    if (browser) await browser.close();
    
    return {
      url,
      title: '',
      content: '',
      headings: [],
      wordCount: 0,
      success: false,
      error: error.message
    };
  }
}

/**
 * Scrape multiple URLs
 * @param {Array<string>} urls - URLs to scrape
 * @returns {Promise<Array>} Array of scraped content
 */
async function scrapeMultiple(urls) {
  const results = [];
  
  for (const url of urls) {
    console.log(`Scraping: ${url}`);
    const content = await scrapeContent(url);
    results.push(content);
    
    // Small delay between requests
    await new Promise(resolve => setTimeout(resolve, 1500));
  }
  
  return results;
}

module.exports = { scrapeContent, scrapeMultiple };
