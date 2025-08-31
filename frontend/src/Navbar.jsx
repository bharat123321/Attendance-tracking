import React from 'react';

const Navbar = ({ user, onLogout, onNav }) => (
  <nav className="w-full bg-gradient-to-r from-indigo-600 to-blue-500 text-white px-4 py-3 shadow-md">
    <div className="max-w-6xl mx-auto flex items-center justify-between">
      <div className="text-2xl font-semibold">Attendance Tracker</div>

      <div className="flex items-center gap-3">
        {user ? (
          <>
            <span className="hidden sm:inline-block text-sm">Hello, {user.name || user.email}</span>
            <button
              onClick={onLogout}
              className="bg-white text-indigo-600 px-3 py-1 rounded-md font-medium hover:bg-indigo-50 transition"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => onNav('login')}
              className="bg-white text-indigo-600 px-3 py-1 cursor-pointer rounded-md font-medium hover:bg-indigo-50 transition"
            >
              Login
            </button>
            <button
              onClick={() => onNav('register')}
              className="bg-white/90 text-indigo-700 px-3 py-1 cursor-pointer rounded-md font-semibold hover:bg-white transition"
            >
              Register
            </button>
          </>
        )}
      </div>
    </div>
  </nav>
);

export default Navbar;
