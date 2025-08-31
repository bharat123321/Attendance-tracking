import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Register from './components/Register';
import Navbar from './components/Navbar';
import AdminDashboard from './components/AdminDashboard';
import TeacherDashboard from './components/TeacherDashboard';
import StudentDashboard from './components/StudentDashboard';
import ViewAttendance from './components/ViewAttendance';
import AdminViewAttendance from './components/AdminViewAttendance';
import AdminViewStudents from './components/AdminViewStudents';
import Attendance from './components/Attendance';

const App = () => {
  const [showLogin, setShowLogin] = useState(true);
  const [user, setUser] = useState(null);
  const [page, setPage] = useState(window.location.pathname);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('user');
      if (raw) setUser(JSON.parse(raw));
    } catch (e) {
      console.warn('Failed to parse user from localStorage', e);
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setPage(window.location.pathname);
      // Sync showLogin with URL
      setShowLogin(window.location.pathname === '/login');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (to) => {
    console.log('Navigating to:', to);
    window.history.pushState({}, '', to);
    setPage(to);
    // Sync showLogin with navigation
    setShowLogin(to === '/login');
  };

  const handleSetUser = (u) => {
    setUser(u);
    try {
      localStorage.setItem('user', JSON.stringify(u));
    } catch (e) {}
    navigate('/');
  };

  const handleLogout = () => {
    setUser(null);
    try {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    } catch (e) {}
    navigate('/login');
  };

  const handleNav = (type) => {
    console.log('handleNav called with type:', type);
    const path = type === 'login' ? '/login' : '/register';
    setShowLogin(type === 'login');
    navigate(path);
  };

  let content = null;
  if (!user) {
    if (page === '/register') content = <Register onRegister={handleSetUser} />;
    else content = <Login onLogin={handleSetUser} />;
  } else if (page === '/view-attendance') {
    if (user.role === 'teacher') {
      content = <ViewAttendance user={user} navigate={navigate} />;
    } else {
      navigate('/');
      content = null;
    }
  } else if (page === '/admin/view-attendance') {
    if (user.role === 'admin') {
      content = <AdminViewAttendance user={user} navigate={navigate} />;
    } else {
      navigate('/');
      content = null;
    }
  } else if (page === '/admin/view-students') {
    if (user.role === 'admin') {
      content = <AdminViewStudents user={user} navigate={navigate} />;
    } else {
      navigate('/');
      content = null;
    }
  } else if (page === '/attendance') {
    content = <Attendance user={user} />;
  } else {
    if (user.role === 'admin') content = <AdminDashboard user={user} navigate={navigate} />;
    else if (user.role === 'teacher') content = <TeacherDashboard user={user} navigate={navigate} />;
    else if (user.role === 'student') content = <StudentDashboard user={user} />;
    else content = <div className="text-center p-4">No dashboard for role {user.role}</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} onLogout={handleLogout} onNav={handleNav} navigate={navigate} />
      <div className="flex justify-center items-start min-h-[60vh] px-2 mt-6">
        <div className="w-full max-w-4xl bg-white rounded-xl shadow-lg p-6">
          {content}
        </div>
      </div>
    </div>
  );
};

export default App;