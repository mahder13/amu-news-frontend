import React from 'react';
import { Routes, Route } from 'react-router-dom';

import StudentPage from './pages/StudentPage';
import FacultyPage from './pages/FacultyPage';
import AdminPage from './pages/AdminPage';
import AdminFacultyPage from './pages/AdminFacultyPage';
import AdminStudentPage from './pages/AdminStudentPage';
import NormalHome from './pages/NormalHome';
import LoggedHome from './pages/LoggedHome';
import ProtectedRoute from './ProtectedRoute';
import Header from './components/Header';
import Profile from './components/Profile';
import Home from './pages/NewsContent/Home';
import Events from './pages/Events/Events';
import Researchs from './pages/Researches/Researchs';
import ResearchesDetail from './pages/Researches/ResearchesDetail';
import AdminPanel from './Admin/AdminPanel';
import NewsDetail from './pages/NewsContent/NewsDetail';
import { ToastContainer } from 'react-toastify';
import CategoryNews from './pages/NewsContent/CategoryNews';
import LoginAndRegister from './pages/LoginAndRegister';
function App() {
  return (
    <>
      <Header />
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginAndRegister />} />
       
        <Route path="/" element={<Home />} />
        <Route path="/news/:id" element={<NewsDetail />} />
        <Route path="/category/:id" element={<CategoryNews />} />
        <Route path="/events" element={<Events />} />
        <Route path="/research" element={<Researchs />} />
        <Route path="/research/:id" element={<ResearchesDetail />} />

        {/* Admin Panel Routes */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute roles={['faculty', 'admin']}>
              <AdminPanel />
            </ProtectedRoute>
          }
        />

        {/* Protected Routes */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute roles={['student', 'faculty', 'admin']}>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student"
          element={
            <ProtectedRoute roles={['student', 'faculty', 'admin']}>
              <StudentPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/faculty"
          element={
            <ProtectedRoute roles={['faculty', 'admin']}>
              <FacultyPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute roles={['admin']}>
              <AdminPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin-faculty"
          element={
            <ProtectedRoute roles={['faculty', 'admin']}>
              <AdminFacultyPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin-student"
          element={
            <ProtectedRoute roles={['student', 'admin']}>
              <AdminStudentPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/logged-home"
          element={
            <ProtectedRoute roles={['student', 'faculty', 'admin']}>
              <LoggedHome />
            </ProtectedRoute>
          }
        />

        {/* 404 Route */}

      </Routes>
      <ToastContainer position="bottom-right" autoClose={3000} />
    </>
  );
}

export default App;