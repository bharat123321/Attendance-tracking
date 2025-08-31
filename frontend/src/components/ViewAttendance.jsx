import React, { useState, useEffect } from 'react';
import { apiFetch } from '../utils/api';

const ViewAttendance = ({ user, navigate }) => {
  const [viewDate, setViewDate] = useState(new Date().toISOString().split('T')[0]);
  const [viewClassFilter, setViewClassFilter] = useState('');
  const [attendanceData, setAttendanceData] = useState([]);
  const [classCodes, setClassCodes] = useState([]);

  useEffect(() => {
    if (user?.role !== 'teacher') {
      navigate('/');
      return;
    }
    fetchClassCodes();
  }, [user, navigate]);

  const fetchClassCodes = async () => {
    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
      const res = await apiFetch(`${apiBase}/api/teacher/students`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to fetch students');
      const data = await res.json();
      const codes = [...new Set(data.students.map(student => student.class))]
        .filter(code => code && code.trim() !== '');
      setClassCodes(codes);
    } catch (err) {
      console.error('Error fetching class codes:', err);
      alert('Failed to fetch class codes');
    }
  };

  const fetchAttendance = async () => {
    if (!viewDate || !viewClassFilter) {
      alert('Please select both date and class');
      return;
    }
    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
      const res = await apiFetch(`${apiBase}/api/teacher/attendance?date=${viewDate}&class=${viewClassFilter}`, {
        credentials: 'include',
      });
      if (!res.ok) throw new Error('Failed to fetch attendance');
      const data = await res.json();
      setAttendanceData(data.data || []);
    } catch (err) {
      console.error('Error fetching attendance:', err);
      alert('Failed to fetch attendance');
    }
  };

  return (
    <div className="w-full max-w-4xl bg-white rounded-xl shadow-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">View Attendance</h3>
        <button
          onClick={() => navigate('/')}
          className="bg-gray-200 text-gray-800 px-3 py-1 rounded-lg hover:bg-gray-300 transition-colors"
        >
          Back to Dashboard
        </button>
      </div>
      <div className="flex gap-4 mb-4">
        <input
          type="date"
          value={viewDate}
          onChange={e => setViewDate(e.target.value)}
          className="border rounded-lg px-3 py-2"
        />
        <select
          value={viewClassFilter}
          onChange={e => setViewClassFilter(e.target.value)}
          className="border rounded-lg px-3 py-2"
        >
          <option value="">Select Class</option>
          {classCodes.map(code => (
            <option key={code} value={code}>{code}</option>
          ))}
        </select>
        <button
          className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
          onClick={fetchAttendance}
        >
          View
        </button>
      </div>
      {attendanceData.length > 0 ? (
        <ul className="space-y-3 max-h-96 overflow-auto">
          {attendanceData.map(a => (
            <li key={a.student_id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors">
              <div>
                <div className="font-medium">{a.student_name}</div>
                <div className="text-sm text-gray-500">Class: {a.class}</div>
                <div className="text-sm text-gray-500">Section: {a.section || 'N/A'}</div>
                <div className="text-sm text-gray-500">Status: {a.status}</div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="text-sm text-gray-500">No attendance records found.</div>
      )}
    </div>
  );
};

export default ViewAttendance;
