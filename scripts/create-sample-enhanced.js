require('dotenv').config();
const axios = require('axios');

const API_URL = process.env.API_URL || 'http://localhost:5000/api';

async function createSampleEnhancedArticles() {
  console.log('Creating sample enhanced articles...\n');
  
  try {
    // Get original articles
    const res = await axios.get(`${API_URL}/articles?isEnhanced=false`);
    const originals = res.data.data;
    
    console.log(`Found ${originals.length} original articles\n`);
    
    if (originals.length === 0) {
      console.log('No original articles found. Run the scraper first.');
      return;
    }
    
    let created = 0;
    
    for (const article of originals.slice(0, 5)) {
      // Fetch full article details
      const fullRes = await axios.get(`${API_URL}/articles/${article._id}`);
      const orig = fullRes.data.data;
      
      const enhanced = {
        title: `${orig.title} - Complete Guide`,
        content: `## Introduction

${orig.content.substring(0, 800)}

## Key Insights

This enhanced version provides deeper insights into the topic:

### 1. Smart Communication Solutions
Modern chatbots are revolutionizing how businesses interact with customers. They provide instant responses, handle multiple queries simultaneously, and improve with each interaction.

### 2. 24/7 Availability
Unlike human agents, chatbots are available round the clock, ensuring your customers always have access to support whenever they need it.

### 3. Cost-Effective Solution
Implementing chatbots can significantly reduce operational costs while maintaining high-quality customer service and support.

### 4. Personalized Experiences
Advanced chatbots can analyze customer data to provide personalized recommendations and tailored solutions.

## Benefits for Your Business

- **Increased Efficiency**: Handle more queries with fewer resources
- **Better Customer Satisfaction**: Instant responses improve customer experience
- **Valuable Insights**: Collect and analyze customer interaction data
- **Scalability**: Easily handle increased demand without additional staff

## Conclusion

Embracing chatbot technology is essential for businesses that want to stay competitive in today's digital landscape. The benefits far outweigh the implementation costs.`,
        excerpt: `A comprehensive guide expanding on "${orig.title}" with additional insights about chatbots and customer engagement.`,
        author: 'BeyondChats Team',
        tags: ['Chatbots', 'Customer Service', 'Technology', 'Automation', 'Business'],
        isEnhanced: true,
        originalArticleId: orig._id,
        references: [
          { title: 'The Future of Customer Service', url: 'https://forbes.com/customer-service-trends' },
          { title: 'Best Practices for Chatbot Implementation', url: 'https://hbr.org/chatbot-implementation' }
        ]
      };
      
      try {
        await axios.post(`${API_URL}/articles`, enhanced);
        console.log(`✓ Created enhanced: ${enhanced.title}`);
        created++;
      } catch (err) {
        console.log(`✗ Failed to create: ${err.message}`);
      }
    }
    
    console.log(`\nDone! Created ${created} enhanced articles.`);
    console.log('Refresh your frontend to see them!');
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

createSampleEnhancedArticles();
