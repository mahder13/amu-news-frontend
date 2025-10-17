import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import axios from "axios";
import "./Faculty.css";

const ManageFaculty = () => {
    const [faculties, setFaculties] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [facultyName, setFacultyName] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const navigate = useNavigate();

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);

        const token = localStorage.getItem("token");
        if (!token) {
            navigate("/login");
            return;
        }

        try {
            const decoded = jwtDecode(token);
            if (!decoded || decoded.role !== "admin") throw new Error("Unauthorized");
            setCurrentUser({ email: decoded.email, role: decoded.role });
        } catch (error) {
            console.error("Invalid token:", error);
            localStorage.removeItem("token");
            navigate("/login");
        }

        fetchFaculties();
        window.addEventListener("resize", handleResize);
        window.addEventListener("keydown", handleKeyCloseModal);
        return () => {
            window.removeEventListener("resize", handleResize);
            window.removeEventListener("keydown", handleKeyCloseModal);
        };
    }, [navigate]);

    const handleKeyCloseModal = (e) => {
        if (e.key === "Escape") setShowModal(false);
    };

    const fetchFaculties = async () => {
        setIsLoading(true);
        try {
            const response = await axios.get("http://localhost:5000/api/faculties", {
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
            });
            setFaculties(response.data.data);
        } catch (error) {
            console.error("Error fetching faculties:", error);
            setError("Failed to load faculties");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!facultyName.trim()) {
            setError("Faculty name is required");
            return;
        }

        try {
            setIsLoading(true);
            await axios.post(
                "http://localhost:5000/api/faculties",
                { facultyName },
                { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
            );

            // Refresh the faculty list after successful creation
            await fetchFaculties();

            setFacultyName("");
            setShowModal(false);
            setError("");
            setSuccess("Faculty created successfully!");
            setTimeout(() => setSuccess(""), 3000);
        } catch (error) {
            console.error("Error creating faculty:", error);
            setError(error.response?.data?.message || "Failed to create faculty");
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this faculty?")) {
            try {
                await axios.delete(`http://localhost:5000/api/faculties/${id}`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
                });
                setFaculties(faculties.filter(f => f._id !== id));
                setSuccess("Faculty deleted successfully!");
                setTimeout(() => setSuccess(""), 3000);
            } catch (error) {
                console.error("Error deleting faculty:", error);
                setError("Failed to delete faculty");
            }
        }
    };

    const formatDate = (dateString) => {
        if (isMobile) {
            return new Date(dateString).toLocaleDateString(undefined, {
                month: "numeric", day: "numeric"
            });
        }
        return new Date(dateString).toLocaleDateString(undefined, {
            year: "numeric", month: "short", day: "numeric"
        });
    };

    return (
        <div className={`manage-faculty-container ${isMobile ? "mobile-view" : ""}`}>
            <div className="header-container">
                <h2>Manage Faculties</h2>
                <button
                    className="add-faculty-btn"
                    onClick={() => {
                        setShowModal(true);
                        setFacultyName("");
                        setError("");
                    }}
                    disabled={!currentUser}
                >
                    {isMobile ? "+ Add" : "Add Faculty"}
                </button>
            </div>

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            {isLoading && !faculties.length ? (
                <div className="loading-message">Loading faculties...</div>
            ) : (
                <div className="table-responsive">
                    <table className="faculty-table">
                        <thead>
                            <tr>
                                <th>Faculty Name</th>
                                {!isMobile && <th>Created By</th>}
                                {!isMobile && <th>Created Date</th>}
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {faculties?.map((faculty) => (
                                <tr key={faculty._id}>
                                    <td data-label="Faculty Name">{faculty.facultyName || faculty.name}</td>
                                    {!isMobile && <td data-label="Created By">{faculty.createdBy}</td>}
                                    {!isMobile && (
                                        <td data-label="Created Date">{formatDate(faculty.createdAt)}</td>
                                    )}
                                    <td data-label="Actions">
                                        {faculty.facultyName === 'AMU communication' ? <button className="btn btn-success px-2">Verified </button>:  <button
                                            className="delete-btn"
                                            onClick={() => handleDelete(faculty._id)}
                                            disabled={!currentUser}
                                        >
                                            {isMobile ? <i class="bi bi-trash"></i> : "Delete"}
                                        </button>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {showModal && (
                <div className="modal-overlay">
                    <div className={`modal-content ${isMobile ? "mobile-modal" : ""}`}>
                        <div className="modal-header">
                            <h3 className="modal-title">Add New Faculty</h3>
                            <button
                                className="close-btn"
                                onClick={() => {
                                    setShowModal(false);
                                    setError("");
                                }}
                            >
                                &times;
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label htmlFor="facultyName">Faculty Name *</label>
                                <input
                                    type="text"
                                    id="facultyName"
                                    className={`form-control ${error ? "error-border" : ""}`}
                                    value={facultyName}
                                    onChange={(e) => setFacultyName(e.target.value)}
                                    autoFocus
                                />
                                {error && <div className="error-message">{error}</div>}
                            </div>
                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => {
                                        setShowModal(false);
                                        setError("");
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    disabled={isLoading}
                                >
                                    {isLoading ? "Saving..." : "Save Faculty"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageFaculty;