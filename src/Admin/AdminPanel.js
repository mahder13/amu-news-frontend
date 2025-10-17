import React, { useEffect, useState } from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import './styles/admin.css';
import Dashboard from "./Dashboard";
import UserSettings from "./UserSettings";
import Categories from "./Categories";
import Posts from "./Posts";
import Header from "./Header";
import NewsPosting from "./NewsPosting";
import UserManagement from "./UserManagment";
import HandleComment from "./HandleComment";
import AdminFacultyPage from "../pages/AdminFacultyPage";
import AdminStudentPage from "../pages/AdminStudentPage";
import Faculty from "./Faculty/Faculty";
import ProtectedRoute from "../ProtectedRoute";

const AdminPanel = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem('token');
  const user = token ? JSON.parse(atob(token.split('.')[1])) : null;
  console.log(user);
  useEffect(() => {
    const handleResize = () => {
      setIsSidebarOpen(window.innerWidth > 768);
    };

    const handleClickOutside = (event) => {
      if (
        isSidebarOpen &&
        window.innerWidth <= 768 &&
        !event.target.closest(".abc-sidebar") &&
        !event.target.closest(".abc-toggle-btn")
      ) {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    document.addEventListener("click", handleClickOutside);

    return () => {
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("click", handleClickOutside);
    };
  }, [isSidebarOpen]);

  const handleMenuItemClick = (path) => {
    navigate(`/admin/${path}`);
    if (window.innerWidth <= 768) {
      setIsSidebarOpen(false);
    }
  };

  const isActive = (path) => {
    return location.pathname === `/admin/${path}` ||
      (path === 'dashboard' && location.pathname === '/admin');
  };

  return (
    <div className="abc-admin-container">
      <Header toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />

      <div className="abc-main d-flex">
        <div className={`abc-sidebar ${isSidebarOpen ? "open" : "closed"}`}>
          <ul className="abc-menu">
            <li
              className={isActive('dashboard') ? 'active' : ''}
              onClick={() => handleMenuItemClick("dashboard")}
            >
              Dashboard
            </li>

        { user.role==='admin' &&  <li
              className={isActive('faculty-management') ? 'active' : ''}
              onClick={() => handleMenuItemClick("faculty-management")}
            >
              Management Faculties
            </li>}
            <li
              className={isActive('user-settings') ? 'active' : ''}
              onClick={() => handleMenuItemClick("user-settings")}
            >
              User Settings
            </li>
            <li
              className={isActive('categories') ? 'active' : ''}
              onClick={() => handleMenuItemClick("categories")}
            >
              Categories
            </li>
            <li
              className={isActive('posts') ? 'active' : ''}
              onClick={() => handleMenuItemClick("posts")}
            >
              Posts
            </li>
            <li
              className={isActive('create-post') ? 'active' : ''}
              onClick={() => handleMenuItemClick("create-post")}
            >
              Create Post
            </li>
            <li
              className={isActive('user-management') ? 'active' : ''}
              onClick={() => handleMenuItemClick("user-management")}
            >
              User Management
            </li>
            <li
              className={isActive('faculty') ? 'active' : ''}
              onClick={() => handleMenuItemClick("faculty")}
            >
              Faculty Admin
            </li>
            <li
              className={isActive('student') ? 'active' : ''}
              onClick={() => handleMenuItemClick("student")}
            >
              Student Admin
            </li>
          </ul>
        </div>

        <div className="abc-content">
          <div className="abc-display-area">
            <Routes>
              <Route index element={
                <ProtectedRoute roles={['admin', 'faculty']}>
                  <Dashboard />
                </ProtectedRoute>
              } />
              <Route path="dashboard" element={
                <ProtectedRoute roles={['admin', 'faculty']}>
                  <Dashboard />
                </ProtectedRoute>
              } />
              <Route path="user-settings" element={
                <ProtectedRoute roles={['admin', 'faculty']}>
                  <UserSettings />
                </ProtectedRoute>
              } />
              <Route path="faculty-management" element={
                <ProtectedRoute roles={['admin']}>
                  <Faculty />
                </ProtectedRoute>
              } />
              <Route path="categories" element={
                <ProtectedRoute roles={['admin', 'faculty']}>
                  <Categories />
                </ProtectedRoute>
              } />
              <Route path="posts" element={
                <ProtectedRoute roles={['admin', 'faculty']}>
                  <Posts />
                </ProtectedRoute>
              } />
              <Route path="user-management" element={
                <ProtectedRoute roles={['admin', 'faculty']}>
                  <UserManagement />
                </ProtectedRoute>
              } />
              <Route path="create-post" element={
                <ProtectedRoute roles={['admin', 'faculty']}>
                  <NewsPosting />
                </ProtectedRoute>
              } />
              <Route path="handlecomment/:id" element={
                <ProtectedRoute roles={['admin', 'faculty']}>
                  <HandleComment />
                </ProtectedRoute>
              } />
              <Route path="faculty" element={
                <ProtectedRoute roles={['admin', 'faculty']}>
                  <AdminFacultyPage />
                </ProtectedRoute>
              } />
              <Route path="student" element={
                <ProtectedRoute roles={['admin']}>
                  <AdminStudentPage />
                </ProtectedRoute>
              } />

             
            </Routes>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;