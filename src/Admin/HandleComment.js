import axios from 'axios';
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import usericon from './.././asset/team.png';
import socket from '../utils/socket';
import {
  FaHeart,
  FaRegHeart,
  FaComment,
  FaShare,
  FaBookmark,
  FaChevronLeft,
} from "react-icons/fa";
import { FiClock, FiUser, FiTag } from "react-icons/fi";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const HandleComment = () => {
  const params = useParams();
  const newsId = params.id;

  const navigate = useNavigate();
  const [comments, setComments] = useState([]);
  const [newsItem, setNewsItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [news, setNews] = useState(null);

  const [isLoading, setIsLoading] = useState({
    posting: false,
    replying: false,
    deleting: false,
    liking: false,
    deletingReply: false,
    likingReply: false
  });

  useEffect(() => {
    const fetchNewsData = async () => {
      try {
        setLoading(true);
        const newsResponse = await axios.get(`http://localhost:5000/api/news/${newsId}`);
        if (!newsResponse.data.news) {
          toast.error("News article not found");
          navigate('/news');
          return;
        }
        setNews(newsResponse.data.news);
      } catch (err) {
        console.error("Error fetching news:", err);
        setError(err.response?.data?.message || "Failed to load news");
        toast.error(err.response?.data?.message || "Failed to load news");
      } finally {
        setLoading(false);
      }
    };

    fetchNewsData();
  }, [newsId, navigate]);

  useEffect(() => {
    // Listen for real-time new comments
    socket.on('newComment', (newComment) => {
      if (newComment.newsId === newsId) {
        setNews(prev => ({
          ...prev,
          newsComments: [...prev.newsComments, newComment]
        }));
      }
    });

    return () => socket.off('newComment');
  }, [newsId]);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleDeleteComment = async (commentId) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this comment?");
    if (!confirmDelete) return;

    setIsLoading(prev => ({ ...prev, deleting: true }));

    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete(
        `http://localhost:5000/api/comments/${commentId}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );

      if (response.data.success) {
        toast.success("Comment deleted successfully!");
        setNews(prev => ({
          ...prev,
          newsComments: prev.newsComments.filter(comment => comment._id !== commentId)
        }));
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete comment");
    } finally {
      setIsLoading(prev => ({ ...prev, deleting: false }));
    }
  };

  if (!news) return <div className="comment-loading">Loading...</div>;

  return (
    <div className="comment-container">
      <button
        onClick={() => navigate(-1)}
        className="comment-back-button"
      >
        &larr; Back to News
      </button>

      <div className="comment-row">
        <div className="col-lg-8">
          <article className="news-detail">
            <h1 className="mb-3">{news.title}</h1>

            <div className="d-flex align-items-center gap-3 mb-4 flex-wrap">
              <span className="text-muted">
                <FiUser /> {news.author?.username || "Anonymous"}
              </span>
              <span className="text-muted">
                <FiClock /> {new Date(news.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </span>
              <span className="badge bg-primary">{news.category}</span>
              <span className="text-muted ms-auto">
                {news.viewCount} views
              </span>
            </div>

            {news.thumbnails?.length > 0 && (
              <div className="mb-4">
                <div className="row g-3">
                  {news.thumbnails.map((thumb, index) => (
                    <div key={index} className={
                      news.thumbnails.length >= 3 ? "col-12 col-md-4" :
                        news.thumbnails.length === 2 ? "col-12 col-md-6" :
                          "col-12"
                    }>
                      <img
                        src={thumb.url}
                        className="card-img-top"
                        alt={`Thumbnail ${index + 1}`}
                        style={{ height: '180px', objectFit: 'cover' }}
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {news.video && (
              <div className="ratio ratio-16x9 mb-4">
                <video
                  controls
                  className="rounded shadow"
                  poster={news.thumbnails?.[0]?.url}
                >
                  <source src={news.video.url} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>
            )}

            <div
              className="news-content mb-5"
              style={{
                overflowWrap: 'break-word',
                wordWrap: 'break-word',
                hyphens: 'auto'
              }}
              dangerouslySetInnerHTML={{ __html: news.content }}
            />

            {news.tags?.length > 0 && (
              <div className="mb-4">
                <h5>Tags:</h5>
                <div className="d-flex flex-wrap gap-2">
                  {news.tags.map((tag, i) => (
                    <span key={i} className="badge bg-secondary">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </article>
        </div>

        <div className="comment-comments-column">
          <div className="comment-comments-card">
            <div className="comment-header">
              <h5 className="comment-header-title">Comments ({news.newsComments.length})</h5>
            </div>
            <div className="comment-body">
              {news.newsComments.length === 0 ? (
                <div className="comment-empty">No comments yet</div>
              ) : (
                <div className="comment-list">
                  {news.newsComments.map(comment => (
                    <div key={comment._id} className="comment-item">
                      <div className="comment-content">
                        <h6 className="comment-author">{comment.author?.username}</h6>
                        <p className="comment-text">{comment.content}</p>
                        <small className="comment-timestamp">
                          {formatDate(comment.createdAt)}
                        </small>
                      </div>
                      <button
                        onClick={() => handleDeleteComment(comment._id)}
                        className="comment-delete-button"
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HandleComment;