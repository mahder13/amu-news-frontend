import React from 'react';
import { Card, Badge, Button } from 'react-bootstrap';
import { HeartIcon, BookmarkIcon, ChatBubbleLeftIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartIconSolid, BookmarkIcon as BookmarkIconSolid } from '@heroicons/react/24/solid';
import { Link } from 'react-router-dom';
import "./Researchs.css"; // New dedicated CSS file

const ResearchCard = ({ research }) => {
    return (
        <Card className="research-card">
            <div className="card-image-container">
                <Card.Img
                    variant="top"
                    src={research.thumbnail}
                    alt={research.title}
                    onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/400x225?text=Research+Thumbnail';
                    }}
                />
                <div className="card-badge-container">
                    {research.tags.slice(0, 2).map(tag => (
                        <Badge key={tag} pill className="card-tag">
                            {tag}
                        </Badge>
                    ))}
                    {research.tags.length > 2 && (
                        <Badge pill className="card-tag-more">
                            +{research.tags.length - 2}
                        </Badge>
                    )}
                </div>
            </div>

            <Card.Body className="card-body-content">
                <div className="card-header">
                    <Card.Title className="card-title">{research.title}</Card.Title>
                    <Card.Subtitle className="card-subtitle">By {research.author}</Card.Subtitle>
                </div>

                <div className="card-meta">
                    <span className="card-date">{new Date(research.date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                    })}</span>
                    <div className="card-stats">
                        <span className="stat-item">
                            {research.isLiked ? (
                                <HeartIconSolid className="stat-icon liked" />
                            ) : (
                                <HeartIcon className="stat-icon" />
                            )}
                            <span>{research.likes}</span>
                        </span>
                        <span className="stat-item">
                            <ChatBubbleLeftIcon className="stat-icon" />
                            <span>{research.comments}</span>
                        </span>
                    </div>
                </div>

                <div className="card-actions">
                    <Button
                        variant={research.isBookmarked ? 'warning' : 'outline-secondary'}
                        className="bookmark-button"
                        size="sm"
                    >
                        {research.isBookmarked ? (
                            <BookmarkIconSolid className="action-icon" />
                        ) : (
                            <BookmarkIcon className="action-icon" />
                        )}
                        Bookmark
                    </Button>

                    <Link
                        to={`/research/${research.id}`}
                        className="read-more-link"
                    >
                        Read More
                        <ArrowRightIcon className="link-icon" />
                    </Link>
                </div>
            </Card.Body>
        </Card>
    );
};

export default ResearchCard;