import React, { useState } from 'react';
import { Container, Row, Col, Form, Pagination } from 'react-bootstrap';
import ResearchCard from './ResearchCard';
import { researchData } from './data';
import "./Researchs.css";

const Researchs = ({ onResearchSelect }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 6; // 2 rows of 3 items each

    // Filter researches based on search term
    const filteredResearches = researchData.filter(research =>
        research.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        research.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
        research.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    // Calculate pagination
    const totalPages = Math.ceil(filteredResearches.length / itemsPerPage);
    const currentResearches = filteredResearches.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const handlePageChange = (page) => {
        setCurrentPage(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <Container fluid className="py-4 events-section">
            <Row className="mb-5">
                <Col className="text-center">
                    <h2 className="section-title">Research Publications</h2>
                  <Form.Control
                        type="search"
                        placeholder="Search by title, author, or tags..."
                        className="mb-3 search-input section-subtitle"
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setCurrentPage(1); // Reset to first page on new search
                        }}
                    />
                </Col>
            </Row>
            

            {filteredResearches.length === 0 ? (
                <Row>
                    <Col className="text-center py-5">
                        <h4>No matching research found</h4>
                        <p className="text-muted">Try adjusting your search query</p>
                    </Col>
                </Row>
            ) : (
                <>
                    <Row xs={1} md={2} lg={3} className="g-4">
                        {currentResearches.map(research => (
                            <Col key={research.id}>
                                <ResearchCard
                                    research={research}
                                    onReadMore={onResearchSelect}
                                />
                            </Col>
                        ))}
                    </Row>

                    {totalPages > 1 && (
                        <Row className="mt-4">
                            <Col className="d-flex justify-content-center">
                                <Pagination>
                                    <Pagination.Prev
                                        onClick={() => handlePageChange(currentPage - 1)}
                                        disabled={currentPage === 1}
                                    />

                                    {Array.from({ length: totalPages }, (_, i) => (
                                        <Pagination.Item
                                            key={i + 1}
                                            active={i + 1 === currentPage}
                                            onClick={() => handlePageChange(i + 1)}
                                        >
                                            {i + 1}
                                        </Pagination.Item>
                                    ))}

                                    <Pagination.Next
                                        onClick={() => handlePageChange(currentPage + 1)}
                                        disabled={currentPage === totalPages}
                                    />
                                </Pagination>
                            </Col>
                        </Row>
                    )}
                </>
            )}
        </Container>
    );
};

export default Researchs;