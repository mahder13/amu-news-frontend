import React from 'react';
import { Link } from 'react-router-dom';
import { FaHeart, FaRegHeart, FaComment, FaEye } from 'react-icons/fa';
import './Home.css';

const NewsCard = ({ newsItem, userId, handleLike }) => {
    return (
        <div className="col-lg-4 col-md-6 mb-5">
            <div className="card h-100 bg-transparent border-0">
                {/* Image with subtle overlay */}
                {newsItem.thumbnails?.length > 0 && (
                    <div className="position-relative mb-3 overflow-hidden" style={{ height: '220px' }}>
                        <img
                            src={newsItem.thumbnails[0].url}
                            className="w-100 h-100 object-cover"
                            alt={newsItem.title}
                        />
                        <div className="position-absolute bottom-0 start-0 p-3 w-100 gradient-overlay">
                            <span className="text-white small">{newsItem.category}</span>
                        </div>
                    </div>
                )}

                {/* Content */}
                <div className="card-body p-0">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                        <small className="text-muted">
                            {new Date(newsItem.createdAt).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric'
                            })}
                        </small>
                        <div className="d-flex align-items-center">
                            <button
                                className="btn p-0 bg-transparent border-0 d-flex align-items-center"
                                onClick={() => handleLike(newsItem._id)}
                            >
                                {userId && newsItem.likes.includes(userId) ? (
                                    <FaHeart className="text-danger me-1" />
                                ) : (
                                    <FaRegHeart className="text-muted me-1" />
                                )}
                                <span className="small">{newsItem.likes.length}</span>
                            </button>
                        </div>
                    </div>

                    <h5 className="card-title mb-3 fw-normal" style={{ lineHeight: '1.4' }}>
                        {newsItem.title}
                    </h5>

                    <p className="card-text text-muted mb-3 small" style={{ lineHeight: '1.6' }}>
                        {newsItem.content.replace(/<[^>]*>?/gm, '').substring(0, 120)}...
                    </p>

                    <div className="d-flex justify-content-between align-items-center mt-4">
                        <div className="d-flex gap-3">
                            <div className="d-flex align-items-center text-muted small">
                                <FaComment className="me-1" />
                                <span>{newsItem.commentCount || 0}</span>
                            </div>
                            <div className="d-flex align-items-center text-muted small">
                                <FaEye className="me-1" />
                                <span>{newsItem.viewCount || 0}</span>
                            </div>
                        </div>

                        <Link
                            to={`/news/${newsItem._id}`}
                            className="text-decoration-none d-flex align-items-center small"
                        >
                            Read more
                            <svg
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                className="ms-1"
                            >
                                <path d="M5 12h14M12 5l7 7-7 7" />
                            </svg>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NewsCard;