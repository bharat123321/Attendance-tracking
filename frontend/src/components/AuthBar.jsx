import React from 'react';

const RoleBadge = ({ role }) => {
  const colors = {
    admin: 'bg-red-600',
    teacher: 'bg-yellow-500',
    student: 'bg-green-500',
  };
  const cls = colors[role] || 'bg-gray-500';
  return <span className={`${cls} text-white text-xs px-2 py-0.5 rounded-full ml-2 capitalize`}>{role}</span>;
};

const Avatar = ({ name }) => (
  <div className="w-8 h-8 rounded-full bg-white text-indigo-600 flex items-center justify-center font-semibold">
    {name ? name.charAt(0).toUpperCase() : 'U'}
  </div>
);

const AuthBar = ({ user, onLogout, navigate }) => {
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2">
        <Avatar name={user?.name || user?.email} />
        <div className="hidden sm:flex flex-col text-sm text-white">
          <span className="font-medium">{user?.name || user?.email}</span>
          <span className="text-xs text-white/80">{user?.email}</span>
        </div>
        <RoleBadge role={user?.role || 'student'} />
      </div>
      {/* {user?.role === 'teacher' && (
        <button
          onClick={() => navigate('/view-attendance')}
          className="bg-white text-indigo-600 px-3 py-1 rounded-md font-medium hover:bg-indigo-50 transition"
        >
          View Attendance
        </button>
      )} */}
      <button
        onClick={onLogout}
        className="bg-white/90 text-indigo-700 px-3 py-1 rounded-md font-semibold hover:bg-white transition"
      >
        Logout
      </button>
    </div>
  );
};

export default AuthBar;
