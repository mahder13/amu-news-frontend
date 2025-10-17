import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import usericon from './../../asset/team.png';
import { FaHeart, FaRegHeart, FaReply, FaTrash } from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function Comment({ newsId, commentDatas }) {
    const navigate = useNavigate();
    const [comments, setComments] = useState([]);
    const [addComment, setAddComment] = useState({ content: '', newsId });
    const [replyingTo, setReplyingTo] = useState(null);
    const [parentReplyId, setParentReplyId] = useState(null);
    const [replyText, setReplyText] = useState("");
    const [visibleCount, setVisibleCount] = useState(2);
    const [isLoading, setIsLoading] = useState({
        posting: false,
        replying: false,
        deleting: false,
        liking: false,
        deletingReply: false,
        likingReply: false
    });

    // Check authentication and redirect if not logged in
    const checkAuth = (action = "perform this action") => {
        const token = localStorage.getItem('token');
        if (!token) {
            toast.info(`Please login to ${action}`);
            navigate('/login', { state: { from: window.location.pathname } });
            return false;
        }
        return true;
    };

    // Sort comments by date when component mounts or commentDatas changes
    useEffect(() => {
        if (commentDatas) {
            const sortedComments = [...commentDatas].sort((a, b) =>
                new Date(b.createdAt) - new Date(a.createdAt)
            );
            setComments(sortedComments);
        }
    }, [commentDatas]);

    const getCurrentUser = () => {
        const token = localStorage.getItem('token');
        if (!token) return null;
        try {
            const decoded = JSON.parse(atob(token.split('.')[1]));
            return decoded;
        } catch (error) {
            console.error("Error decoding token:", error);
            return null;
        }
    };

    const currentUser = getCurrentUser();

    const handleCommentPosting = async (e) => {
        e.preventDefault();

        if (!checkAuth("post comments")) return;

        setIsLoading(prev => ({ ...prev, posting: true }));

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                'http://localhost:5000/api/comments/createComment',
                { content: addComment.content, newsId },
                { headers: { 'Authorization': `Bearer ${token}` } }
            );

            if (response.data.success) {
                toast.success("Comment posted successfully!");
                setAddComment({ ...addComment, content: '' });
                setComments(prev => [response.data.comment, ...prev]);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to post comment");
        } finally {
            setIsLoading(prev => ({ ...prev, posting: false }));
        }
    };

    const handleAddReply = async (commentId) => {
        if (!replyText.trim()) {
            toast.error("Reply cannot be empty");
            return;
        }

        if (!checkAuth("post replies")) return;

        setIsLoading(prev => ({ ...prev, replying: true }));

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                'http://localhost:5000/api/replies/',
                {
                    content: replyText,
                    commentId,
                    parentReplyId: parentReplyId || null
                },
                { headers: { 'Authorization': `Bearer ${token}` } }
            );

            if (response.data.success) {
                toast.success("Reply posted successfully!");
                setReplyText("");
                setReplyingTo(null);
                setParentReplyId(null);

                setComments(prev => prev.map(comment => {
                    if (comment._id === commentId) {
                        if (response.data.isMainCommentReply) {
                            return {
                                ...comment,
                                replies: [response.data.reply, ...(comment.replies || [])],
                                replyCount: (comment.replyCount || 0) + 1
                            };
                        }
                        return {
                            ...comment,
                            replies: comment.replies.map(reply => {
                                if (reply._id === parentReplyId) {
                                    return {
                                        ...reply,
                                        replies: [response.data.reply, ...(reply.replies || [])],
                                        replyCount: (reply.replyCount || 0) + 1
                                    };
                                }
                                return reply;
                            })
                        };
                    }
                    return comment;
                }));
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to post reply");
        } finally {
            setIsLoading(prev => ({ ...prev, replying: false }));
        }
    };

    const handleDeleteComment = async (commentId, authorId) => {
        if (!currentUser || currentUser.id !== authorId) {
            toast.error("You can only delete your own comments");
            return;
        }

        const confirmDelete = window.confirm("Are you sure you want to delete this comment?");
        if (!confirmDelete) return;

        if (!checkAuth("delete comments")) return;

        setIsLoading(prev => ({ ...prev, deleting: true }));

        try {
            const token = localStorage.getItem('token');
            const response = await axios.delete(
                `http://localhost:5000/api/comments/${commentId}`,
                { headers: { 'Authorization': `Bearer ${token}` } }
            );

            if (response.data.success) {
                toast.success("Comment deleted successfully!");
                setComments(prev => prev.filter(comment => comment._id !== commentId));
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to delete comment");
        } finally {
            setIsLoading(prev => ({ ...prev, deleting: false }));
        }
    };

    const handleDeleteReply = async (replyId, commentId, authorId) => {
        if (!currentUser || currentUser.id !== authorId) {
            toast.error("You can only delete your own replies");
            return;
        }

        const confirmDelete = window.confirm("Are you sure you want to delete this reply?");
        if (!confirmDelete) return;

        if (!checkAuth("delete replies")) return;

        setIsLoading(prev => ({ ...prev, deletingReply: true }));

        try {
            const token = localStorage.getItem('token');
            const response = await axios.delete(
                `http://localhost:5000/api/replies/${replyId}`,
                { headers: { 'Authorization': `Bearer ${token}` } }
            );

            if (response.data.success) {
                toast.success("Reply deleted successfully!");
                setComments(prev =>
                    prev.map(comment =>
                        comment._id === commentId
                            ? {
                                ...comment,
                                replies: comment.replies.filter(reply => reply._id !== replyId),
                                replyCount: (comment.replyCount || 0) - 1
                            }
                            : comment
                    )
                );
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to delete reply");
        } finally {
            setIsLoading(prev => ({ ...prev, deletingReply: false }));
        }
    };

    const handleLikeComment = async (commentId) => {
        if (!checkAuth("like comments")) return;

        setIsLoading(prev => ({ ...prev, liking: true }));

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                `http://localhost:5000/api/comments/like/${commentId}`,
                {},
                { headers: { 'Authorization': `Bearer ${token}` } }
            );

            if (response.data.success) {
                setComments(prev =>
                    prev.map(comment =>
                        comment._id === commentId
                            ? {
                                ...comment,
                                likes: response.data.likes,
                                likedBy: response.data.likedBy
                            }
                            : comment
                    )
                );
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to like comment");
        } finally {
            setIsLoading(prev => ({ ...prev, liking: false }));
        }
    };

    const handleLikeReply = async (replyId, commentId) => {
        if (!checkAuth("like replies")) return;

        setIsLoading(prev => ({ ...prev, likingReply: true }));

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                `http://localhost:5000/api/replies/like/${replyId}`,
                {},
                { headers: { 'Authorization': `Bearer ${token}` } }
            );

            if (response.data.success) {
                setComments(prev =>
                    prev.map(comment => {
                        if (comment._id === commentId) {
                            return {
                                ...comment,
                                replies: comment.replies.map(reply => {
                                    if (reply._id === replyId) {
                                        return {
                                            ...reply,
                                            likes: response.data.likes,
                                            likedBy: response.data.likedBy
                                        };
                                    }
                                    if (reply.replies) {
                                        return {
                                            ...reply,
                                            replies: reply.replies.map(nestedReply => {
                                                if (nestedReply._id === replyId) {
                                                    return {
                                                        ...nestedReply,
                                                        likes: response.data.likes,
                                                        likedBy: response.data.likedBy
                                                    };
                                                }
                                                return nestedReply;
                                            })
                                        };
                                    }
                                    return reply;
                                })
                            };
                        }
                        return comment;
                    })
                );
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to like reply");
        } finally {
            setIsLoading(prev => ({ ...prev, likingReply: false }));
        }
    };

    const isLikedByUser = (item) => {
        return currentUser && item.likedBy?.includes(currentUser.id);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const handleShowMore = () => {
        setVisibleCount(prev => prev + 2);
    };

    const startReply = (commentId, replyId = null) => {
        if (!checkAuth("reply to comments")) return;
        setReplyingTo(commentId);
        setParentReplyId(replyId);
    };

    const cancelReply = () => {
        setReplyingTo(null);
        setParentReplyId(null);
        setReplyText("");
    };

    return (
        <>
            <ToastContainer
                position="bottom-right"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
            />

            <div className="mb-4">
                <h3 className="h5 mb-3 d-flex align-items-center">
                    Comments ({comments.length})
                </h3>

                {/* Add Comment */}
                <div className="mb-4">
                    <div className="d-flex">
                        <img
                            src={currentUser?.avatar || usericon}
                            alt="User"
                            className="rounded-circle me-3"
                            width="50"
                            height="50"
                        />
                        <div className="flex-grow-1">
                            <form onSubmit={handleCommentPosting}>
                                <textarea
                                    className="form-control mb-2"
                                    rows="2"
                                    placeholder="Write a comment..."
                                    value={addComment.content}
                                    onChange={e => setAddComment({ ...addComment, content: e.target.value })}
                                    disabled={isLoading.posting}
                                    onClick={() => {
                                        if (!currentUser) {
                                            checkAuth("post comments");
                                        }
                                    }}
                                />
                                <div className="d-flex justify-content-end">
                                    <button
                                        className="btn btn-primary btn-sm"
                                        type="submit"
                                        disabled={isLoading.posting || !addComment.content.trim()}
                                    >
                                        {isLoading.posting ? "Posting..." : "Post Comment"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            <div className="comments-list">
                {comments.slice(0, visibleCount).map(comment => {
                    const isCommentAuthor = currentUser && currentUser.id === comment.author._id;

                    return (
                        <div key={comment._id} className="mb-4">
                            <div className="d-flex mb-2">
                                <img
                                    src={
                                        comment.author?.profileImage && comment.author.profileImage !== ""
                                            ? `http://localhost:5000${comment.author.profileImage}`
                                            : usericon
                                    }
                                    alt={comment.author?.username}
                                    className="rounded-circle me-3"
                                    width="50"
                                    height="50"
                                />
                                <div className="flex-grow-1">
                                    <div className="bg-light p-3 rounded">
                                        <div className="d-flex justify-content-between mb-1">
                                            <strong>{comment.author?.username}</strong>
                                            <div className="d-flex align-items-center">
                                                <small className="text-muted me-2">
                                                    {formatDate(comment.createdAt)}
                                                </small>
                                                {isCommentAuthor && (
                                                    <button
                                                        className="btn btn-link p-0 text-danger"
                                                        onClick={() => handleDeleteComment(comment._id, comment.author._id)}
                                                        disabled={isLoading.deleting}
                                                        title="Delete comment"
                                                    >
                                                        <FaTrash size={14} />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        <p className="mb-2">{comment.content}</p>
                                        <div className="d-flex align-items-center">
                                            <button
                                                className="btn btn-link p-0 text-decoration-none me-2"
                                                onClick={() => handleLikeComment(comment._id)}
                                                disabled={isLoading.liking}
                                            >
                                                {isLikedByUser(comment) ? (
                                                    <FaHeart className="text-danger me-1" />
                                                ) : (
                                                    <FaRegHeart className="me-1" />
                                                )}
                                                {comment.likes.length || 0}
                                            </button>
                                            <button
                                                className="btn btn-link p-0 text-decoration-none me-2"
                                                onClick={() => startReply(comment._id)}
                                                disabled={isLoading.replying}
                                            >
                                                <FaReply className="me-1" />
                                                Reply
                                            </button>
                                        </div>
                                    </div>

                                    {/* Reply Form */}
                                    {replyingTo === comment._id && !parentReplyId && (
                                        <div className="mt-3 ps-4">
                                            <div className="d-flex">
                                                <img
                                                    src={currentUser?.avatar || usericon}
                                                    alt="User"
                                                    className="rounded-circle me-2"
                                                    width="40"
                                                    height="40"
                                                />
                                                <div className="flex-grow-1">
                                                    <textarea
                                                        className="form-control mb-2"
                                                        rows="1"
                                                        placeholder="Write a reply..."
                                                        value={replyText}
                                                        onChange={(e) => setReplyText(e.target.value)}
                                                        disabled={isLoading.replying}
                                                    />
                                                    <div className="d-flex justify-content-end gap-2">
                                                        <button
                                                            className="btn btn-outline-secondary btn-sm"
                                                            onClick={cancelReply}
                                                            disabled={isLoading.replying}
                                                        >
                                                            Cancel
                                                        </button>
                                                        <button
                                                            className="btn btn-primary btn-sm"
                                                            onClick={() => handleAddReply(comment._id)}
                                                            disabled={!replyText.trim() || isLoading.replying}
                                                        >
                                                            {isLoading.replying ? "Posting..." : "Post Reply"}
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Replies */}
                            {comment.replies?.length > 0 && (
                                <div className="ps-5">
                                    {comment.replies.map(reply => {
                                        const isReplyAuthor = currentUser && currentUser.id === reply.author._id;

                                        return (
                                            <div key={reply._id} className="d-flex mb-3">
                                                <img
                                                    src={
                                                        reply.author?.profileImage && reply.author?.profileImage !== ""
                                                            ? `http://localhost:5000${reply.author?.profileImage}`
                                                            : usericon
                                                    }
                                                    alt={reply.author?.username}
                                                    className="rounded-circle me-3"
                                                    width="40"
                                                    height="40"
                                                />
                                                <div className="flex-grow-1">
                                                    <div className="bg-light p-2 rounded">
                                                        <div className="d-flex justify-content-between mb-1">
                                                            <strong>{reply.author?.username}</strong>
                                                            <div className="d-flex align-items-center">
                                                                <small className="text-muted me-2">
                                                                    {formatDate(reply.createdAt)}
                                                                </small>
                                                                {isReplyAuthor && (
                                                                    <button
                                                                        className="btn btn-link p-0 text-danger"
                                                                        onClick={() => handleDeleteReply(reply._id, comment._id, reply.author._id)}
                                                                        disabled={isLoading.deletingReply}
                                                                        title="Delete reply"
                                                                    >
                                                                        <FaTrash size={12} />
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <p className="mb-1">{reply.content}</p>
                                                        <div className="d-flex align-items-center">
                                                            <button
                                                                className="btn btn-link p-0 text-decoration-none me-2"
                                                                onClick={() => handleLikeReply(reply._id, comment._id)}
                                                                disabled={isLoading.likingReply}
                                                            >
                                                                {isLikedByUser(reply) ? (
                                                                    <FaHeart className="text-danger me-1" size={12} />
                                                                ) : (
                                                                    <FaRegHeart className="me-1" size={12} />
                                                                )}
                                                                {reply.likes.length || 0}
                                                            </button>
                                                            <button
                                                                className="btn btn-link p-0 text-decoration-none me-2"
                                                                onClick={() => startReply(comment._id, reply._id)}
                                                                disabled={isLoading.replying}
                                                            >
                                                                <FaReply className="me-1" size={12} />
                                                                Reply
                                                            </button>
                                                        </div>
                                                    </div>

                                                    {/* Nested Reply Form */}
                                                    {replyingTo === comment._id && parentReplyId === reply._id && (
                                                        <div className="mt-3 ps-4">
                                                            <div className="d-flex">
                                                                <img
                                                                    src={currentUser?.avatar || usericon}
                                                                    alt="User"
                                                                    className="rounded-circle me-2"
                                                                    width="40"
                                                                    height="40"
                                                                />
                                                                <div className="flex-grow-1">
                                                                    <textarea
                                                                        className="form-control mb-2"
                                                                        rows="1"
                                                                        placeholder="Write a reply..."
                                                                        value={replyText}
                                                                        onChange={(e) => setReplyText(e.target.value)}
                                                                        disabled={isLoading.replying}
                                                                    />
                                                                    <div className="d-flex justify-content-end gap-2">
                                                                        <button
                                                                            className="btn btn-outline-secondary btn-sm"
                                                                            onClick={cancelReply}
                                                                            disabled={isLoading.replying}
                                                                        >
                                                                            Cancel
                                                                        </button>
                                                                        <button
                                                                            className="btn btn-primary btn-sm"
                                                                            onClick={() => handleAddReply(comment._id)}
                                                                            disabled={!replyText.trim() || isLoading.replying}
                                                                        >
                                                                            {isLoading.replying ? "Posting..." : "Post Reply"}
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    );
                })}

                {comments.length > visibleCount && (
                    <div className="text-center mt-3">
                        <button className="btn btn-outline-primary btn-sm" onClick={handleShowMore}>
                            See more comments
                        </button>
                    </div>
                )}
            </div>
        </>
    );
}

export default Comment;