import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';

const API_URL = import.meta.env.VITE_API_URL || '/api';

function ArticlePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [originalArticle, setOriginalArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchArticle();
  }, [id]);

  const fetchArticle = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/articles/${id}`);

      if (response.data.success) {
        const articleData = response.data.data;
        setArticle(articleData);

        if (articleData.isEnhanced && articleData.originalArticleId) {
          try {
            const originalId = typeof articleData.originalArticleId === 'string'
              ? articleData.originalArticleId
              : articleData.originalArticleId._id;
            const originalResponse = await axios.get(`${API_URL}/articles/${originalId}`);
            if (originalResponse.data.success) {
              setOriginalArticle(originalResponse.data.data);
            }
          } catch (err) {
            console.error('Error fetching original article:', err);
          }
        }
      }
    } catch (err) {
      console.error('Error fetching article:', err);
      setError('Failed to load article.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="article-page">
        <div className="loader">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="article-page">
        <div className="state-card">
          <h3 className="state-title">Article Not Found</h3>
          <p className="state-message">{error || 'The requested article could not be found.'}</p>
          <Link to="/" className="btn btn-primary">Back to Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="article-page fade-in">
      <div className="article-container">
        <button onClick={() => navigate(-1)} className="back-btn">
          ← Back to Articles
        </button>

        <article className="article">
          <header className="article-header">
            <div className="article-meta">
              <span className={`badge ${article.isEnhanced ? 'badge-enhanced' : 'badge-original'}`}>
                {article.isEnhanced ? '✨ Enhanced' : '📄 Original'}
              </span>
              <span className="card-date">{formatDate(article.publishDate || article.createdAt)}</span>
            </div>

            <h1 className="article-title">{article.title}</h1>

            <p className="article-author">
              By <strong>{article.author || 'BeyondChats'}</strong>
            </p>

            {article.tags && article.tags.length > 0 && (
              <div className="article-tags">
                {article.tags.map((tag, index) => (
                  <span key={index} className={`tag ${article.isEnhanced ? 'enhanced' : ''}`}>
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </header>

          {article.isEnhanced && originalArticle && (
            <div className="original-link">
              <span>📌 This is an AI-enhanced version of:</span>
              <Link to={`/article/${originalArticle._id}`}>
                {originalArticle.title}
              </Link>
            </div>
          )}

          <div className="article-content">
            <ReactMarkdown>{article.content}</ReactMarkdown>
          </div>

          {article.isEnhanced && article.references && article.references.length > 0 && (
            <div className="references">
              <h4>📚 Reference Sources</h4>
              <p className="references-note">
                This enhanced article was inspired by the following sources:
              </p>
              {article.references.map((ref, index) => (
                <a
                  key={index}
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="reference-item"
                >
                  <span className="reference-number">{index + 1}.</span>
                  <span className="reference-title">{ref.title}</span>
                  <span className="reference-url">{ref.url}</span>
                </a>
              ))}
            </div>
          )}

          {article.sourceUrl && (
            <div className="source-link">
              <a href={article.sourceUrl} target="_blank" rel="noopener noreferrer">
                View Original Source on BeyondChats →
              </a>
            </div>
          )}
        </article>
      </div>
    </div>
  );
}

export default ArticlePage;
