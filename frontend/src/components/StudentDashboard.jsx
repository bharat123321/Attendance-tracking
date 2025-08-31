import React, { useState, useEffect } from 'react';
import { apiFetch } from '../utils/api';

const StudentDashboard = ({ user }) => {
  const [attendance, setAttendance] = useState([]);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirmation, setNewPasswordConfirmation] = useState('');
  const [message, setMessage] = useState('');

  const apiBase = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const response = await apiFetch(
          `${apiBase}/api/student/attendance?school_code=${user.school_code}&student_id=${user.id}`,
          {
            method: 'GET',
            credentials: 'include',
          }
        );
        const data = await response.json();
        if (data.success) {
          setAttendance(data.data);
        }
      } catch (error) {
        console.error('Error fetching attendance:', error);
      }
    };

    fetchAttendance();
  }, [user]);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setMessage('');

    try {
      const response = await apiFetch(`${apiBase}/api/student/password`, {
        method: 'POST',
        credentials: 'include',
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
          new_password_confirmation: newPasswordConfirmation,
        }),
      });
      const data = await response.json();

      if (data.success) {
        setMessage('Password updated successfully');
        setCurrentPassword('');
        setNewPassword('');
        setNewPasswordConfirmation('');
      } else {
        setMessage(data.message || 'Error updating password');
      }
    } catch (error) {
      setMessage(error.message || 'Error updating password');
    }
  };

  const goToAttendance = () => {
   
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold">Student Dashboard</h2>
      <p className="text-sm text-gray-600">View your attendance records and update your password.</p>

      <div className="mt-4 p-4 border rounded">
        <h3 className="text-lg font-medium mb-2">Attendance Records</h3>
        <div className="flex justify-end mb-2">
          {/* attendance button */}
        </div>
        {attendance.length === 0 ? (
          <div className="text-sm text-gray-500">No attendance records yet.</div>
        ) : (
          <table className="w-full text-left mt-2 text-sm">
            <thead>
              <tr className="text-gray-600">
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {attendance.map((a) => (
                <tr key={a.id} className="border-t">
                  <td className="py-1">{a.date}</td>
                  <td>{a.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="mt-6 p-4 border rounded">
        <h3 className="text-lg font-medium mb-2">Change Password</h3>
        {message && (
          <div
            className={`text-sm mb-2 ${
              message.includes('successfully') ? 'text-green-600' : 'text-red-600'
            }`}
          >
            {message}
          </div>
        )}
        <div className="mt-2">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">
              Current Password
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">
              New Password
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">
              Confirm New Password
            </label>
            <input
              type="password"
              value={newPasswordConfirmation}
              onChange={(e) => setNewPasswordConfirmation(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
            />
          </div>
          <button
            onClick={handlePasswordChange}
            className="bg-indigo-600 text-white px-3 py-1 rounded"
          >
            Update Password
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;