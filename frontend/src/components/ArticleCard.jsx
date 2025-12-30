import { Link } from 'react-router-dom';

function ArticleCard({ article }) {
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const truncateText = (text, maxLength) => {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength).trim() + '...';
  };

  return (
    <Link to={`/article/${article._id}`} className="article-card">
      <div className="card-header">
        <span className={`badge ${article.isEnhanced ? 'badge-enhanced' : 'badge-original'}`}>
          {article.isEnhanced ? '✨ Enhanced' : '📄 Original'}
        </span>
        <span className="card-date">{formatDate(article.publishDate || article.createdAt)}</span>
      </div>

      <h3 className="card-title">{article.title}</h3>

      <p className="card-excerpt">
        {truncateText(article.excerpt || article.content, 150)}
      </p>

      <div className="card-footer">
        <div className="card-meta">
          <span className="card-author">By {article.author || 'BeyondChats'}</span>

          {article.tags && article.tags.length > 0 && (
            <div className="card-tags">
              {article.tags.slice(0, 2).map((tag, index) => (
                <span key={index} className={`tag ${article.isEnhanced ? 'enhanced' : ''}`}>
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <span className="read-more">Read Article →</span>
      </div>
    </Link>
  );
}

export default ArticleCard;
