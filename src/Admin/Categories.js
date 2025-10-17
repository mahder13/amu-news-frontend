import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import 'bootstrap/dist/css/bootstrap.min.css';

import socket from '../utils/socket';

const API_BASE_URL = 'http://localhost:5000/api/';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState({ name: '', description: '' });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [isLoading, setIsLoading] = useState({ fetching: false, creating: false, deleting: false });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setIsLoading(prev => ({ ...prev, fetching: true }));
        const response = await axios.get(`${API_BASE_URL}fetch_category`);
        setCategories(response.data.data);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to fetch categories');
        console.error('Error fetching categories:', error);
      } finally {
        setIsLoading(prev => ({ ...prev, fetching: false }));
      }
    };

    fetchCategories();

    // Listen for real-time updates
    const handleCategoriesUpdate = (updatedCategories) => {
      setCategories(updatedCategories);
    };

    socket.on('categories_updated', handleCategoriesUpdate);

    return () => {
      socket.off('categories_updated', handleCategoriesUpdate);
    };
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewCategory(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newCategory.name.trim() || !newCategory.description.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      setIsLoading(prev => ({ ...prev, creating: true }));
      await axios.post(`${API_BASE_URL}create_category`, newCategory);
      setNewCategory({ name: '', description: '' });
      toast.success('Category created successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create category');
      console.error('Error creating category:', error);
    } finally {
      setIsLoading(prev => ({ ...prev, creating: false }));
    }
  };

  const handleDeleteClick = (id) => {
    setCategoryToDelete(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      setIsLoading(prev => ({ ...prev, deleting: true }));
      await axios.delete(`${API_BASE_URL}delete_category/${categoryToDelete}`);
      setShowDeleteModal(false);
      toast.success('Category deleted successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete category');
      console.error('Error deleting category:', error);
    } finally {
      setIsLoading(prev => ({ ...prev, deleting: false }));
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="px-0">
      <div className="container-fluid px-0 py-1">
        {/* Create Category Card */}
        <div className="card mb-4 mb-md-5 shadow-sm">
          <div className="card-header bg-primary text-white py-3">
            <h2 className="h5 mb-0">Create New Category</h2>
          </div>
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="categoryName" className="form-label">Category Name</label>
                <input
                  type="text"
                  className="form-control"
                  id="categoryName"
                  name="name"
                  value={newCategory.name}
                  onChange={handleInputChange}
                  required
                  disabled={isLoading.creating}
                  placeholder="Enter category name"
                />
              </div>
              <div className="mb-3">
                <label htmlFor="categoryDescription" className="form-label">Description</label>
                <textarea
                  className="form-control"
                  id="categoryDescription"
                  name="description"
                  rows="3"
                  value={newCategory.description}
                  onChange={handleInputChange}
                  required
                  disabled={isLoading.creating}
                  placeholder="Enter category description"
                ></textarea>
              </div>
              <div className="d-grid gap-2 d-md-flex justify-content-md-end">
                <button
                  type="submit"
                  className="btn btn-primary px-4"
                  disabled={isLoading.creating}
                >
                  {isLoading.creating ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Creating...
                    </>
                  ) : 'Create Category'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Categories List */}
        <div className="card shadow-sm">
          <div className="card-header bg-primary text-white py-3">
            <h2 className="h5 mb-0">Existing Categories</h2>
          </div>
          <div className="card-body p-0">
            {isLoading.fetching && categories.length === 0 ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Loading...</span>
                </div>
                <p className="mt-2">Loading categories...</p>
              </div>
            ) : categories.length === 0 ? (
              <div className="alert alert-info m-3">
                No categories found. Create your first category!
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Name</th>
                      <th className="d-none d-md-table-cell">Description</th>
                      <th className="d-none d-sm-table-cell">Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map(category => (
                      <tr key={category._id}>
                        <td className="fw-bold">{category.name}</td>
                        <td className="d-none d-md-table-cell text-truncate" style={{ maxWidth: '200px' }}>
                          {category.description}
                        </td>
                        <td className="d-none d-sm-table-cell">
                          <small className="text-muted">{formatDate(category.createdAt)}</small>
                        </td>
                        <td>
                          <button
                            onClick={() => handleDeleteClick(category._id)}
                            className="btn btn-sm btn-danger"
                            disabled={isLoading.deleting}
                          >
                            {isLoading.deleting ? (
                              <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                            ) : 'Delete'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <div className={`modal fade ${showDeleteModal ? 'show d-block' : ''}`} tabIndex="-1" role="dialog">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Confirm Deletion</h5>
              <button
                type="button"
                className="btn-close"
                onClick={() => setShowDeleteModal(false)}
                disabled={isLoading.deleting}
                aria-label="Close"
              ></button>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to delete this category? This action cannot be undone.</p>
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setShowDeleteModal(false)}
                disabled={isLoading.deleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={confirmDelete}
                disabled={isLoading.deleting}
              >
                {isLoading.deleting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Deleting...
                  </>
                ) : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Backdrop */}
      {showDeleteModal && <div className="modal-backdrop fade show"></div>}
    </div>
  );
};

export default Categories;
