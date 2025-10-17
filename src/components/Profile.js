import React, { useState, useEffect } from 'react';
import './Profile.css';
import axios from 'axios';
import usericon from '../asset/team.png';
const Profile = () => {
    const [showAvailableCategories, setShowAvailableCategories] = useState(false);
    const [showImageOptions, setShowImageOptions] = useState(false);
    const [showChangePassword, setShowChangePassword] = useState(false);
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [isHovered, setIsHovered] = useState(false);
    const [message, setMessage] = useState('');
    const [isError, setIsError] = useState(false);
    const [selectedFaculty, setSelectedFaculty] = useState(null);
    const [showFacultyWarning, setShowFacultyWarning] = useState(false);
    const [userProfile, setUserProfile] = useState({
        faculty: null,
        profileImage: '',
        selectedCategories: []
    });

    const [allCategories, setAllCategories] = useState([]);
    const [faculties, setFaculties] = useState([]);
    const [user, setUser] = useState({
        username: '',
        email: '',
        role: 'student'
    });

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) return;

        // Decode user from token
        try {
            const decoded = JSON.parse(atob(token.split('.')[1]));
            setUser({
                username: decoded.name || '',
                email: decoded.email || '',
                role: decoded.role || 'student'
            });
        } catch (error) {
            console.error("Error decoding token:", error);
        }

        // Fetch all necessary data
        const fetchData = async () => {
            try {
                const [profileRes, categoriesRes, facultiesRes] = await Promise.all([
                    axios.get("http://localhost:5000/api/user-profile", {
                        headers: { Authorization: `Bearer ${token}` }
                    }),
                    axios.get("http://localhost:5000/api/user-profile/categories", {
                        headers: { Authorization: `Bearer ${token}` }
                    }),
                    axios.get("http://localhost:5000/api/faculties", {
                        headers: { Authorization: `Bearer ${token}` }
                    })
                ]);

                // Set faculty data properly
                const facultyId = profileRes.data?.facultyId;
                setUserProfile({
                    faculty: facultyId || null,
                    profileImage: profileRes.data?.profileImage || '',
                    selectedCategories: profileRes.data?.selectedCategories || []

                });

                // Set selected faculty if exists
                if (facultyId) {
                    setSelectedFaculty(facultyId);
                    setShowFacultyWarning(false);
                } else {
                    setShowFacultyWarning(true);
                }

                setAllCategories(categoriesRes.data || []);
                setFaculties(facultiesRes.data?.data || []);
            } catch (error) {
                console.error("Error fetching data:", error);
                setMessage('Failed to load profile data');
                setIsError(true);
            }
        };

        fetchData();
    }, []);


    const getPasswordStrength = (password) => {
        if (!password || password.length === 0) return '';
        if (password.length < 6) return 'Weak';
        if (password.length < 10 || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) return 'Medium';
        return 'Strong';
    };

    const getPasswordStrengthClass = (password) => {
        const strength = getPasswordStrength(password);
        return strength.toLowerCase();
    };

    const isPasswordFormValid = () => {
        return (
            passwordData.currentPassword &&
            passwordData.newPassword.length >= 8 &&
            passwordData.newPassword === passwordData.confirmPassword
        );
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const submitPasswordChange = async (e) => {
        e.preventDefault();

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setMessage('New passwords do not match!');
            setIsError(true);
            return;
        }

        try {
            await axios.patch("http://localhost:5000/api/auth/change-password", passwordData, {
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
            });

            setMessage('Password changed successfully!');
            setIsError(false);
            setPasswordData({
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            });
            setShowChangePassword(false);
        } catch (error) {
            setMessage(error.response?.data?.message || 'Failed to change password');
            setIsError(true);
        }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Check file size (e.g., limit to 2MB)
        if (file.size > 2 * 1024 * 1024) {
            setMessage('Image size should be less than 2MB');
            setIsError(true);
            return;
        }

        // Check file type
        if (!file.type.match('image.*')) {
            setMessage('Please upload an image file');
            setIsError(true);
            return;
        }

        const formData = new FormData();
        formData.append('image', file);

        try {
            setMessage('Uploading image...');
            setIsError(false);

            // 1. First upload the image file
            const uploadRes = await axios.post(
                "http://localhost:5000/api/upload",
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        Authorization: `Bearer ${localStorage.getItem('token')}`
                    }
                }
            );

            if (!uploadRes.data?.imageUrl) {
                throw new Error('No image URL returned from server');
            }

            // 2. Then update the profile with the new image URL
            const profileRes = await axios.patch(
                "http://localhost:5000/api/user-profile/image",
                { imageUrl: uploadRes.data.imageUrl },
                { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } }
            );

            setUserProfile(prev => ({
                ...prev,
                profileImage: profileRes.data.profileImage || uploadRes.data.imageUrl
            }));
            setMessage('Profile image updated successfully!');
            setIsError(false);
            setShowImageOptions(false);
        } catch (error) {
            console.error('Image upload error:', error);
            setMessage(error.response?.data?.message || 'Failed to upload image. Please try again.');
            setIsError(true);
        }
    };

    const handleFacultySelect = (facultyId) => {
        setSelectedFaculty(facultyId);
    };

    const submitFacultySelection = async () => {
        if (!selectedFaculty) {
            setMessage('Please select a faculty!');
            setIsError(true);
            return;
        }

        try {
            const response = await axios.patch(
                "http://localhost:5000/api/user-profile/faculty",
                { facultyId: selectedFaculty },
                { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
            );

            setUserProfile(prev => ({
                ...prev,
                faculty: response.data.facultyId
            }));
            setShowFacultyWarning(false);
            setMessage('Faculty selected successfully! Note: You cannot change this later.');
            setIsError(false);
        } catch (error) {
            console.error("Error updating faculty:", error);
            setMessage(error.response?.data?.message || 'Failed to update faculty. Please try again.');
            setIsError(true);
        }
    };

    const handleAddCategory = async (categoryId, name, e) => {
        e.stopPropagation();
        const updatedCategories = [...(userProfile.selectedCategories || []), categoryId];

        try {
            await axios.patch("http://localhost:5000/api/user-profile/categories",
                { categories: updatedCategories },
                { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
            );

            setUserProfile(prev => ({
                ...prev,
                selectedCategories: updatedCategories
            }));
            setMessage(`${name} is added to your pereference`);
            setIsError(false);
        } catch (error) {
            setMessage('Failed to add category');
            setIsError(true);
        }
    };

    const handleRemoveCategory = async (categoryId, name, e) => {
        e.stopPropagation();

        // Convert categoryId to string for consistent comparison
        const categoryIdStr = categoryId.toString();

        // Filter out the category to remove
        const updatedCategories = (userProfile.selectedCategories || []).filter(
            cat => {
                // Handle both cases: cat could be ObjectId or just the _id string
                const catId = cat._id ? cat._id.toString() : cat.toString();
                return catId !== categoryIdStr;
            }
        );

        console.log('Removing:', categoryIdStr);
        console.log('Updated Categories:', updatedCategories);

        try {
            // Send only the IDs to the backend (not full objects)
            const categoryIds = updatedCategories.map(cat =>
                cat._id ? cat._id : cat
            );

            await axios.patch(
                "http://localhost:5000/api/user-profile/categories",
                { categories: categoryIds }, // Send plain IDs, not objects
                { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
            );

            // Update UI state
            setUserProfile(prev => ({
                ...prev,
                selectedCategories: updatedCategories
            }));

            setMessage(`${name} is removed form your preference`);
            setIsError(false);
        } catch (error) {
            console.error("Remove error:", error.response?.data || error);
            setMessage(error.response?.data?.message || 'Failed to remove category');
            setIsError(true);
        }
    };

    const getCategoryName = (id) => {
        const category = (allCategories || []).find(cat => cat._id === id);
        return category ? category.name : '';
    };

    const getFacultyName = (faculty) => {
        if (!faculty) return '';

        // If faculty is an ID (string), find the corresponding faculty object
        if (typeof faculty === 'string' || typeof faculty === 'number') {
            const foundFaculty = faculties.find(f => f._id === faculty);
            return foundFaculty ? foundFaculty.facultyName : '';
        }

        // If faculty is an object with facultyName property
        return faculty.facultyName || '';
    };


    const getAvailableCategories = () => {
        return (allCategories || []).filter(cat =>
            !(userProfile.selectedCategories || []).some(
                id => id.toString() === cat._id.toString()
            )
        );
    };

    return (
        <div className="profile-container">
            {/* Left Side - Profile Info */}
            <div className="profile-sidebar">
                <div className="profile-card">
                    <div className="profile-image-container">
                        {userProfile.profileImage ? (
                            <img
                                src={userProfile.profileImage ?
                                    `http://localhost:5000${userProfile.profileImage}` :
                                    '/default-profile.jpg'
                                }
                                alt="Profile"
                                className="profile-image"
                                onClick={() => setShowImageOptions(!showImageOptions)}
                            />
                        ) : (
                            <div className="upload-image-placeholder">
                                <label htmlFor="image-upload" className="upload-btn">
                                    <img
                                        src={usericon}
                                        alt="Profile"
                                        className="profile-image"

                                    />
                                    <input
                                        id="image-upload"
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageUpload}
                                        style={{ display: 'none' }}
                                    />
                                </label>
                            </div>
                        )}
                        {showImageOptions && userProfile.profileImage && (
                            <div className="image-options">
                                <label
                                    htmlFor="image-upload"
                                    style={{
                                        padding: '0.5rem 0',
                                        borderRadius: '0.25rem',
                                        cursor: 'pointer',
                                        backgroundColor: isHovered ? '#4361ee' : 'transparent',
                                        color: isHovered ? '#ffffff' : 'inherit',
                                        transition: 'all 0.3s ease'
                                    }}
                                    onMouseEnter={() => setIsHovered(true)}
                                    onMouseLeave={() => setIsHovered(false)}
                                    className="image-option-btn"
                                >
                                    Change Profile Image
                                    <input
                                        id="image-upload"
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageUpload}
                                        style={{ display: 'none' }}
                                    />
                                </label>
                                <button
                                    onClick={() => {
                                        window.open(`http://localhost:5000${userProfile.profileImage}`, '_blank');
                                        setShowImageOptions(false);
                                    }}
                                    className="image-option-btn"
                                >
                                    View Profile Image
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="profile-info">
                        <h2>{user.username}</h2>
                        <p className="profile-email">{user.email}</p>

                        {userProfile.faculty && (
                            <div className="profile-meta">
                                <div className="meta-item">
                                    <span className="meta-label">Faculty:</span>
                                    <span className="meta-value">
                                        {getFacultyName(userProfile.faculty)}
                                    </span>
                                </div>
                            </div>
                        )}

                        <button
                            className="change-password-btn"
                            onClick={() => setShowChangePassword(!showChangePassword)}
                        >
                            {showChangePassword ? 'Cancel' : 'Change Password'}
                        </button>
                    </div>
                </div>

                {/* Password Change Form */}
                {showChangePassword && (
                    <div className="password-modal-overlay">
                        <div className="password-modal">
                            <div className="password-modal-content">
                                <div className="modal-header">
                                    <h2 className="modal-title">Change Password</h2>
                                    <button
                                        onClick={() => setShowChangePassword(false)}
                                        className="modal-close-btn"
                                        aria-label="Close password change dialog"
                                    >
                                        &times;
                                    </button>
                                </div>

                                <form onSubmit={submitPasswordChange} className="password-form">
                                    <div className="form-group">
                                        <div className="input-container">
                                            <input
                                                id="currentPassword"
                                                type="password"
                                                name="currentPassword"
                                                value={passwordData.currentPassword}
                                                onChange={handlePasswordChange}
                                                required
                                                placeholder="Enter current password"
                                                className="password-input border-2 border-info info rounded-pill"
                                                autoComplete="current-password"
                                            />

                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <div className="input-container">
                                            <input
                                                id="newPassword"
                                                type="password"
                                                name="newPassword"
                                                value={passwordData.newPassword}
                                                onChange={handlePasswordChange}
                                                required
                                                placeholder="Enter new password (min 8 characters)"
                                                className="password-input border-2 border-info info rounded-pill"
                                                autoComplete="new-password"
                                                minLength="8"
                                            />

                                        </div>
                                        <div className="password-strength-meter">
                                            <div
                                                className={`strength-bar ${getPasswordStrengthClass(passwordData.newPassword)}`}
                                                data-strength={getPasswordStrength(passwordData.newPassword)}
                                            ></div>
                                            <span className="strength-text">
                                                {passwordData.newPassword.length > 0
                                                    ? `Password strength: ${getPasswordStrength(passwordData.newPassword)}`
                                                    : 'Enter a password to check strength'}
                                            </span>
                                        </div>
                                        <div className="password-hints">
                                            <p className={passwordData.newPassword.length >= 8 ? 'valid' : ''}>
                                                ✓ At least 8 characters
                                            </p>
                                            <p className={/[A-Z]/.test(passwordData.newPassword) ? 'valid' : ''}>
                                                ✓ At least one uppercase letter
                                            </p>
                                            <p className={/[0-9]/.test(passwordData.newPassword) ? 'valid' : ''}>
                                                ✓ At least one number
                                            </p>
                                            <p className={/[^A-Za-z0-9]/.test(passwordData.newPassword) ? 'valid' : ''}>
                                                ✓ At least one special character
                                            </p>
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <div className="input-container">
                                            <input
                                                id="confirmPassword"
                                                type="password"
                                                name="confirmPassword"
                                                value={passwordData.confirmPassword}
                                                onChange={handlePasswordChange}
                                                required
                                                placeholder="Re-enter new password"
                                                className="password-input border-2 border-info rounded-pill"
                                                autoComplete="new-password"
                                            />

                                        </div>
                                        {passwordData.newPassword && passwordData.confirmPassword &&
                                            passwordData.newPassword !== passwordData.confirmPassword && (
                                                <p className="error-message">Passwords don't match</p>
                                            )}
                                    </div>

                                    <div className="form-actions">
                                        <button
                                            type="button"
                                            onClick={() => setShowChangePassword(false)}
                                            className="btn btn-secondary"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            className="btn btn-primary"
                                            disabled={!isPasswordFormValid()}
                                        >
                                            Update Password
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Right Side - News Preferences */}
            <div>
                {/* Faculty Selection */}
                {!userProfile.faculty && (
                    <div className="faculty-selection card">
                        <h3>Select Your Faculty</h3>
                        {showFacultyWarning && (
                            <div className="warning-banner">
                                <span className="warning-icon">⚠️</span>
                                <span>Please select your faculty carefully. This cannot be changed later.</span>
                            </div>
                        )}
                        <div className="faculty-grid">
                            {faculties.map(faculty => (
                                faculty.facultyName !== "AMU communication" && (
                                    <div
                                        key={faculty._id}
                                        className={`faculty-card ${selectedFaculty === faculty._id ? 'selected' : ''}`}
                                        onClick={() => handleFacultySelect(faculty._id)}
                                    >
                                        {faculty.facultyName}
                                    </div>
                                )
                            ))}

                        </div>
                        <div className="selection-actions">
                            <button
                                onClick={submitFacultySelection}
                                className="btn primary"
                                disabled={!selectedFaculty}
                            >
                                Confirm Selection
                            </button>
                        </div>
                    </div>
                )}

                <div className="preferences-sidebar">
                    <div className="preferences-card">
                        <div className="preferences-header">
                            <h3>Your News Preferences</h3>
                            <p className="preferences-subtitle">Manage your preferred news categories</p>
                        </div>

                        <div className="preferences-tabs">
                            <button
                                className={`tab-btn ${!showAvailableCategories ? 'active' : ''}`}
                                onClick={() => setShowAvailableCategories(false)}
                            >
                                Selected ({userProfile.selectedCategories?.length || 0})
                            </button>
                            <button
                                className={`tab-btn ${showAvailableCategories ? 'active' : ''}`}
                                onClick={() => setShowAvailableCategories(true)}
                            >
                                Available ({
                                    getAvailableCategories().filter(category =>
                                        (userProfile.selectedCategories || []).every(cat => {
                                            const catId = cat._id ? cat._id.toString() : cat.toString();
                                            const categoryIdStr = category._id.toString();
                                            return catId !== categoryIdStr;
                                        })
                                    ).length
                                })

                            </button>
                        </div>

                        <div className="preferences-content">
                            {/* Selected Categories Panel */}
                            <div className={`tab-panel ${!showAvailableCategories ? 'active' : ''}`}>
                                <h4>Your Selected Categories</h4>
                                {userProfile.selectedCategories?.length > 0 ? (
                                    <div className="categories-grid">
                                        {userProfile.selectedCategories.map(cat => {
                                            const category = allCategories.find(c => c._id === cat._id);
                                            return category ? (
                                                <div key={cat._id} className="category-card">
                                                    <span>{category.name}</span>
                                                    <button
                                                        onClick={(e) => handleRemoveCategory(cat._id, category.name, e)}
                                                        className="remove-btn"
                                                        aria-label={`Remove ${category.name}`}
                                                    >
                                                        &times;
                                                    </button>
                                                </div>
                                            ) : null;
                                        })}
                                    </div>
                                ) : (
                                    <div className="empty-state">
                                        <p>You haven't selected any categories yet.</p>
                                    </div>
                                )}

                            </div>

                            {/* Available Categories Panel */}
                            <div className={`tab-panel ${showAvailableCategories ? 'active' : ''}`}>
                                <h4>Available Categories</h4>
                                {getAvailableCategories().length > 0 ? (
                                    <div className="categories-grid">
                                        {getAvailableCategories().map(category => {
                                            const isSelected = userProfile.selectedCategories.some(c => c._id === category._id);
                                            return !isSelected ? (
                                                <div key={category._id} className="category-card">
                                                    <span>{category.name}</span>
                                                    <button
                                                        onClick={(e) => handleAddCategory(category._id, category.name, e)}
                                                        className="add-btn"
                                                        aria-label={`Add ${category.name}`}
                                                    >
                                                        +
                                                    </button>
                                                </div>
                                            ) : null;
                                        })}
                                    </div>
                                ) : (
                                    <div className="empty-state">
                                        <p>You've selected all available categories.</p>
                                    </div>
                                )}

                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Messages */}
            {message && (
                <div className={`message ${isError ? 'error' : 'success'}`}>
                    {message}
                </div>
            )}
        </div>
    );
};

export default Profile;