import React, { useState, useEffect } from 'react';
import { Button, Container, Row, Col } from 'react-bootstrap';
import './Events.css';

const eventd = [
    {
        "id": 1,
        "title": "Annual Science Fair",
        "date": "March 15, 2024",
        "time": "9:00 AM - 4:00 PM",
        "location": "Science Building, Room 101",
        "description": "Showcase of student research projects across all science disciplines. Join us for an exciting day of innovation and discovery!",
        "organizer": "Faculty of Natural Sciences",
        "imageUrl": "https://images.unsplash.com/photo-1532094349884-543bc11b234d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1470&q=80",
        "status": "Not Active"
    },
    {
        "id": 2,
        "title": "University Career Expo",
        "date": "April 22, 2024",
        "time": "10:00 AM - 3:00 PM",
        "location": "Student Center",
        "description": "A chance for students to meet potential employers and explore career opportunities. Over 100 companies will be recruiting!",
        "organizer": "Career Services",
        "imageUrl": "https://images.unsplash.com/photo-1521791136064-7986c2920216?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1469&q=80",
         "status": "Active"
    },
    {
        "id": 3,
        "title": "Interdisciplinary Art Showcase",
        "date": "May 5, 2024",
        "time": "6:00 PM - 9:00 PM",
        "location": "Art Gallery, Building B",
        "description": "An exhibition of student artwork from various disciplines and styles. Featuring paintings, sculptures, digital art and live performances.",
        "organizer": "Department of Fine Arts",
        "imageUrl": "https://th.bing.com/th/id/OIP.t1naf89CfxiTbIkibchLpQHaEd?rs=1&pid=ImgDetMain",
         "status": "Not Active"
    },
    {
        "id": 4,
        "title": "Interdisciplinary Art Showcase",
        "date": "May 5, 2024",
        "time": "6:00 PM - 9:00 PM",
        "location": "Art Gallery, Building B",
        "description": "An exhibition of student artwork from various disciplines and styles. Featuring paintings, sculptures, digital art and live performances.",
        "organizer": "Department of Fine Arts",
        "imageUrl": "https://th.bing.com/th/id/OIP.iihM9dJc2Su72VR4gtZLYQHaEJ?rs=1&pid=ImgDetMain",
        "status":"Active"
    }
];

function Events() {
    const [events, setEvents] = useState(eventd);

    return (
        <Container fluid className="events-section py-5">
            <Container fluid>
                <Row className="mb-5">
                    <Col className="text-center">
                        <h2 className="section-title">Upcoming Events</h2>
                        <p className="section-subtitle">Discover exciting opportunities and experiences</p>
                    </Col>
                </Row>

                <Row className="g-4">
                    {events.map((event) => (
                        <Col key={event.id} lg={4} md={6}>
                            <div className="event-card">
                                <div className="event-image-container">
                                    <img
                                        src={event.imageUrl}
                                        alt={event.title}
                                        className="event-image img-fluid"
                                    />
                                    <div className="event-date-badge">
                                        <span className="event-month">{event.date.split(' ')[0]}</span>
                                        <span className="event-day">{event.date.split(' ')[1].replace(',', '')}</span>
                                    </div>
                                </div>
                                <div className="event-card-body">
                                    <div className="event-meta">
                                        <span className="event-time">
                                            <i className="bi bi-clock me-2"></i>
                                            {event.time}
                                        </span>
                                        <span className="event-location">
                                            <i className="bi bi-geo-alt me-2"></i>
                                            {event.location}
                                        </span>
                                    </div>
                                    <h3 className="event-title">{event.title}</h3>
                                    <p className="event-description">{event.description}</p>
                                    <div className="d-flex justify-content-between align-items-center">
                                        <span className="event-organizer">
                                            <i className="bi bi-person-circle me-2"></i>
                                            {event.organizer}
                                        </span>
                                        <Button variant="primary" className="event-btn">
                                            {event.status} <i className="bi bi-arrow-right ms-2"></i>
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </Col>
                    ))}
                </Row>

                <Row className="mt-5">
                    <Col className="text-center">
                        <Button variant="outline-primary" size="lg" className="view-all-btn">
                            View All Events <i className="bi bi-calendar-week ms-2"></i>
                        </Button>
                    </Col>
                </Row>
            </Container>
        </Container>
    );
}

export default Events;