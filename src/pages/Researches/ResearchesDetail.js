import React, { useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Button, Badge, Row, Col, Card, Form, Spinner, ListGroup, Image, Alert } from 'react-bootstrap';
import { HeartIcon, BookmarkIcon, ChatBubbleLeftIcon, ArrowDownTrayIcon, ArrowLeftIcon, PaperAirplaneIcon, EllipsisHorizontalIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartIconSolid, BookmarkIcon as BookmarkIconSolid } from '@heroicons/react/24/solid';
import { researchData } from './data';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import './Researchs.css';

const ResearchDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const research = researchData.find(r => r.id === parseInt(id));
    const pdfRef = useRef();

    const [isLiked, setIsLiked] = useState(research?.isLiked || false);
    const [isBookmarked, setIsBookmarked] = useState(research?.isBookmarked || false);
    const [likes, setLikes] = useState(research?.likes || 0);
    const [isDownloading, setIsDownloading] = useState(false);
    const [comment, setComment] = useState('');
    const [comments, setComments] = useState([
        {
            id: 1,
            author: 'Dr. Sarah Johnson',
            avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
            text: 'This research provides valuable insights into urban sustainability. The methodology is robust and the findings are well-presented.',
            date: '2024-03-15',
            likes: 8,
            isLiked: false
        },
        {
            id: 2,
            author: 'Prof. Michael Chen',
            avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
            text: 'Interesting approach, but I wonder if the sample size could be increased for more conclusive results.',
            date: '2024-03-10',
            likes: 3,
            isLiked: true
        }
    ]);
    const [activeCommentMenu, setActiveCommentMenu] = useState(null);

    if (!research) {
        return (
            <Container className="not-found-container d-flex flex-column align-items-center justify-content-center py-5">
                <Alert variant="danger" className="text-center">
                    <h2 className="mb-3">Research Paper Not Found</h2>
                    <Button variant="primary" onClick={() => navigate('/')}>
                        Return to Research List
                    </Button>
                </Alert>
            </Container>
        );
    }

    const handleLike = () => {
        setIsLiked(!isLiked);
        setLikes(isLiked ? likes - 1 : likes + 1);
    };

    const handleCommentLike = (commentId) => {
        setComments(comments.map(c => {
            if (c.id === commentId) {
                const newLikeStatus = !c.isLiked;
                return {
                    ...c,
                    isLiked: newLikeStatus,
                    likes: newLikeStatus ? c.likes + 1 : c.likes - 1
                };
            }
            return c;
        }));
    };

    const handleCommentSubmit = (e) => {
        e.preventDefault();
        if (!comment.trim()) return;

        const newComment = {
            id: comments.length + 1,
            author: 'You',
            avatar: 'https://randomuser.me/api/portraits/men/1.jpg',
            text: comment,
            date: new Date().toISOString().split('T')[0],
            likes: 0,
            isLiked: false
        };

        setComments([...comments, newComment]);
        setComment('');
    };

    const handleDownload = async () => {
        setIsDownloading(true);
        try {
            // Create a temporary div for PDF generation
            const pdfContainer = document.createElement('div');
            pdfContainer.style.position = 'absolute';
            pdfContainer.style.left = '-9999px';
            pdfContainer.style.width = '210mm';
            pdfContainer.style.padding = '20mm';
            pdfContainer.style.background = 'white';

            // Clone the content and remove interactive elements
            const element = pdfRef.current;
            const clone = element.cloneNode(true);
            const noPrintElements = clone.querySelectorAll('.no-print, .comment-section, .research-actions');
            noPrintElements.forEach(el => el.remove());

            // Fix image styling for PDF
            const images = clone.querySelectorAll('img');
            images.forEach(img => {
                img.style.maxWidth = '100%';
                img.style.height = 'auto';
                img.style.objectFit = 'contain';
                img.style.display = 'block';
                img.style.margin = '0 auto';
            });

            pdfContainer.appendChild(clone);
            document.body.appendChild(pdfContainer);

            const canvas = await html2canvas(clone, {
                scale: 2,
                useCORS: true,
                allowTaint: true,
                windowWidth: clone.scrollWidth,
                windowHeight: clone.scrollHeight
            });

            document.body.removeChild(pdfContainer);

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            const imgWidth = 170; // A4 width minus margins
            const pageHeight = 257; // A4 height minus margins
            const imgHeight = (canvas.height * imgWidth) / canvas.width;

            pdf.addImage(imgData, 'PNG', 20, 10, imgWidth, imgHeight);

            // Add multiple pages if content is long
            let heightLeft = imgHeight - pageHeight;
            let position = 10;

            while (heightLeft >= 0) {
                position = heightLeft - imgHeight + 10;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 20, position, imgWidth, imgHeight);
                heightLeft -= pageHeight;
            }

            pdf.save(`${research.title.replace(/\s+/g, '_')}.pdf`);
        } catch (error) {
            console.error('Error generating PDF:', error);
        } finally {
            setIsDownloading(false);
        }
    };

    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('en-US', options);
    };

    return (
        <Container fluid className="research-detail-container py-5 events-section">
            <Row className="mb-5">
                <Col className="text-center">
                    <h2 className="section-title"></h2>
                    <p className="section-subtitle"></p>
                </Col>
            </Row>

           

            <Card className="research-card p-0 mx-0" ref={pdfRef}>
                <Row className="g-0">
                    <Col lg={5} className="research-image-col">
                        <div className="research-image-container">
                            <img
                                src={research.thumbnail}
                                alt={research.title}
                                className="research-image"
                                onError={(e) => {
                                    e.target.src = 'https://via.placeholder.com/800x600?text=Research+Thumbnail';
                                }}
                            />
                        </div>
                    </Col>
                    <Col lg={7}>
                        <Card.Body className="p-4">
                            <div className="d-flex flex-wrap gap-2 mb-3">
                                {research.tags.map((tag, index) => (
                                    <Badge key={index} bg="primary" pill className="tag-badge">
                                        {tag}
                                    </Badge>
                                ))}
                            </div>

                            <Card.Title as="h1" className="research-title mb-3">
                                {research.title}
                            </Card.Title>

                            <div className="research-meta mb-4">
                                <span className="author">By {research.author}</span>
                                <span className="separator mx-2">•</span>
                                <span className="date">{formatDate(research.date)}</span>
                            </div>

                            <div
                                className="research-description"
                                dangerouslySetInnerHTML={{ __html: research.description }}
                            />

                            {/* Interactive footer - excluded from PDF */}
                            <div className="no-print">
                                <div className="research-actions mt-4 pt-3 border-top">
                                    <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
                                        <div className="action-buttons d-flex gap-2">
                                            <Button
                                                variant={isLiked ? 'danger' : 'outline-secondary'}
                                                onClick={handleLike}
                                                className="action-button d-flex align-items-center"
                                            >
                                                {isLiked ? (
                                                    <HeartIconSolid className="icon me-2" style={{ width: '18px', height: '18px' }} />
                                                ) : (
                                                    <HeartIcon className="icon me-2" style={{ width: '18px', height: '18px' }} />
                                                )}
                                                {likes}
                                            </Button>

                                            <Button variant="outline-secondary" className="action-button d-flex align-items-center">
                                                <ChatBubbleLeftIcon className="icon me-2" style={{ width: '18px', height: '18px' }} />
                                                {comments.length}
                                            </Button>

                                            <Button
                                                variant={isBookmarked ? 'warning' : 'outline-secondary'}
                                                onClick={() => setIsBookmarked(!isBookmarked)}
                                                className="action-button d-flex align-items-center"
                                            >
                                                {isBookmarked ? (
                                                    <BookmarkIconSolid className="icon" style={{ width: '18px', height: '18px' }} />
                                                ) : (
                                                    <BookmarkIcon className="icon" style={{ width: '18px', height: '18px' }} />
                                                )}
                                            </Button>
                                        </div>

                                        <Button
                                            variant="primary"
                                            onClick={handleDownload}
                                            disabled={isDownloading}
                                            className="download-button d-flex align-items-center"
                                        >
                                            {isDownloading ? (
                                                <>
                                                    <Spinner
                                                        as="span"
                                                        animation="border"
                                                        size="sm"
                                                        role="status"
                                                        aria-hidden="true"
                                                        className="me-2"
                                                    />
                                                    Generating PDF...
                                                </>
                                            ) : (
                                                <>
                                                    <ArrowDownTrayIcon className="icon me-2" style={{ width: '18px', height: '18px' }} />
                                                    Download PDF
                                                </>
                                            )}
                                        </Button>
                                    </div>
                                </div>

                                {/* Facebook-style Comment Section */}
                                <div className="comment-section mt-5">
                                    <h5 className="mb-4 fw-semibold">Discussion ({comments.length})</h5>

                                    <Form onSubmit={handleCommentSubmit} className="mb-4">
                                        <div className="d-flex align-items-start gap-3">
                                            <Image
                                                src="https://randomuser.me/api/portraits/men/1.jpg"
                                                roundedCircle
                                                width={48}
                                                height={48}
                                                className="mt-1 flex-shrink-0"
                                                style={{ objectFit: 'cover' }}
                                            />
                                            <div className="flex-grow-1">
                                                <Form.Control
                                                    as="textarea"
                                                    rows={3}
                                                    placeholder="Share your thoughts about this research..."
                                                    value={comment}
                                                    onChange={(e) => setComment(e.target.value)}
                                                    className="mb-2"
                                                    style={{ borderRadius: '20px', padding: '12px 16px' }}
                                                />
                                                <div className="d-flex justify-content-end">
                                                    <Button
                                                        variant="primary"
                                                        type="submit"
                                                        size="sm"
                                                        className="d-flex align-items-center rounded-pill px-3"
                                                    >
                                                        <PaperAirplaneIcon className="icon me-1" style={{ width: '16px', height: '16px' }} />
                                                        Post Comment
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </Form>

                                    <ListGroup variant="flush" className="comment-list">
                                        {comments.map((comment) => (
                                            <ListGroup.Item key={comment.id} className="border-0 px-0 py-3">
                                                <div className="d-flex gap-3">
                                                    <Image
                                                        src={comment.avatar}
                                                        roundedCircle
                                                        width={48}
                                                        height={48}
                                                        className="flex-shrink-0"
                                                        style={{ objectFit: 'cover' }}
                                                    />
                                                    <div className="flex-grow-1">
                                                        <div className="d-flex justify-content-between align-items-start mb-1">
                                                            <div>
                                                                <strong className="me-2">{comment.author}</strong>
                                                                <small className="text-muted">{formatDate(comment.date)}</small>
                                                            </div>
                                                            <Button
                                                                variant="link"
                                                                size="sm"
                                                                className="p-0 text-muted"
                                                                onClick={() => setActiveCommentMenu(activeCommentMenu === comment.id ? null : comment.id)}
                                                            >
                                                                <EllipsisHorizontalIcon style={{ width: '20px', height: '20px' }} />
                                                            </Button>
                                                        </div>
                                                        {activeCommentMenu === comment.id && (
                                                            <div className="dropdown-menu show p-2 shadow-sm mb-2">
                                                                <Button variant="link" className="dropdown-item p-2">Report</Button>
                                                                <Button variant="link" className="dropdown-item p-2">Edit</Button>
                                                                <Button variant="link" className="dropdown-item p-2 text-danger">Delete</Button>
                                                            </div>
                                                        )}
                                                        <p className="mb-2">{comment.text}</p>
                                                        <div className="d-flex align-items-center">
                                                            <Button
                                                                variant="link"
                                                                size="sm"
                                                                className={`p-0 me-2 ${comment.isLiked ? 'text-danger' : 'text-muted'}`}
                                                                onClick={() => handleCommentLike(comment.id)}
                                                            >
                                                                <span className="d-flex align-items-center">
                                                                    {comment.isLiked ? (
                                                                        <HeartIconSolid style={{ width: '18px', height: '18px' }} />
                                                                    ) : (
                                                                        <HeartIcon style={{ width: '18px', height: '18px' }} />
                                                                    )}
                                                                    <span className="ms-1">{comment.likes}</span>
                                                                </span>
                                                            </Button>
                                                            <Button variant="link" size="sm" className="text-muted p-0 me-2">
                                                                <span className="d-flex align-items-center">
                                                                    <ChatBubbleLeftIcon style={{ width: '18px', height: '18px' }} />
                                                                    <span className="ms-1">Reply</span>
                                                                </span>
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </ListGroup.Item>
                                        ))}
                                    </ListGroup>
                                </div>
                            </div>
                        </Card.Body>
                    </Col>
                </Row>
            </Card>
        </Container>
    );
};

export default ResearchDetail;