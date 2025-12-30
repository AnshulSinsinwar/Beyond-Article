import { useState, useEffect } from 'react';
import axios from 'axios';
import ArticleCard from '../components/ArticleCard';

const API_URL = import.meta.env.VITE_API_URL || '/api';

function HomePage() {
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        fetchArticles();
    }, []);

    const fetchArticles = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`${API_URL}/articles`, {
                params: { limit: 50 }
            });

            if (response.data.success) {
                setArticles(response.data.data);
            }
        } catch (err) {
            console.error('Error fetching articles:', err);
            setError('Failed to load articles. Make sure the backend server is running.');
        } finally {
            setLoading(false);
        }
    };

    const filteredArticles = articles.filter(article => {
        if (filter === 'all') return true;
        if (filter === 'original') return !article.isEnhanced;
        if (filter === 'enhanced') return article.isEnhanced;
        return true;
    });

    const originalCount = articles.filter(a => !a.isEnhanced).length;
    const enhancedCount = articles.filter(a => a.isEnhanced).length;

    return (
        <div className="fade-in">
            <div className="page-header">
                <h1 className="page-title">Article Hub</h1>
                <p className="page-subtitle">
                    Explore our collection of articles on AI chatbots, customer engagement,
                    and digital assistants. See both original content and AI-enhanced versions.
                </p>
            </div>

            <div className="filter-tabs">
                <button
                    className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
                    onClick={() => setFilter('all')}
                >
                    All Articles ({articles.length})
                </button>
                <button
                    className={`filter-tab ${filter === 'original' ? 'active' : ''}`}
                    onClick={() => setFilter('original')}
                >
                    📄 Original ({originalCount})
                </button>
                <button
                    className={`filter-tab ${filter === 'enhanced' ? 'active' : ''}`}
                    onClick={() => setFilter('enhanced')}
                >
                    ✨ Enhanced ({enhancedCount})
                </button>
            </div>

            {loading ? (
                <div className="loader">
                    <div className="spinner"></div>
                </div>
            ) : error ? (
                <div className="state-card">
                    <div className="state-icon">⚠️</div>
                    <h3 className="state-title" style={{ color: '#f56565' }}>Connection Error</h3>
                    <p className="state-message">{error}</p>
                    <button className="btn btn-primary" onClick={fetchArticles}>
                        Try Again
                    </button>
                </div>
            ) : filteredArticles.length === 0 ? (
                <div className="state-card">
                    <div className="state-icon">📚</div>
                    <h3 className="state-title">No articles found</h3>
                    <p className="state-message">
                        {filter === 'all'
                            ? 'No articles in the database yet. Run the scraper first.'
                            : `No ${filter} articles available.`
                        }
                    </p>
                </div>
            ) : (
                <div className="articles-grid">
                    {filteredArticles.map((article, index) => (
                        <div
                            key={article._id}
                            className="fade-in"
                            style={{ animationDelay: `${index * 0.1}s` }}
                        >
                            <ArticleCard article={article} />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default HomePage;
