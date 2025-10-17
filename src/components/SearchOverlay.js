import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const SearchOverlay = ({ searchQuery, isMobile, closeSearch, navigateToNews }) => {
    const [newsData, setNewsData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [dynamicResults, setDynamicResults] = useState([]);

    // Fetch all news data
    useEffect(() => {
        const fetchNews = async () => {
            try {
                setLoading(true);
                setError(null);
                const { data } = await axios.get('http://localhost:5000/api/news');
                setNewsData(data.news);
            } catch (err) {
                console.error("Failed to fetch news:", err);
                setError("Failed to load news. Please try again later.");
            } finally {
                setLoading(false);
            }
        };

        fetchNews();
    }, []);

    // Dynamic search as user types
    useEffect(() => {
        const debounceTimer = setTimeout(() => {
            if (searchQuery.trim()) {
                const query = searchQuery.toLowerCase();
                const results = newsData.filter(news => (
                    news?.title?.toLowerCase().includes(query) ||
                    news?.tags?.some(tag => tag?.toLowerCase().includes(query)) ||
                    news?.category?.toLowerCase().includes(query)
                )).slice(0, 5); // Show top 5 dynamic results

                setDynamicResults(results);
            } else {
                setDynamicResults([]);
            }
        }, 200);

        return () => clearTimeout(debounceTimer);
    }, [searchQuery, newsData]);

    const filteredNews = newsData.filter(news => {
        if (!news) return false;
        const query = searchQuery.toLowerCase();
        return (
            news.title?.toLowerCase().includes(query) ||
            news.tags?.some(tag => tag?.toLowerCase().includes(query)) ||
            news.category?.toLowerCase().includes(query)
        );
    });

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

   

    const MobileNewsItem = ({ news }) => (
        <div
            onClick={() => navigateToNews(news._id)}
            style={{
                display: 'flex',
                gap: '12px',
                padding: '12px',
                borderBottom: '1px solid #eee',
                alignItems: 'center',
                backgroundColor: '#fff',
                cursor: 'pointer'
            }}
        >
            {news.thumbnails?.[0]?.url && (
                <img
                    src={news.thumbnails[0].url}
                    alt=""
                    style={{
                        width: '80px',
                        height: '80px',
                        objectFit: 'cover',
                        borderRadius: '4px'
                    }}
                />
            )}
            <div style={{ flex: 1 }}>
                <h6 style={{
                    margin: 0,
                    fontSize: '14px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                }}>
                    {news.title}
                </h6>
                <div style={{
                    display: 'flex',
                    gap: '12px',
                    fontSize: '12px',
                    color: '#666',
                    marginTop: '4px'
                }}>
                    <span>{formatDate(news.createdAt)}</span>
                    <span><i className="bi bi-eye"></i> {news.viewCount || 0}</span>
                </div>
            </div>
        </div>
    );

    const DesktopNewsItem = ({ news }) => (
        <div
            onClick={() => navigateToNews(news._id)}
            style={{
                backgroundColor: 'white',
                borderRadius: '8px',
                overflow: 'hidden',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                ':hover': {
                    transform: 'translateY(-3px)',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.12)'
                }
            }}
        >
            {news.thumbnails?.[0]?.url && (
                <div style={{
                    height: '200px',
                    backgroundImage: `url(${news.thumbnails[0].url})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    position: 'relative'
                }}>
                    <span style={{
                        backgroundColor: 'rgba(0, 86, 179, 0.9)',
                        color: 'white',
                        padding: '0.25rem 0.5rem',
                        borderRadius: '4px',
                        fontSize: '0.75rem',
                        position: 'absolute',
                        bottom: '1rem',
                        left: '1rem'
                    }}>
                        {news.category}
                    </span>
                </div>
            )}
            <div style={{ padding: '1.25rem' }}>
                <h5 style={{
                    margin: '0 0 0.75rem 0',
                    color: '#212529',
                    lineHeight: '1.4',
                    fontSize: '1.1rem',
                    fontWeight: '600'
                }}>
                    {news.title}
                </h5>
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.8rem',
                    color: '#6c757d'
                }}>
                    <div>
                        <i className="bi bi-calendar me-1"></i>
                        {formatDate(news.createdAt)}
                    </div>
                    <div>
                        <i className="bi bi-eye me-1"></i>
                        {news.viewCount || 0} views
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div style={{
            position: 'fixed',
            top: isMobile ? '112px' : '80px',
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: '#fff',
            zIndex: 1050,
            overflowY: 'auto',
            padding: isMobile ? '0' : '1.5rem',
        }}>
            {/* Close Button at Top */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1.5rem',
                padding: isMobile ? '1rem 1rem 0.5rem' : '0 0 1rem',
                borderBottom: '1px solid #e9ecef'
            }}>
                <h4 style={{ margin: 0, color: '#212529', fontWeight: '600' }}>
                    {loading ? 'Searching...' : `"Searching for" ${searchQuery.toLowerCase() } `}
                </h4>
                <button
                    onClick={closeSearch}
                    style={{
                        background: 'none',
                        border: 'none',
                        fontSize: '1.5rem',
                        cursor: 'pointer',
                        color: '#6c757d',
                        padding: '0.5rem',
                        marginRight: '-0.5rem'
                    }}
                    aria-label="Close search"
                >
                    <i className="bi bi-x-lg"></i>
                </button>
            </div>

          

            <div style={{
                maxWidth: '1200px',
                margin: '0 auto',
                minHeight: '100%'
            }}>
                {loading ? (
                    <div style={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        height: '50vh'
                    }}>
                        <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                    </div>
                ) : error ? (
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: '50vh',
                        textAlign: 'center',
                        color: '#dc3545'
                    }}>
                        <i className="bi bi-exclamation-triangle-fill" style={{
                            fontSize: '2rem',
                            marginBottom: '1rem'
                        }}></i>
                        <h5>{error}</h5>
                    </div>
                ) : filteredNews.length > 0 ? (
                    <div style={isMobile ? {} : {
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
                        gap: '1.25rem',
                        padding: '0.5rem'
                    }}>
                        {filteredNews.map(news => (
                            isMobile ?
                                <MobileNewsItem key={news._id} news={news} /> :
                                <DesktopNewsItem key={news._id} news={news} />
                        ))}
                    </div>
                ) : (
                    <div style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: '50vh',
                        textAlign: 'center',
                        color: '#6c757d'
                    }}>
                        <div style={{
                            fontSize: '3.5rem',
                            color: '#e9ecef',
                            marginBottom: '1rem',
                            lineHeight: '1'
                        }}>
                            <i className="bi bi-search"></i>
                        </div>
                        <h5 style={{ fontWeight: '500', marginBottom: '0.5rem' }}>
                            No results found
                        </h5>
                        <p style={{ maxWidth: '300px', marginBottom: '0' }}>
                            Try different keywords or check back later
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SearchOverlay;