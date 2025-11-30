import React from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';

const Layout = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    window.localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="logo">
          <Link to="/">iSkillspot</Link>
        </div>
        <nav>
          <NavLink end to="/" className={({ isActive }) => (isActive ? 'active' : '')}>
            Dashboard
          </NavLink>
          <NavLink to="/students" className={({ isActive }) => (isActive ? 'active' : '')}>
            Students
          </NavLink>
          <NavLink to="/attendance" className={({ isActive }) => (isActive ? 'active' : '')}>
            Attendance
          </NavLink>
        </nav>
      </aside>
      <div className="main">
        <header className="topbar">
          <span className="title">Student Management System</span>
          <button type="button" onClick={handleLogout}>
            Logout
          </button>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;