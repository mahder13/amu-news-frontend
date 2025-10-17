import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import socket from '../utils/socket';

const NewsCard = () => {
  const [activeMenu, setActiveMenu] = useState(null);
  const [news, setNews] = useState([]);
  const [userFaculty, setUserFaculty] = useState('');
  const [isLoading, setIsLoading] = useState({
    posting: false,
    replying: false,
    deleting: false,
    liking: false,
    deletingReply: false,
    likingReply: false
  });

  const toggleMenu = (newsId, e) => {
    e.stopPropagation();
    setActiveMenu(activeMenu === newsId ? null : newsId);
  };

  const closeMenu = () => {
    setActiveMenu(null);
  };

  const handleDeletePost = async (newsId) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this comment?");
    if (!confirmDelete) return;

    setIsLoading(prev => ({ ...prev, deleting: true }));

    try {
      const token = localStorage.getItem('token');
      const response = await axios.delete(
        `http://localhost:5000/api/news/deletenews/${newsId}`,
        { headers: { 'Authorization': `Bearer ${token}` } }
      );

      if (response.data.success) {
        toast.success("The Post deleted successfully!");
        setNews(prev => prev.filter(n => n._id !== newsId));
        socket.emit('newsDeleted', newsId);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete Post");
    } finally {
      setIsLoading(prev => ({ ...prev, deleting: false }));
    }
  };

  useEffect(() => {
    const fetchUserAndNews = async () => {
      const token = localStorage.getItem('token');

      try {
        const userRes = await axios.get("http://localhost:5000/api/user-profile", {
          headers: { Authorization: `Bearer ${token}` }
        });

        const facultyName = userRes.data.facultyId.facultyName;
        setUserFaculty(facultyName);

        const newsRes = await axios.get('http://localhost:5000/api/news');
        const filteredNews = newsRes.data.news.filter(
          newsItem => newsItem.faculty === facultyName
        );
        setNews(filteredNews);
      } catch (err) {
        console.error(err);
      }
    };

    fetchUserAndNews();

    // Socket Listeners
    socket.on('newsCreated', (newNews) => {
      if (newNews.faculty === userFaculty) {
        setNews(prev => [newNews, ...prev]);
      }
    });

    socket.on('newsDeleted', (deletedId) => {
      setNews(prev => prev.filter(n => n._id !== deletedId));
    });

    // Cleanup on unmount
    return () => {
      socket.off('newsCreated');
      socket.off('newsDeleted');
    };
  }, [userFaculty]);

  return (
    <div className="container-fluid py-4" onClick={closeMenu}>
      <h2 className="mb-4 text-center">Manage Posted NEWS</h2>
      <div className="row g-4">
        {news?.map((item) => (
          <div key={item._id} className="col-12 col-sm-6 col-md-4 col-lg-3">
            <div className="card h-100 news-card">
              <div className="image">
                <img
                  src={item.thumbnails[0].url}
                  alt={item.title}
                  className="card-img-top news-image"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/600x400?text=News+Image';
                  }}
                />
              </div>

              <div className="card-body d-flex flex-column">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <small className="text-muted">
                    <i className="bi bi-calendar me-1"></i>
                    {new Date(item.createdAt).toLocaleDateString()}
                  </small>

                  <div className="dropdown">
                    <button
                      className="btn btn-sm btn-link text-muted p-0"
                      onClick={(e) => toggleMenu(item._id, e)}
                      aria-label="Post actions"
                    >
                      <i className="bi bi-three-dots-vertical dropbutton"></i>
                    </button>

                    {activeMenu === item._id && (
                      <div
                        className="dropdown-menu show"
                        style={{
                          position: 'absolute',
                          inset: 'auto auto 0px 0px',
                          margin: '0px',
                          transform: 'translate(-120px, -40px)'
                        }}
                      >
                        <button
                          className="dropdown-item text-danger"
                          onClick={() => handleDeletePost(item._id)}
                        >
                          <i className="bi bi-trash me-2"></i> Delete
                        </button>
                        <Link
                          className="dropdown-item"
                          to={`/admin/handlecomment/${item._id}`}
                        >
                          <i className="bi bi-chat-left-text me-2"></i> Comments
                        </Link>
                      </div>
                    )}
                  </div>
                </div>

                <h5 className="card-title flex-grow-1">{item.title}</h5>
                <p className="card-text">
                  {item.content.replace(/<[^>]*>?/gm, '').substring(0, 40)}...
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default NewsCard;
