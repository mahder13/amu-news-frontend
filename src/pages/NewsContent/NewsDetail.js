import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import {
    FaHeart,
    FaRegHeart,
    FaComment,
    FaShare,
    FaBookmark,
    FaChevronLeft,
} from "react-icons/fa";
import { FiClock, FiUser } from "react-icons/fi";
import { toast } from "react-toastify";
import usericon from "./../../asset/team.png";
import Comment from "./Comment";
import "react-toastify/dist/ReactToastify.css";

const NewsDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [news, setNews] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [liked, setLiked] = useState(false);
    const [relatedNews, setRelatedNews] = useState([]);
    const [isBookmarked, setIsBookmarked] = useState(false);

    useEffect(() => {
        const fetchNewsData = async () => {
            try {
                setLoading(true);
                const response = await axios.get(
                    `http://localhost:5000/api/news/${id}`
                );
                const newsData = response.data.news;
                if (!newsData) {
                    toast.error("News not found");
                    navigate("/news");
                    return;
                }

                setNews(newsData);
                setLiked(
                    newsData.likes?.some(
                        (l) =>
                            l._id ===
                            JSON.parse(atob(localStorage.getItem("token")?.split(".")[1])).id
                    )
                );
            } catch (err) {
                setError(err.response?.data?.message || "Failed to load news");
                toast.error(err.response?.data?.message || "Failed to load news");
            } finally {
                setLoading(false);
            }
        };

        fetchNewsData();
    }, [id, navigate]);

    const handleLike = async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            toast.info("Please login to like the news");
            navigate("/login");
            return;
        }

        try {
            const response = await axios.post(
                `http://localhost:5000/api/news/${id}/like`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setLiked(response.data.isLiked);
            setNews((prev) => ({
                ...prev,
                likeCount: response.data.isLiked
                    ? prev.likeCount + 1
                    : prev.likeCount - 1,
            }));
            toast.success(response.data.isLiked ? "Liked!" : "Unliked");
        } catch (err) {
            toast.error("Failed to update like");
        }
    };

    const handleBookmark = async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            toast.info("Please login to bookmark");
            navigate("/login");
            return;
        }

        try {
            const response = await axios.post(
                `http://localhost:5000/api/bookmarks/${id}`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );
            setIsBookmarked(response.data.isBookmarked);
            toast.success(
                response.data.isBookmarked ? "Bookmarked!" : "Bookmark removed"
            );
        } catch (err) {
            toast.error("Failed to bookmark");
        }
    };

    const shareNews = () => {
        if (navigator.share) {
            navigator
                .share({
                    title: news.title,
                    text: news.content.substring(0, 100),
                    url: window.location.href,
                })
                .catch(() => toast.error("Failed to share"));
        } else {
            navigator.clipboard
                .writeText(window.location.href)
                .then(() => toast.success("Link copied"))
                .catch(() => toast.error("Copy failed"));
        }
    };

    if (loading)
        return (
            <div className="text-center py-5">
                <div className="spinner-border" />
            </div>
        );
    if (error)
        return <div className="alert alert-danger text-center">{error}</div>;
    if (!news) return <p>No news found</p>;

    return (
        <div className="container-fluid px-0  px-md-3 mt-3">
            <div className="row mx-0 px-0">
                <div className="col-lg-8 ">
                    <div className="card shadow-sm px-0 mx-0">
                        <div className="card-body">
                            <h4 className="card-title fw-bold">{news.title}</h4>
                            <div className="d-flex flex-wrap mb-2 text-muted small">
                                <span className="me-3">
                                    <FiUser /> {news.author?.username || "Unknown"}
                                </span>
                                <span className="me-3">
                                    <FiClock />{" "}
                                    {new Date(news.createdAt).toLocaleDateString()}
                                </span>
                                <span className="me-3">
                                    <span className="badge bg-secondary">{news.category}</span>
                                </span>
                                <span className="ms-auto">{news.viewCount} views</span>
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
                                <div className="mb-3 ratio ratio-16x9">
                                    <video controls className="w-100 rounded">
                                        <source src={news.video.url} type="video/mp4" />
                                        Your browser does not support the video tag.
                                    </video>
                                </div>
                            )}
                            <div
                                className="mb-3"
                                dangerouslySetInnerHTML={{ __html: news.content }}
                            />
                            {news.tags && news.tags.length > 0 && (
                                <div className="mb-3">
                                    <strong>Tags:</strong>{" "}
                                    {news.tags.map((tag, idx) => (
                                        <span key={idx} className="badge bg-light text-dark me-2">
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            )}
                            <div className="d-flex flex-wrap gap-2 border-top pt-3 mt-3">
                                <button
                                    className={`btn btn-sm ${liked ? "btn-danger" : "btn-outline-danger"
                                        }`}
                                    onClick={handleLike}
                                >
                                    {liked ? <FaHeart /> : <FaRegHeart />} {news.likeCount}
                                </button>
                                <button className="btn btn-sm btn-outline-primary">
                                    <FaComment /> {news.newsComments?.length}
                                </button>
                                <button
                                    className="btn btn-sm btn-outline-secondary"
                                    onClick={shareNews}
                                >
                                    <FaShare /> Share
                                </button>
                                <button
                                    className={`btn btn-sm ${isBookmarked ? "btn-success" : "btn-outline-success"
                                        } ms-auto`}
                                    onClick={handleBookmark}
                                >
                                    <FaBookmark /> {isBookmarked ? "Saved" : "Save"}
                                </button>
                            </div>
                            <div className="mt-4">
                                <Comment newsId={id} commentDatas={news.newsComments} />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-lg-4 mt-4 mt-lg-0">
                    <div className="sticky-top" style={{ top: "80px" }}>
                        <div className="card mb-4 shadow-sm">
                            <div className="card-header bg-primary text-white">
                                Related News
                            </div>
                            <div className="card-body">
                                {relatedNews.length > 0 ? (
                                    relatedNews.map((related) => (
                                        <Link
                                            key={related._id}
                                            to={`/news/${related._id}`}
                                            className="text-decoration-none"
                                        >
                                            <h6>{related.title}</h6>
                                            <small className="text-muted">
                                                {new Date(related.createdAt).toLocaleDateString()}
                                            </small>
                                            <hr />
                                        </Link>
                                    ))
                                ) : (
                                    <p className="text-muted">No related news</p>
                                )}
                            </div>
                        </div>
                        <div className="card shadow-sm">
                            <div className="card-header bg-primary text-white">
                                About Author
                            </div>
                            <div className="card-body d-flex align-items-start">
                                <img
                                    src={
                                        news.author?.avatar
                                            ? `http://localhost:5000${news.author.avatar}`
                                            : usericon
                                    }
                                    className="rounded-circle me-3"
                                    width="50"
                                    height="50"
                                    alt="author"
                                />
                                <div>
                                    <h6 className="mb-0">{news.author?.username}</h6>
                                    <small className="text-muted">{news.author?.role}</small>
                                    <p className="small mt-2">
                                        {news.author?.bio || "No bio available"}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NewsDetail;
