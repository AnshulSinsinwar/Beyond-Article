const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  excerpt: {
    type: String,
    trim: true
  },
  author: {
    type: String,
    trim: true,
    default: 'Unknown'
  },
  publishDate: {
    type: Date
  },
  sourceUrl: {
    type: String,
    trim: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  isEnhanced: {
    type: Boolean,
    default: false
  },
  originalArticleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Article',
    default: null
  },
  references: [{
    title: {
      type: String,
      trim: true
    },
    url: {
      type: String,
      trim: true
    }
  }]
}, {
  timestamps: true
});

// Index for filtering and searching
articleSchema.index({ isEnhanced: 1 });
articleSchema.index({ title: 'text', content: 'text' });

const Article = mongoose.model('Article', articleSchema);

module.exports = Article;
