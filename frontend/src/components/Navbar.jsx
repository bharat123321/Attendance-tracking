
import React from 'react';
import AuthBar from './AuthBar';

const Navbar = ({ user, onLogout, onNav, navigate }) => {
  const handleLoginClick = () => {
    console.log('Login button clicked');
    onNav('login');
  };

  const handleRegisterClick = () => {
    console.log('Register button clicked');
    onNav('register');
  };

  return (
    <nav className="w-full bg-gradient-to-r from-indigo-600 to-blue-500 text-white px-4 py-3 shadow-md">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <div className="text-2xl font-semibold">Attendance Tracker</div>
        <div className="flex items-center gap-3">
          {user ? (
            <AuthBar user={user} onLogout={onLogout} navigate={navigate} />
          ) : (
            <>
              <button
                onClick={handleLoginClick}
                className="bg-white text-indigo-600 px-3 py-1 rounded-md font-medium hover:bg-indigo-50 transition"
              >
                Login
              </button>
              <button
                onClick={handleRegisterClick}
                className="bg-white/90 text-indigo-700 px-3 py-1 rounded-md font-semibold hover:bg-white transition"
              >
                Register
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;