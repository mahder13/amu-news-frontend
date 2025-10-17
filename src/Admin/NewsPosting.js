import React, { useState, useEffect, useRef } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import Quill from "quill";
import "quill/dist/quill.snow.css";
import { FiUpload, FiX, FiEye, FiEyeOff, FiPlus, FiTag } from "react-icons/fi";
import { FaRegNewspaper } from "react-icons/fa";
import { MdOutlineVideoLibrary } from "react-icons/md";
import { RiArticleLine } from "react-icons/ri";
import axios from "axios";

// Constants
const MAX_HEADER_LENGTH = 120;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_VIDEO_TYPES = ["video/mp4", "video/webm", "video/ogg"];
const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50MB

const predefinedTags = ["Breaking", "Exclusive", "Trending", "Analysis", "Opinion"];

const NewsPosting = () => {
  const [newsHeader, setNewsHeader] = useState("");
  const [thumbnails, setThumbnails] = useState([null]);
  const [thumbnailErrors, setThumbnailErrors] = useState([""]);
  const [video, setVideo] = useState(null);
  const [videoError, setVideoError] = useState("");
  const [newsContent, setNewsContent] = useState("");
  const [tags, setTags] = useState(predefinedTags);
  const [selectedTags, setSelectedTags] = useState([]);
  const [newTag, setNewTag] = useState("");
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [timestamp, setTimestamp] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [user, setUser] = useState({
    username: '',
    email: '',
    role: 'student',
  });
  const [faculty, setFaculty] = useState('');
  const quillRef = useRef(null);
  const quillInstance = useRef(null);

  const handleNewTagAddition = () => {
    if (newTag.trim() && !tags.includes(newTag)) {
      setTags([...tags, newTag]);
      setSelectedTags([...selectedTags, newTag]);
      setNewTag("");
    }
  };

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

    // Fetch categories
    axios.get('http://localhost:5000/api/fetch_category')
      .then(res => {
        setCategories(res.data.data);
      })
      .catch(err => {
        console.log(err);
      });

    // Fetch faculty info
    axios.get("http://localhost:5000/api/user-profile", {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => {
      setFaculty(res.data.facultyId?.facultyName || '');
    }).catch(error => {
      console.log(error);
    });
  }, []);

  useEffect(() => {
    if (quillRef.current && !quillInstance.current) {
      quillInstance.current = new Quill(quillRef.current, {
        theme: 'snow',
        modules: {
          toolbar: [
            [{ 'header': [1, 2, 3, false] }],
            ['bold', 'italic', 'underline', 'strike'],
            [{ 'list': 'ordered' }, { 'list': 'bullet' }],
            ['link'],
            ['clean']
          ],
        },
        placeholder: 'Write your detailed news content here...',
      });

      if (newsContent) {
        quillInstance.current.root.innerHTML = newsContent;
      }

      quillInstance.current.on('text-change', () => {
        setNewsContent(quillInstance.current.root.innerHTML);
      });
    }

    return () => {
      if (quillInstance.current) {
        quillInstance.current.off('text-change');
      }
    };
  }, []);

  const handleImageChange = (e, index) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      const newErrors = [...thumbnailErrors];
      newErrors[index] = "Only JPG, PNG, or GIF images are allowed";
      setThumbnailErrors(newErrors);
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      const newErrors = [...thumbnailErrors];
      newErrors[index] = "Image size must be less than 5MB";
      setThumbnailErrors(newErrors);
      return;
    }

    const newErrors = [...thumbnailErrors];
    newErrors[index] = "";
    setThumbnailErrors(newErrors);

    const newThumbnails = [...thumbnails];
    newThumbnails[index] = file;
    setThumbnails(newThumbnails);

    if (index === thumbnails.length - 1) {
      setThumbnails([...newThumbnails, null]);
      setThumbnailErrors([...newErrors, ""]);
    }
  };

  const handleVideoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!ALLOWED_VIDEO_TYPES.includes(file.type)) {
      setVideoError("Only MP4, WebM, or Ogg videos are allowed");
      return;
    }

    if (file.size > MAX_VIDEO_SIZE) {
      setVideoError("Video size must be less than 50MB");
      return;
    }

    setVideoError("");
    setVideo(file);
  };

  const removeImage = (index) => {
    const newThumbnails = [...thumbnails];
    newThumbnails.splice(index, 1);
    setThumbnails(newThumbnails);

    const newErrors = [...thumbnailErrors];
    newErrors.splice(index, 1);
    setThumbnailErrors(newErrors);
  };

  const removeVideo = () => {
    setVideo(null);
    setVideoError("");
  };

  const handleTagSelection = (tag) => {
    setSelectedTags((prevTags) =>
      prevTags.includes(tag)
        ? prevTags.filter((t) => t !== tag)
        : [...prevTags, tag]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Validation checks
    if (thumbnails.filter(thumb => thumb).length === 0) {
      alert("At least one thumbnail is required");
      setIsSubmitting(false);
      return;
    }

    if (!selectedCategory) {
      alert("Please select a category");
      setIsSubmitting(false);
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      alert("You must be logged in to post news");
      setIsSubmitting(false);
      return;
    }

    const formData = new FormData();
    formData.append('title', newsHeader);
    formData.append('content', newsContent);
    formData.append('category', selectedCategory);

    // Append each tag individually
    selectedTags.forEach(tag => {
      formData.append('tags', tag);
    });

    formData.append('faculty', faculty);

    // Append thumbnails
    thumbnails.filter(thumb => thumb).forEach((thumbnail) => {
      formData.append('thumbnails', thumbnail);
    });

    // Append video if exists
    if (video) {
      formData.append('video', video);
    }

    try {
      const response = await axios.post('http://localhost:5000/api/news/postnews', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.data.success) {
        alert("News posted successfully!");
        // Reset form
        setNewsHeader("");
        setThumbnails([null]);
        setVideo(null);
        setNewsContent("");
        setSelectedTags([]);
        setSelectedCategory("");
        quillInstance.current.root.innerHTML = "";
      } else {
        throw new Error(response.data.message || "Failed to post news");
      }
    } catch (error) {
      console.error("Error submitting news:", error);
      alert(error.response?.data?.message || "Failed to post news. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container-fluid px-0 mx-0 py-4">
      <div className="row justify-content-center px-0">
        <div className="col-lg-12 col-md-8 px-0">
          <div className="card border-0 shadow-lg px-0 px-md-4">
            <div className="card-header bg-primary text-white py-3">
              <h2 className="h4 mb-0 d-flex align-items-center">
                <FaRegNewspaper className="me-2" />
                Create News Post
              </h2>
            </div>

            <div className="card-body p-md-4">
              <form onSubmit={handleSubmit}>
                {/* News Header */}
                <div className="mb-4">
                  <label htmlFor="newsHeader" className="form-label fw-bold">
                    News Headline
                  </label>
                  <div className="input-group">
                    <span className="input-group-text bg-light">
                      <RiArticleLine />
                    </span>
                    <input
                      id="newsHeader"
                      type="text"
                      className="form-control form-control-lg"
                      placeholder="Enter a compelling news headline..."
                      value={newsHeader}
                      onChange={(e) => setNewsHeader(e.target.value)}
                      maxLength={MAX_HEADER_LENGTH}
                      required
                    />
                  </div>
                  <div className="d-flex justify-content-between mt-1">
                    <small className="text-muted">
                      Maximum {MAX_HEADER_LENGTH} characters
                    </small>
                    <small className={newsHeader.length > MAX_HEADER_LENGTH * 0.8 ? "text-warning" : "text-muted"}>
                      {newsHeader.length}/{MAX_HEADER_LENGTH}
                    </small>
                  </div>
                </div>

                {/* Thumbnail Images */}
                <div className="mb-4">
                  <label className="form-label fw-bold d-block mb-3">
                    Thumbnail Images
                    <span className="text-danger">*</span>
                  </label>

                  {thumbnails.map((thumbnail, index) => (
                    <div key={index} className="mb-3">
                      <div className="d-flex align-items-center">
                        <label
                          htmlFor={`thumbnail-${index}`}
                          className="flex-grow-1"
                        >
                          <div className={`input-group ${thumbnailErrors[index] ? "is-invalid" : ""}`}>
                            <span className="input-group-text bg-light">
                              <FiUpload />
                            </span>
                            <input
                              id={`thumbnail-${index}`}
                              type="file"
                              className="form-control d-none"
                              onChange={(e) => handleImageChange(e, index)}
                              accept="image/*"
                              required={index === 0}
                            />
                            <input
                              type="text"
                              className="form-control"
                              placeholder={
                                index === 0
                                  ? "Upload primary thumbnail (required)"
                                  : "Upload additional thumbnail (optional)"
                              }
                              value={thumbnail ? thumbnail.name : ""}
                              readOnly
                              onClick={() => document.getElementById(`thumbnail-${index}`).click()}
                            />
                            <button
                              className="btn btn-outline-secondary"
                              type="button"
                              onClick={() => document.getElementById(`thumbnail-${index}`).click()}
                            >
                              Browse
                            </button>
                          </div>
                        </label>

                        {index > 0 && (
                          <button
                            type="button"
                            className="btn btn-outline-danger ms-2 d-flex align-items-center"
                            onClick={() => removeImage(index)}
                            style={{ height: "38px" }}
                          >
                            <FiX className="me-1" /> Remove
                          </button>
                        )}
                      </div>

                      {thumbnailErrors[index] && (
                        <div className="invalid-feedback d-block">{thumbnailErrors[index]}</div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Video Upload */}
                <div className="mb-4">
                  <label className="form-label fw-bold d-block mb-3">
                    Video Content (Optional)
                  </label>

                  <div className="d-flex align-items-center">
                    <label htmlFor="video" className="flex-grow-1">
                      <div className={`input-group ${videoError ? "is-invalid" : ""}`}>
                        <span className="input-group-text bg-light">
                          <MdOutlineVideoLibrary />
                        </span>
                        <input
                          id="video"
                          type="file"
                          className="form-control d-none"
                          onChange={handleVideoChange}
                          accept="video/*"
                        />
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Upload a video (optional)"
                          value={video ? video.name : ""}
                          readOnly
                          onClick={() => document.getElementById("video").click()}
                        />
                        <button
                          className="btn btn-outline-secondary"
                          type="button"
                          onClick={() => document.getElementById("video").click()}
                        >
                          Browse
                        </button>
                      </div>
                    </label>

                    {video && (
                      <button
                        type="button"
                        className="btn btn-outline-danger ms-2 d-flex align-items-center"
                        onClick={removeVideo}
                        style={{ height: "38px" }}
                      >
                        <FiX className="me-1" /> Remove
                      </button>
                    )}
                  </div>

                  {videoError && (
                    <div className="invalid-feedback d-block">{videoError}</div>
                  )}
                </div>

                {/* News Content */}
                <div className="mb-4">
                  <label className="form-label fw-bold d-block mb-3">
                    News Content
                  </label>
                  <div className="border rounded">
                    <div
                      ref={quillRef}
                      style={{
                        height: "300px",
                        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
                      }}
                    />
                  </div>
                  <small className="text-muted mt-1 d-block">
                    Minimum 50 characters required
                  </small>
                </div>

                {/* Category Selection */}
                <div className="mb-4">
                  <label htmlFor="category" className="form-label fw-bold">
                    Category
                    <span className="text-danger">*</span>
                  </label>
                  <div className="input-group mb-3">
                    <span className="input-group-text bg-light">
                      <FiTag />
                    </span>
                    <select
                      id="category"
                      className="form-select"
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      required
                    >
                      <option value="">Select Category</option>
                      {categories.map((category) => (
                        <option key={category._id} value={category.name}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Tags */}
                <div className="mb-4">
                  <label className="form-label fw-bold d-block mb-3">
                    Tags
                  </label>

                  <div className="d-flex flex-wrap gap-2 mb-3">
                    {tags.map((tag, index) => (
                      <button
                        key={index}
                        type="button"
                        className={`btn btn-sm ${selectedTags.includes(tag)
                          ? "btn-primary"
                          : "btn-outline-primary"
                          } d-flex align-items-center`}
                        onClick={() => handleTagSelection(tag)}
                      >
                        <FiTag className="me-1" />
                        {tag}
                      </button>
                    ))}
                  </div>

                  <div className="input-group">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Create new tag"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn btn-success d-flex align-items-center"
                      onClick={handleNewTagAddition}
                      disabled={!newTag.trim()}
                    >
                      <FiPlus className="me-1" /> Add
                    </button>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="d-flex flex-column flex-md-row gap-3 mt-4">
                  <button
                    type="submit"
                    className="btn btn-primary btn-lg flex-grow-1 py-3"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Posting News...
                      </>
                    ) : (
                      "Publish News"
                    )}
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-lg flex-grow-1 py-3 d-flex align-items-center justify-content-center"
                    onClick={() => setShowPreview(!showPreview)}
                  >
                    {showPreview ? (
                      <>
                        <FiEyeOff className="me-2" />
                        Hide Preview
                      </>
                    ) : (
                      <>
                        <FiEye className="me-2" />
                        Show Preview
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Preview Section */}
          {showPreview && (
            <div className="card border-0 shadow-lg mt-4">
              <div className="card-header bg-info text-white py-3">
                <h3 className="h5 mb-0 d-flex align-items-center">
                  <FiEye className="me-2" />
                  News Preview
                </h3>
              </div>

              <div className="card-body p-4">
                {newsHeader && (
                  <h2 className="mb-4" style={{ wordBreak: "break-word" }}>
                    {newsHeader}
                  </h2>
                )}

                {thumbnails.filter(thumb => thumb).length > 0 && (
                  <div className="mb-4">
                    <div className="row g-3">
                      {thumbnails.filter(thumb => thumb).map((thumbnail, index) => (
                        <div key={index} className="col-md-6 col-lg-4">
                          <div className="card h-100 border-0 shadow-sm">
                            <img
                              src={URL.createObjectURL(thumbnail)}
                              alt={`Thumbnail Preview ${index + 1}`}
                              className="card-img-top img-fluid"
                              style={{ height: "200px", objectFit: "cover" }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {video && (
                  <div className="mb-4">
                    <div className="ratio ratio-16x9">
                      <video
                        src={URL.createObjectURL(video)}
                        controls
                        className="rounded shadow"
                      />
                    </div>
                  </div>
                )}

                {newsContent && (
                  <div className="mb-4">
                    <div
                      dangerouslySetInnerHTML={{ __html: newsContent }}
                      className="news-content-preview"
                    />
                  </div>
                )}

                <div className="border-top pt-3">
                  <div className="row">
                    {selectedCategory && (
                      <div className="col-md-6 mb-2">
                        <p className="mb-0">
                          <strong className="text-muted">Category:</strong>
                          <span className="ms-2 badge bg-primary">{selectedCategory}</span>
                        </p>
                      </div>
                    )}

                    {selectedTags.length > 0 && (
                      <div className="col-md-6 mb-2">
                        <p className="mb-0">
                          <strong className="text-muted">Tags:</strong>
                          <span className="ms-2">
                            {selectedTags.map((tag, i) => (
                              <span key={i} className="badge bg-secondary me-1">
                                {tag}
                              </span>
                            ))}
                          </span>
                        </p>
                      </div>
                    )}

                    {timestamp && (
                      <div className="col-12 mt-2">
                        <p className="text-muted mb-0">
                          <small>
                            <em>Posted on: {timestamp}</em>
                          </small>
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NewsPosting;