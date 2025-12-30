const express = require('express');
const router = express.Router();
const Article = require('../models/Article');

// GET all articles with optional filtering
router.get('/', async (req, res) => {
  try {
    const { isEnhanced, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (isEnhanced !== undefined) {
      query.isEnhanced = isEnhanced === 'true';
    }
    
    const articles = await Article.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .select('-content'); // Exclude content for list view
    
    const total = await Article.countDocuments(query);
    
    res.json({
      success: true,
      data: articles,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching articles',
      error: error.message
    });
  }
});

// GET single article by ID
router.get('/:id', async (req, res) => {
  try {
    const article = await Article.findById(req.params.id)
      .populate('originalArticleId', 'title sourceUrl');
    
    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }
    
    res.json({
      success: true,
      data: article
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching article',
      error: error.message
    });
  }
});

// POST create new article
router.post('/', async (req, res) => {
  try {
    const {
      title,
      content,
      excerpt,
      author,
      publishDate,
      sourceUrl,
      tags,
      isEnhanced,
      originalArticleId,
      references
    } = req.body;
    
    const article = new Article({
      title,
      content,
      excerpt,
      author,
      publishDate,
      sourceUrl,
      tags,
      isEnhanced: isEnhanced || false,
      originalArticleId,
      references
    });
    
    await article.save();
    
    res.status(201).json({
      success: true,
      message: 'Article created successfully',
      data: article
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error creating article',
      error: error.message
    });
  }
});

// PUT update article
router.put('/:id', async (req, res) => {
  try {
    const {
      title,
      content,
      excerpt,
      author,
      publishDate,
      sourceUrl,
      tags,
      isEnhanced,
      originalArticleId,
      references
    } = req.body;
    
    const article = await Article.findByIdAndUpdate(
      req.params.id,
      {
        title,
        content,
        excerpt,
        author,
        publishDate,
        sourceUrl,
        tags,
        isEnhanced,
        originalArticleId,
        references
      },
      { new: true, runValidators: true }
    );
    
    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Article updated successfully',
      data: article
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error updating article',
      error: error.message
    });
  }
});

// DELETE article
router.delete('/:id', async (req, res) => {
  try {
    const article = await Article.findByIdAndDelete(req.params.id);
    
    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Article deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting article',
      error: error.message
    });
  }
});

module.exports = router;
