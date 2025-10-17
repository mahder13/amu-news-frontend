import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import usericon from '../asset/team.png';
import logo from '../asset/logo.png';
import axios from 'axios';
import SearchOverlay from './SearchOverlay';

const Header = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [isMobile, setIsMobile] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [showSearchOverlay, setShowSearchOverlay] = useState(false);
    const searchInputRef = useRef(null);
    const headerRef = useRef(null);
    const token = localStorage.getItem('token');
    const user = token ? JSON.parse(atob(token.split('.')[1])) : null;
    const [newsCategories, setNewsCategories] = useState([]);
const [userImage,setuserImage]=useState('')
    // Refs for dropdown containers
    const categoriesDropdownRef = useRef(null);
    const userDropdownRef = useRef(null);

    // Color scheme
    const colors = {
        primary: '#0056b3',
        secondary: '#f8f9fa',
        accent: '#28a745',
        textDark: '#212529',
        textLight: '#ffffff',
        border: '#dee2e6'
    };

    // Fetch categories
    useEffect(() => {
        axios.get('http://localhost:5000/api/fetch_category')
            .then(res => setNewsCategories(res.data.data))
            .catch(err => console.log(err));
    }, []);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 992);
        };

        // Close dropdowns when clicking outside
        const handleClickOutside = (event) => {
            if (categoriesDropdownRef.current && !categoriesDropdownRef.current.contains(event.target)) {
                closeDropdown('categoriesDropdown');
            }

            if (userDropdownRef.current && !userDropdownRef.current.contains(event.target)) {
                closeDropdown('userDropdown');
            }
        };

        handleResize();
        window.addEventListener('resize', handleResize);
        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            window.removeEventListener('resize', handleResize);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
        setSidebarOpen(false);
    };

    const toggleSidebar = () => {
        setSidebarOpen(!sidebarOpen);
        setShowSearchOverlay(false);
    };

    const closeSidebar = () => {
        setSidebarOpen(false);
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
            setSearchQuery('');
            setSidebarOpen(false);
        }
    };

    const handleNewsClick = (path) => {
        setSidebarOpen(false);
        setShowSearchOverlay(false);
        setTimeout(() => navigate(path), 300); // Wait for sidebar animation
    };

    const toggleDropdown = (id) => {
        const dropdown = document.getElementById(id);
        const isOpen = dropdown.classList.contains('show');

        closeAllDropdowns();

        if (!isOpen) {
            dropdown.classList.add('show');
        }
    };

    const closeDropdown = (id) => {
        const dropdown = document.getElementById(id);
        if (dropdown) {
            dropdown.classList.remove('show');
        }
    };

    const closeAllDropdowns = () => {
        closeDropdown('categoriesDropdown');
        closeDropdown('adminDropdown');
        closeDropdown('userDropdown');
    };

    const handleDropdownLinkClick = (path) => {
        navigate(path);
        closeAllDropdowns();
    };

// just to fetch userImage
    // useEffect(() => {
    //     console.log(user.id);
    //     axios.delete(`api`)
    //      .then(res=>{
    //          console.log(res.data);
    //          setuserImage(res.data)
           
    //      })
    //      .catch(err=>{
    //     console.log(err);
    //      })

    // }, [])
    
    const styles = {
        header: {
            backgroundColor: colors.secondary,
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            position: 'sticky',
            top: 0,
            zIndex: 1030
        },
        brand: {
            color: colors.primary,
            fontWeight: 600,
            fontSize: '1.25rem',
            display: 'flex',
            alignItems: 'center'
        },
        navLink: {
            color: colors.textDark,
            fontWeight: 500,
            padding: '0.5rem 1rem',
            transition: 'all 0.2s'
        },
        activeNavLink: {
            color: colors.primary,
            fontWeight: 600
        },
        dropdownMenu: {
            border: `1px solid ${colors.border}`,
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
            minWidth: '220px'
        },
        searchInput: {
            border: `1px solid ${colors.border}`,
            borderRight: 'none',
            borderRadius: '4px 0 0 4px'
        },
        searchButton: {
            backgroundColor: colors.primary,
            color: colors.textLight,
            border: `1px solid ${colors.primary}`,
            borderRadius: '0 4px 4px 0'
        }
    };

    return (
        <>
            {/* University Top Bar */}
            <div className="bg-primary py-1 text-white">
                <div className="container d-flex justify-content-between align-items-center">
                    <small>Arba Minch University</small>
                    <div>
                        <Link to="/contact" className="text-white me-3 small">Contact</Link>
                        <Link to="/about" className="text-white small">About</Link>
                    </div>
                </div>
            </div>

            {/* Main Header */}
            <header style={styles.header} ref={headerRef}>
                <div className="container position-relative">
                    <nav className="navbar navbar-expand-lg navbar-light p-0">
                        {/* Brand Logo */}
                        <Link className="navbar-brand py-3" to="/" style={styles.brand}>
                            <img
                                src={logo}
                                alt="University Logo"
                                width="40"
                                height="40"
                                className="me-2"
                            />
                        </Link>

                        {/* Mobile Toggle */}
                        <button
                            className="navbar-toggler border-0"
                            type="button"
                            onClick={toggleSidebar}
                            aria-label="Toggle navigation"
                        >
                            <span className="navbar-toggler-icon"></span>
                        </button>

                        {/* Desktop Navigation */}
                        <div className="collapse navbar-collapse">
                            <ul className="navbar-nav me-auto">
                                <li className="nav-item">
                                    <Link
                                        className="nav-link"
                                        to="/"
                                        style={location.pathname === '/' ?
                                            { ...styles.navLink, ...styles.activeNavLink } :
                                            styles.navLink
                                        }
                                    >
                                        Home
                                    </Link>
                                </li>

                                <li className="nav-item dropdown" ref={categoriesDropdownRef}>
                                    <Link
                                        className="nav-link dropdown-toggle"
                                        to="#"
                                        style={styles.navLink}
                                        onClick={(e) => {
                                            e.preventDefault();
                                            toggleDropdown('categoriesDropdown');
                                        }}
                                    >
                                        Categories
                                    </Link>
                                    <div
                                        id="categoriesDropdown"
                                        className="dropdown-menu"
                                        style={styles.dropdownMenu}
                                    >
                                        {newsCategories.map((category) => (
                                            <Link
                                                key={category._id}
                                                className="dropdown-item d-flex align-items-center"
                                                to={`/category/${category._id}`}
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    handleDropdownLinkClick(`/category/${category._id}`);
                                                }}
                                            >
                                                {category.name}
                                            </Link>
                                        ))}
                                    </div>
                                </li>

                                <li className="nav-item">
                                    <Link
                                        className="nav-link"
                                        to="/events"
                                        style={location.pathname === '/events' ?
                                            { ...styles.navLink, ...styles.activeNavLink } :
                                            styles.navLink
                                        }
                                    >
                                        Events
                                    </Link>
                                </li>
                                <li className="nav-item">
                                    <Link
                                        className="nav-link"
                                        to="/research"
                                        style={location.pathname === '/research' ?
                                            { ...styles.navLink, ...styles.activeNavLink } :
                                            styles.navLink
                                        }
                                    >
                                        Research & Findings
                                    </Link>
                                </li>
                            </ul>

                            <div className="d-flex align-items-center position-relative">
                                <form className="d-flex me-3" onSubmit={handleSearchSubmit}>
                                    <div className="input-group">
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="Search news..."
                                            style={styles.searchInput}
                                            value={searchQuery}
                                            onChange={(e) => {
                                                setSearchQuery(e.target.value);
                                                setShowSearchOverlay(e.target.value.length > 0);
                                            }}
                                            onFocus={() => setShowSearchOverlay(searchQuery.length > 0)}
                                            ref={searchInputRef}
                                            aria-label="Search"
                                        />
                                        <button
                                            className="btn"
                                            type="submit"
                                            style={styles.searchButton}
                                        >
                                            <i className="bi bi-search"></i>
                                        </button>
                                    </div>
                                </form>

                                {showSearchOverlay && (
                                    <SearchOverlay
                                        searchQuery={searchQuery}
                                        isMobile={isMobile}
                                        closeSearch={() => setShowSearchOverlay(false)}
                                        navigateToNews={(id) => {
                                            setShowSearchOverlay(false);
                                            if (isMobile) {
                                                setSidebarOpen(false);
                                                setTimeout(() => navigate(`/news/${id}`), 300);
                                            } else {
                                                navigate(`/news/${id}`);
                                            }
                                        }}
                                    />
                                )}

                                {['admin', 'faculty'].includes(user?.role) && (
                                    <div className="nav-item me-3">
                                        <Link
                                            className="nav-link d-flex align-items-center"
                                            to="/admin/dashboard"
                                        >
                                            Dashboard
                                        </Link>
                                    </div>
                                )}

                                {user ? (
                                    <div className="dropdown" ref={userDropdownRef}>
                                        <button
                                            className="btn dropdown-toggle d-flex align-items-center p-0 border-0 bg-transparent"
                                            onClick={() => toggleDropdown('userDropdown')}
                                            style={styles.navLink}
                                        >
                                            <img
                                                src={user.avatar || usericon}
                                                alt="User"
                                                width="32"
                                                height="32"
                                                className="rounded-circle me-2"
                                            />
                                            <span>{user.name}</span>
                                        </button>
                                        <div
                                            id="userDropdown"
                                            className="dropdown-menu dropdown-menu-end"
                                            style={styles.dropdownMenu}
                                        >
                                            <Link
                                                className="dropdown-item"
                                                to="/profile"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    handleDropdownLinkClick('/profile');
                                                }}
                                            >
                                                <i className="bi bi-person me-2"></i>Profile
                                            </Link>
                                            <Link
                                                className="dropdown-item"
                                                to="/settings"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    handleDropdownLinkClick('/settings');
                                                }}
                                            >
                                                <i className="bi bi-gear me-2"></i>Settings
                                            </Link>
                                            <div className="dropdown-divider"></div>
                                            <button
                                                className="dropdown-item"
                                                onClick={handleLogout}
                                            >
                                                <i className="bi bi-box-arrow-left me-2"></i>Logout
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="d-flex">
                                        <Link
                                            to="/login"
                                            className="btn btn-outline-primary me-2"
                                            style={{ borderRadius: '4px' }}
                                        >
                                            Login
                                        </Link>
                                        <Link
                                            to="/signup"
                                            className="btn btn-primary"
                                            style={{ borderRadius: '4px' }}
                                        >
                                            Sign Up
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    </nav>
                </div>
            </header>

            {/* Mobile Sidebar */}
            {isMobile && (
                <div className={`offcanvas offcanvas-end ${sidebarOpen ? 'show' : ''}`}
                    tabIndex="-1"
                    style={{
                        visibility: sidebarOpen ? 'visible' : 'hidden',
                        width: '280px',
                        transition: 'transform 0.3s ease',
                        transform: sidebarOpen ? 'translateX(0)' : 'translateX(100%)',
                        backgroundColor: colors.secondary
                    }}
                >
                    <div className="offcanvas-header border-bottom">
                        <h5 className="offcanvas-title" style={styles.brand}>
                            <img
                                src={logo}
                                alt="Logo"
                                width="32"
                                height="32"
                                className="me-2"
                            />
                            Menu
                        </h5>
                        <button
                            type="button"
                            className="btn-close"
                            onClick={closeSidebar}
                            aria-label="Close"
                        ></button>
                    </div>
                    <div className="offcanvas-body position-relative">
                        <form className="mb-4" onSubmit={handleSearchSubmit}>
                            <div className="input-group">
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search..."
                                    value={searchQuery}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);
                                        setShowSearchOverlay(e.target.value.length > 0);
                                    }}
                                    onFocus={() => setShowSearchOverlay(searchQuery.length > 0)}
                                    ref={searchInputRef}
                                />
                                <button
                                    className="btn btn-primary"
                                    type="submit"
                                >
                                    <i className="bi bi-search"></i>
                                </button>
                            </div>
                        </form>

                        {showSearchOverlay && sidebarOpen && (
            <SearchOverlay 
              searchQuery={searchQuery}
              isMobile={isMobile}
              closeSearch={() => setShowSearchOverlay(false)}
              navigateToNews={(id) => {
                setShowSearchOverlay(false);
                setSidebarOpen(false);
                setTimeout(() => navigate(`/news/${id}`), 300);
              }}
            />
          )}

                        <ul className="nav flex-column">
                            <li className="nav-item">
                                <Link
                                    className="nav-link"
                                    to="/"
                                    style={styles.navLink}
                                    onClick={() => handleNewsClick('/')}
                                >
                                    <i className="bi bi-house-door me-2"></i>
                                    Home
                                </Link>
                            </li>

                            <li className="nav-item">
                                <Link
                                    className="nav-link"
                                    to="/events"
                                    style={styles.navLink}
                                    onClick={() => handleNewsClick('/events')}
                                >
                                    <i className="bi bi-calendar-event me-2"></i>
                                    Events
                                </Link>
                            </li>
                            <li className="nav-item">
                                <Link
                                    className="nav-link"
                                    to="/research"
                                    style={styles.navLink}
                                    onClick={() => handleNewsClick('/research')}
                                >
                                    <i className="bi bi-newspaper me-2"></i>
                                    Research & Findings
                                </Link>
                            </li>
                            <li className="nav-item mt-2">
                                <div className="text-muted small ps-3 mb-2">CATEGORIES</div>
                                <ul className="nav flex-column">
                                    {newsCategories.map((category) => (
                                        <li key={category._id} className="nav-item">
                                            <Link
                                                className="nav-link ps-4"
                                                to={`/category/${category._id}`}
                                                style={styles.navLink}
                                                onClick={() => handleNewsClick(`/category/${category._id}`)}
                                            >
                                                {category.name}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </li>

                            {['admin', 'faculty'].includes(user?.role) && (
                                <li className="nav-item mt-2">
                                    <Link
                                        className="nav-link d-flex align-items-center"
                                        to="/admin/dashboard"
                                        onClick={() => handleNewsClick('/admin/dashboard')}
                                    >
                                        <i className="bi bi-speedometer2 me-2"></i>
                                        Dashboard
                                    </Link>
                                </li>
                            )}

                            {user ? (
                                <li className="nav-item mt-3 border-top pt-2">
                                    <div className="d-flex align-items-center px-3 mb-3">
                                        <img
                                            src={user.avatar || usericon}
                                            alt="User"
                                            width="40"
                                            height="40"
                                            className="rounded-circle me-2"
                                        />
                                        <div>
                                            <div className="fw-medium">{user.name}</div>
                                            <small className="text-muted">{user.role}</small>
                                        </div>
                                    </div>
                                    <Link
                                        className="nav-link"
                                        to="/profile"
                                        style={styles.navLink}
                                        onClick={() => handleNewsClick('/profile')}
                                    >
                                        <i className="bi bi-person me-2"></i>
                                        Profile
                                    </Link>
                                    <button
                                        className="nav-link text-start w-100"
                                        style={{
                                            ...styles.navLink,
                                            border: 'none',
                                            backgroundColor: 'transparent'
                                        }}
                                        onClick={handleLogout}
                                    >
                                        <i className="bi bi-box-arrow-left me-2"></i>
                                        Logout
                                    </button>
                                </li>
                            ) : (
                                <li className="nav-item mt-3 border-top pt-3">
                                    <Link
                                        className="btn btn-outline-primary w-100 mb-2"
                                        to="/login"
                                        onClick={() => handleNewsClick('/login')}
                                    >
                                        Login
                                    </Link>
                                    <Link
                                        className="btn btn-primary w-100"
                                        to="/signup"
                                        onClick={() => handleNewsClick('/signup')}
                                    >
                                        Sign Up
                                    </Link>
                                </li>
                            )}
                        </ul>
                    </div>
                </div>
            )}

            {/* Mobile Overlay */}
            {isMobile && sidebarOpen && (
                <div
                    className="offcanvas-backdrop fade show"
                    onClick={closeSidebar}
                    style={{ zIndex: 1019 }}
                ></div>
            )}
        </>
    );
};

export default Header;