import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaHeart, FaRegHeart, FaComment, FaChevronLeft, FaChevronRight, FaEye } from 'react-icons/fa';
import NewsCard from './NewsCard';

const Home = () => {
    const [news, setNews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedTag, setSelectedTag] = useState('All');
    const [currentPage, setCurrentPage] = useState(1);
    const newsPerPage = 2;
    const [tags, setTags] = useState([]);
    const [userId, setUserId] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchNewsAndTags = async () => {
            try {
                // Get user ID from token if logged in
                const token = localStorage.getItem('token');
                if (token) {
                    const decoded = JSON.parse(atob(token.split('.')[1]));
                    setUserId(decoded.id);
                }

                const newsResponse = await axios.get('http://localhost:5000/api/news');
                setNews(newsResponse.data.news);
                const allTags = ['All', ...new Set(newsResponse.data.news.map(item => item.category))];
                setTags(allTags);

                setLoading(false);
            } catch (err) {
                setError(err.response?.data?.message || "Failed to load news");
                setLoading(false);
            }
        };

        fetchNewsAndTags();
    }, []);

    const handleLike = async (id) => {
        const token = localStorage.getItem('token');
        if (!token) {
            // Redirect to login page with return path
            navigate('/login', { state: { from: window.location.pathname } });
            return;
        }

        try {
            await axios.post(
                `http://localhost:5000/api/news/${id}/like`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );

            setNews(prevNews =>
                prevNews.map(item =>
                    item._id === id
                        ? {
                            ...item,
                            likes: item.likes.includes(userId)
                                ? item.likes.filter(likeId => likeId !== userId)
                                : [...item.likes, userId],
                            likeCount: item.likes.includes(userId)
                                ? item.likeCount - 1
                                : item.likeCount + 1
                        }
                        : item
                )
            );
        } catch (err) {
            console.error('Error liking news:', err);
        }
    };

    const filteredNews = selectedTag === 'All'
        ? news
        : news.filter(item => item.category === selectedTag);

    const indexOfLastNews = currentPage * newsPerPage;
    const indexOfFirstNews = indexOfLastNews - newsPerPage;
    const currentNews = filteredNews.slice(indexOfFirstNews, indexOfLastNews);
    const totalPages = Math.ceil(filteredNews.length / newsPerPage);

    const nextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
        }
    };

    const prevPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    // Get top 5 most viewed news for featured section
    const featuredNews = [...news]
        .sort((a, b) => b.viewCount - a.viewCount)
        .slice(0, 5);
    const recentNews = [...news]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 6);


    if (loading) return <div className="text-center py-5">Loading news...</div>;
    if (error) return <div className="alert alert-danger">{error}</div>;

    return (
        <div className="container-fluid mt-3">
            <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 g-4">
                {recentNews.map(newsItem => (
                    <NewsCard
                        key={newsItem._id}
                        newsItem={newsItem}
                        userId={userId}
                        handleLike={handleLike}
                    />
                ))}
            </div>
            <div className="row">
                <div className="col-md-9">
                    <div className="d-flex justify-content-end">
                        <div className="category-filter d-flex flex-nowrap overflow-auto pb-3">
                            <div className="d-flex gap-2">
                                {tags.map((tag) => (
                                    <button
                                        key={tag}
                                        className={`btn btn-sm flex-shrink-0 ${selectedTag === tag ? 'btn-primary' : 'btn-outline-primary'}`}
                                        onClick={() => {
                                            setSelectedTag(tag);
                                            setCurrentPage(1);
                                        }}
                                    >
                                        {tag}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="row">
                        {currentNews.map(newsItem => (
                            <div key={newsItem._id} className="col-md-6 mb-4">
                                <div className="card h-100">
                                    {newsItem.thumbnails?.length > 0 && (
                                        <img
                                            src={newsItem.thumbnails[0].url}
                                            className="card-img-top"
                                            alt={newsItem.title}
                                            style={{ height: '180px', objectFit: 'cover' }}
                                        />
                                    )}
                                    <div className="card-body">
                                        <div className="d-flex justify-content-between align-items-start mb-2">
                                            <span className="badge bg-secondary">{newsItem.category}</span>
                                            <small className="text-muted">
                                                {new Date(newsItem.createdAt).toLocaleDateString()}
                                            </small>
                                        </div>
                                        <h5 className="card-title">{newsItem.title}</h5>

                                        <p className="card-text">
                                            {newsItem.content.replace(/<[^>]*>?/gm, '').substring(0, 100)}...
                                        </p>
                                    </div>
                                    <div className="card-footer bg-white border-top-0">
                                        <div className="d-flex justify-content-between">
                                            <div>
                                                <button
                                                    className="btn btn-sm p-0 me-3"
                                                    onClick={() => handleLike(newsItem._id)}
                                                >
                                                    {userId && newsItem.likes.includes(userId) ? (
                                                        <FaHeart className="text-danger" />
                                                    ) : (
                                                        <FaRegHeart />
                                                    )}
                                                    <span className="ms-1">{newsItem.likeCount}</span>
                                                </button>
                                                <button className="btn btn-sm p-0 me-3">
                                                    <FaComment />
                                                    <span className="ms-1">{newsItem.commentCount}</span>
                                                </button>
                                                <button className="btn btn-sm p-0">
                                                    <FaEye className="me-1" />
                                                    <span>{newsItem.viewCount || 0}</span>
                                                </button>
                                            </div>
                                            <Link
                                                to={`/news/${newsItem._id}`}
                                                className="btn btn-sm btn-outline-dark"
                                            >
                                                Read More
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {filteredNews.length > newsPerPage && (
                        <div className="d-flex justify-content-center mt-4">
                            <button
                                onClick={prevPage}
                                disabled={currentPage === 1}
                                className="btn btn-outline-primary mx-1"
                            >
                                <FaChevronLeft /> Previous
                            </button>

                            <span className="mx-2 align-self-center">
                                Page {currentPage} of {totalPages}
                            </span>

                            <button
                                onClick={nextPage}
                                disabled={currentPage === totalPages}
                                className="btn btn-outline-primary mx-1"
                            >
                                Next <FaChevronRight />
                            </button>
                        </div>
                    )}
                </div>

                <div className="col-md-3">
                    <h5>Featured News</h5>
                    <hr />
                    {featuredNews.map((item, index) => (
                        <div key={index} className="d-flex mb-3">
                            {item.thumbnails?.length > 0 && (
                                <img
                                    src={item.thumbnails[0].url}
                                    alt="Thumbnail"
                                    className="rounded me-2"
                                    style={{ width: '80px', height: '60px', objectFit: 'cover' }}
                                />
                            )}
                            <div>
                                <p className="mb-0"><strong>{item.title.substring(0, 30)}...</strong></p>
                                <small className="text-muted">
                                    {new Date(item.createdAt).toLocaleDateString()}
                                </small>
                                <div className="text-muted small">Views: {item.viewCount || 0}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
          
        </div>
    );
};

export default Home;