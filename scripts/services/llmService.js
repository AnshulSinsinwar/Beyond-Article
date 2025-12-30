const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY);

/**
 * Enhance an article using Google Gemini
 * @param {Object} originalArticle - The original article
 * @param {Array} referenceArticles - Reference articles from Google search
 * @returns {Promise<Object>} Enhanced article content
 */
async function enhanceArticle(originalArticle, referenceArticles) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    
    // Build context from reference articles
    const referenceContext = referenceArticles
      .filter(ref => ref.success && ref.content)
      .map((ref, i) => `
--- Reference Article ${i + 1}: "${ref.title}" ---
URL: ${ref.url}
Content Summary:
${ref.content.substring(0, 2000)}
---
      `)
      .join('\n\n');
    
    const prompt = `You are an expert content writer and SEO specialist. Your task is to enhance and improve the following article while maintaining its core message and ideas.

## Original Article
Title: ${originalArticle.title}
Content:
${originalArticle.content.substring(0, 4000)}

## Reference Articles (for style and formatting inspiration)
${referenceContext || 'No reference articles available.'}

## Your Task
1. Rewrite and enhance the original article to make it more engaging, comprehensive, and SEO-friendly
2. Improve the structure with clear headings and subheadings
3. Add relevant examples or explanations where appropriate
4. Incorporate insights from the reference articles (if available) to make the content more comprehensive
5. Maintain the original topic and key points
6. Make the tone professional yet accessible
7. Ensure the content is well-formatted with clear paragraphs

## Output Format
Provide the enhanced article in the following JSON format:
{
  "title": "Enhanced article title (can be improved)",
  "content": "Full enhanced article content with proper formatting using markdown",
  "excerpt": "A compelling 2-3 sentence summary for preview",
  "tags": ["relevant", "tags", "for", "the", "article"]
}

Only output the JSON, nothing else.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Parse the JSON response
    let enhancedContent;
    try {
      // Try to extract JSON from the response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        enhancedContent = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('Error parsing LLM response:', parseError.message);
      // Fallback: use the text as-is
      enhancedContent = {
        title: originalArticle.title + ' [Enhanced]',
        content: text,
        excerpt: originalArticle.excerpt || text.substring(0, 200),
        tags: originalArticle.tags || []
      };
    }
    
    return {
      success: true,
      ...enhancedContent
    };
    
  } catch (error) {
    console.error('LLM Enhancement error:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Generate a summary of an article
 * @param {string} content - Article content
 * @returns {Promise<string>} Summary
 */
async function generateSummary(content) {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    
    const prompt = `Summarize the following article in 2-3 sentences:

${content.substring(0, 3000)}

Provide only the summary, nothing else.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text().trim();
    
  } catch (error) {
    console.error('Summary generation error:', error.message);
    return content.substring(0, 200) + '...';
  }
}

module.exports = { enhanceArticle, generateSummary };
